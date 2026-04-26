import {
  AreaSeries,
  ColorType,
  createChart,
  CreatePriceLineOptions,
  type ISeriesApi,
  type LogicalRange,
  type SeriesType,
  type Time,
} from "lightweight-charts"
import { useEffect, useRef } from "react"

export default function MainChart({
  PriceData,
  crosshairTime,
  onCrosshairChange,
  activeChart,
  onActiveChartChange,
  visibleLogicalRange,
  onVisibleLogicalRangeChange,
}: {
  PriceData: PriceItem[]
  crosshairTime: string | null
  onCrosshairChange: (time: string | null) => void
  activeChart: "price" | "macd" | "mfi" | null
  onActiveChartChange: (chart: "price" | "macd" | "mfi" | null) => void
  visibleLogicalRange: LogicalRange | null
  onVisibleLogicalRangeChange: (range: LogicalRange | null) => void
}) {
  const PriceChartRef = useRef<HTMLDivElement | null>(null)
  const legendRef = useRef<HTMLDivElement | null>(null)
  const chartApiRef = useRef<ReturnType<typeof createChart> | null>(null)
  const areaSeriesRef = useRef<ISeriesApi<SeriesType, Time> | null>(null)
  const isSyncingRef = useRef(false)
  const isSyncingRangeRef = useRef(false)

  useEffect(() => {
    const PriceChartContainer = PriceChartRef.current
    const legend = legendRef.current

    if (!PriceChartContainer || !legend) {
      return
    }

    const PriceChart = createChart(PriceChartContainer, {
      layout: {
        background: { type: ColorType.Solid, color: "#0b0f1a" },
        textColor: "white",
      },
      grid: {
        vertLines: {
          color: "false",
        },
        horzLines: {
          color: "false",
        },
      },
    })

    const areaSeries = PriceChart.addSeries(AreaSeries, {
      lineColor: "#2962FF",
      topColor: "#2e6cca",
      bottomColor: "#0c1526",
    })

    chartApiRef.current = PriceChart
    areaSeriesRef.current = areaSeries

    let minimumPrice = PriceData[0].value
    let maximumPrice = minimumPrice
    for (let i = 1; i < PriceData.length; i++) {
      const price = PriceData[i].value
      if (price > maximumPrice) {
        maximumPrice = price
      }
      if (price < minimumPrice) {
        minimumPrice = price
      }
    }
    const minPriceLine: CreatePriceLineOptions = {
      price: minimumPrice,
      color: "#ef5350",
      lineWidth: 1,
      lineStyle: 2,
      axisLabelVisible: true,
    }
    const maxPriceLine: CreatePriceLineOptions = {
      price: maximumPrice,
      color: "#26a69a",
      lineWidth: 1,
      lineStyle: 2,
      axisLabelVisible: true,
    }
    areaSeries.createPriceLine(minPriceLine)
    areaSeries.createPriceLine(maxPriceLine)

    areaSeries.setData(PriceData)

    const currentLocale = window.navigator.languages[0]
    const myPriceFormatter = Intl.NumberFormat(currentLocale, {
      style: "currency",
      currency: "EUR",
    }).format
    PriceChart.applyOptions({
      localization: {
        priceFormatter: myPriceFormatter,
      },
    })

    PriceChart.timeScale().fitContent()

    const setLegendContent = (price: number, date: string) => {
      legend.innerHTML = [
        '<div class="text-[12px] font-medium uppercase tracking-[0.08em] text-white/50">BTC / USD</div>',
        `<div class="text-[22px] font-semibold leading-none text-white">${price.toFixed(2)}</div>`,
        `<div class="text-[12px] text-white/70">${date}</div>`,
      ].join("")
    }

    const lastDataPoint = PriceData[PriceData.length - 1]
    setLegendContent(lastDataPoint.value, lastDataPoint.time)

    PriceChart.subscribeCrosshairMove((param) => {
      if (isSyncingRef.current) {
        return
      }

      if (!param.sourceEvent) {
        return
      }

      if (!param.point || !param.time) {
        onActiveChartChange(null)
        onCrosshairChange(null)
        setLegendContent(lastDataPoint.value, lastDataPoint.time)
        return
      }

      const data = param.seriesData.get(areaSeries)
      if (!data) {
        setLegendContent(lastDataPoint.value, lastDataPoint.time)
        return
      }

      const price = "value" in data ? data.value : lastDataPoint.value
      const date =
        typeof param.time === "string"
          ? param.time
          : typeof param.time === "object" && "year" in param.time
            ? `${param.time.year}-${String(param.time.month).padStart(2, "0")}-${String(param.time.day).padStart(2, "0")}`
            : lastDataPoint.time

      onActiveChartChange("price")
      onCrosshairChange(date)
      setLegendContent(price, date)
    })

    PriceChart.timeScale().subscribeVisibleLogicalRangeChange((range) => {
      if (isSyncingRangeRef.current) {
        return
      }

      onVisibleLogicalRangeChange(range)
    })

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0]

      if (!entry) {
        return
      }

      const { width, height } = entry.contentRect

      if (width === 0 || height === 0) {
        return
      }

      PriceChart.applyOptions({
        width,
        height,
      })
    })

    resizeObserver.observe(PriceChartContainer)

    return () => {
      resizeObserver.disconnect()
      chartApiRef.current = null
      areaSeriesRef.current = null
      PriceChart.remove()
    }
  }, [PriceData, onActiveChartChange, onCrosshairChange, onVisibleLogicalRangeChange])

  useEffect(() => {
    const chart = chartApiRef.current
    const series = areaSeriesRef.current
    const legend = legendRef.current
    const lastDataPoint = PriceData[PriceData.length - 1]

    if (!chart || !series || !legend) {
      return
    }

    const setLegendContent = (price: number, date: string) => {
      legend.innerHTML = [
        '<div class="text-[12px] font-medium uppercase tracking-[0.08em] text-white/50">BTC / USD</div>',
        `<div class="text-[22px] font-semibold leading-none text-white">${price.toFixed(2)}</div>`,
        `<div class="text-[12px] text-white/70">${date}</div>`,
      ].join("")
    }

    if (!crosshairTime) {
      isSyncingRef.current = true
      chart.clearCrosshairPosition()
      setLegendContent(lastDataPoint.value, lastDataPoint.time)
      isSyncingRef.current = false
      return
    }

    if (activeChart === "price") {
      return
    }

    const point = PriceData.find((item) => item.time === crosshairTime)

    if (!point) {
      return
    }

    isSyncingRef.current = true
    chart.setCrosshairPosition(point.value, point.time, series)
    setLegendContent(point.value, point.time)
    isSyncingRef.current = false
  }, [PriceData, activeChart, crosshairTime])

  useEffect(() => {
    const chart = chartApiRef.current

    if (!chart || !visibleLogicalRange || activeChart === "price") {
      return
    }

    isSyncingRangeRef.current = true
    chart.timeScale().setVisibleLogicalRange(visibleLogicalRange)
    isSyncingRangeRef.current = false
  }, [activeChart, visibleLogicalRange])

  return (
    <div className="relative h-full w-full">
      <div
        ref={legendRef}
        className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col gap-1"
      />
      <div
        ref={PriceChartRef}
        className="h-full w-full"
      />
    </div>
  )
}
