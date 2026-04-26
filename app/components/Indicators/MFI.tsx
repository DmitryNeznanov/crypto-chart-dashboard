import {
  AreaSeries,
  ColorType,
  type CreatePriceLineOptions,
  createChart,
  type ISeriesApi,
  type LogicalRange,
  type SeriesType,
  type Time,
} from "lightweight-charts"
import { useEffect, useRef } from "react"

export default function MFI({
  MFIData,
  crosshairTime,
  onCrosshairChange,
  activeChart,
  onActiveChartChange,
  visibleLogicalRange,
  onVisibleLogicalRangeChange,
}: {
  MFIData: MFIItem[]
  crosshairTime: string | null
  onCrosshairChange: (time: string | null) => void
  activeChart: "price" | "macd" | "mfi" | null
  onActiveChartChange: (chart: "price" | "macd" | "mfi" | null) => void
  visibleLogicalRange: LogicalRange | null
  onVisibleLogicalRangeChange: (range: LogicalRange | null) => void
}) {
  const MFIChartRef = useRef<HTMLDivElement | null>(null)
  const legendRef = useRef<HTMLDivElement | null>(null)
  const chartApiRef = useRef<ReturnType<typeof createChart> | null>(null)
  const areaSeriesRef = useRef<ISeriesApi<SeriesType, Time> | null>(null)
  const isSyncingRef = useRef(false)
  const isSyncingRangeRef = useRef(false)

  useEffect(() => {
    const MFIChartContainer = MFIChartRef.current
    const legend = legendRef.current

    if (!MFIChartContainer || !legend) {
      return
    }

    const MFIchart = createChart(MFIChartContainer, {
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

    const areaSeries = MFIchart.addSeries(AreaSeries, {
      lineColor: "#2962FF",
      topColor: "#2e6cca",
      bottomColor: "#0c1526",
      lastValueVisible: false,
      priceLineVisible: false,
    })

    chartApiRef.current = MFIchart
    areaSeriesRef.current = areaSeries

    const minPriceLine: CreatePriceLineOptions = {
      price: 30,
      color: "#ef5350",
      lineWidth: 1,
      axisLabelVisible: true,
    }
    const avgPriceLine: CreatePriceLineOptions = {
      price: 50,
      color: "white",
      lineWidth: 1,
      axisLabelVisible: true,
    }
    const maxPriceLine: CreatePriceLineOptions = {
      price: 70,
      color: "#26a69a",
      lineWidth: 1,
      axisLabelVisible: true,
    }
    areaSeries.createPriceLine(minPriceLine)
    areaSeries.createPriceLine(avgPriceLine)
    areaSeries.createPriceLine(maxPriceLine)

    areaSeries.setData(MFIData)
    MFIchart.timeScale().fitContent()

    const setLegendContent = (price: number, date: string) => {
      legend.innerHTML = [
        '<div class="text-[12px] font-medium uppercase tracking-[0.08em] text-white/50">BTC / USD</div>',
        `<div class="text-[22px] font-semibold leading-none text-white">${price.toFixed(2)}</div>`,
        `<div class="text-[12px] text-white/70">${date}</div>`,
      ].join("")
    }

    const lastDataPoint = MFIData[MFIData.length - 1]
    setLegendContent(lastDataPoint.value, lastDataPoint.time)

    MFIchart.subscribeCrosshairMove((param) => {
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

      onActiveChartChange("mfi")
      onCrosshairChange(date)
      setLegendContent(price, date)
    })

    MFIchart.timeScale().subscribeVisibleLogicalRangeChange((range) => {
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

      MFIchart.applyOptions({
        width,
        height,
      })
    })

    resizeObserver.observe(MFIChartContainer)

    return () => {
      resizeObserver.disconnect()
      chartApiRef.current = null
      areaSeriesRef.current = null
      MFIchart.remove()
    }
  }, [MFIData, onActiveChartChange, onCrosshairChange, onVisibleLogicalRangeChange])

  useEffect(() => {
    const chart = chartApiRef.current
    const series = areaSeriesRef.current
    const legend = legendRef.current
    const lastDataPoint = MFIData[MFIData.length - 1]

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

    if (activeChart === "mfi") {
      return
    }

    const point = MFIData.find((item) => item.time === crosshairTime)

    if (!point) {
      return
    }

    isSyncingRef.current = true
    chart.setCrosshairPosition(point.value, point.time, series)
    setLegendContent(point.value, point.time)
    isSyncingRef.current = false
  }, [MFIData, activeChart, crosshairTime])

  useEffect(() => {
    const chart = chartApiRef.current

    if (!chart || !visibleLogicalRange || activeChart === "mfi") {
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
        ref={MFIChartRef}
        className="h-full w-full"
      />
    </div>
  )
}
