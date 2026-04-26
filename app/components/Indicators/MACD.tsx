import {
  ColorType,
  createChart,
  HistogramSeries,
  type ISeriesApi,
  LineSeries,
  type LogicalRange,
  type SeriesType,
  type Time,
} from "lightweight-charts"
import { useEffect, useRef } from "react"

export default function MACD({
  MACDData,
  crosshairTime,
  onCrosshairChange,
  activeChart,
  onActiveChartChange,
  visibleLogicalRange,
  onVisibleLogicalRangeChange,
}: {
  MACDData: MACDItem[]
  crosshairTime: string | null
  onCrosshairChange: (time: string | null) => void
  activeChart: "price" | "macd" | "mfi" | null
  onActiveChartChange: (chart: "price" | "macd" | "mfi" | null) => void
  visibleLogicalRange: LogicalRange | null
  onVisibleLogicalRangeChange: (range: LogicalRange | null) => void
}) {
  const MACDRef = useRef<HTMLDivElement | null>(null)
  const legendRef = useRef<HTMLDivElement | null>(null)
  const chartApiRef = useRef<ReturnType<typeof createChart> | null>(null)
  const macdSeriesRef = useRef<ISeriesApi<SeriesType, Time> | null>(null)
  const isSyncingRef = useRef(false)
  const isSyncingRangeRef = useRef(false)

  useEffect(() => {
    const MACDChartContainer = MACDRef.current
    const legend = legendRef.current

    if (!MACDChartContainer || !legend) {
      return
    }

    const MACDchart = createChart(MACDChartContainer, {
      layout: {
        background: { type: ColorType.Solid, color: "#0b0f1a" },
        textColor: "white",
      },
      grid: {
        vertLines: {
          color: "black",
        },
        horzLines: {
          color: "black",
        },
      },
    })

    const areaSeries = MACDchart.addSeries(HistogramSeries, {
      lastValueVisible: false,
      priceLineVisible: false,
    })
    const macdSeries = MACDchart.addSeries(LineSeries, {
      color: "#4f8cff",
      lineWidth: 2,
      lastValueVisible: false,
      priceLineVisible: false,
    })
    const signalSeries = MACDchart.addSeries(LineSeries, {
      color: "#ffb74d",
      lineWidth: 2,
      lastValueVisible: false,
      priceLineVisible: false,
    })

    chartApiRef.current = MACDchart
    macdSeriesRef.current = macdSeries

    areaSeries.setData(
      MACDData.map((point) => ({
        time: point.time,
        value: point.histogram,
        color: point.histogram >= 0 ? "#26a69a" : "#ef5350",
      })),
    )
    macdSeries.setData(
      MACDData.map((point) => ({
        time: point.time,
        value: point.macd,
      })),
    )
    signalSeries.setData(
      MACDData.map((point) => ({
        time: point.time,
        value: point.signal,
      })),
    )

    MACDchart.timeScale().fitContent()

    const setLegendContent = (
      macd: number,
      signal: number,
      histogram: number,
      date: string,
    ) => {
      legend.innerHTML = [
        '<div class="text-[12px] font-medium  text-foreground">MACD</div>',
        `<div class="text-[22px] font-semibold leading-none text-foreground">${macd.toFixed(2)}</div>`,
        `<div class="text-[12px] text-foreground">Signal ${signal.toFixed(2)}</div>`,
        `<div class="text-[12px] text-foreground">Histogram ${histogram.toFixed(2)}</div>`,
        `<div class="text-[12px] text-foreground">${date}</div>`,
      ].join("")
    }

    const lastDataPoint = MACDData[MACDData.length - 1]
    setLegendContent(
      lastDataPoint.macd,
      lastDataPoint.signal,
      lastDataPoint.histogram,
      lastDataPoint.time,
    )

    MACDchart.subscribeCrosshairMove((param) => {
      if (isSyncingRef.current) {
        return
      }

      if (!param.sourceEvent) {
        return
      }

      if (!param.point || !param.time) {
        onActiveChartChange(null)
        onCrosshairChange(null)
        setLegendContent(
          lastDataPoint.macd,
          lastDataPoint.signal,
          lastDataPoint.histogram,
          lastDataPoint.time,
        )
        return
      }

      const histogramData = param.seriesData.get(areaSeries)
      const macdDataPoint = param.seriesData.get(macdSeries)
      const signalDataPoint = param.seriesData.get(signalSeries)

      if (!histogramData || !macdDataPoint || !signalDataPoint) {
        setLegendContent(
          lastDataPoint.macd,
          lastDataPoint.signal,
          lastDataPoint.histogram,
          lastDataPoint.time,
        )
        return
      }

      const histogramValue =
        "value" in histogramData ? histogramData.value : lastDataPoint.histogram
      const macdValue =
        "value" in macdDataPoint ? macdDataPoint.value : lastDataPoint.macd
      const signalValue =
        "value" in signalDataPoint
          ? signalDataPoint.value
          : lastDataPoint.signal
      const date =
        typeof param.time === "string"
          ? param.time
          : typeof param.time === "object" && "year" in param.time
            ? `${param.time.year}-${String(param.time.month).padStart(2, "0")}-${String(param.time.day).padStart(2, "0")}`
            : lastDataPoint.time

      onActiveChartChange("macd")
      onCrosshairChange(date)
      setLegendContent(macdValue, signalValue, histogramValue, date)
    })

    MACDchart.timeScale().subscribeVisibleLogicalRangeChange((range) => {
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

      MACDchart.applyOptions({
        width,
        height,
      })
    })

    resizeObserver.observe(MACDChartContainer)

    return () => {
      resizeObserver.disconnect()
      chartApiRef.current = null
      macdSeriesRef.current = null
      MACDchart.remove()
    }
  }, [MACDData, onActiveChartChange, onCrosshairChange, onVisibleLogicalRangeChange])

  useEffect(() => {
    const chart = chartApiRef.current
    const series = macdSeriesRef.current
    const legend = legendRef.current
    const lastDataPoint = MACDData[MACDData.length - 1]

    if (!chart || !series || !legend) {
      return
    }

    const setLegendContent = (
      macd: number,
      signal: number,
      histogram: number,
      date: string,
    ) => {
      legend.innerHTML = [
        '<div class="text-[12px] font-medium  text-foreground">MACD</div>',
        `<div class="text-[22px] font-semibold leading-none text-foreground">${macd.toFixed(2)}</div>`,
        `<div class="text-[12px] text-foreground">Signal ${signal.toFixed(2)}</div>`,
        `<div class="text-[12px] text-foreground">Histogram ${histogram.toFixed(2)}</div>`,
        `<div class="text-[12px] text-foreground">${date}</div>`,
      ].join("")
    }

    if (!crosshairTime) {
      isSyncingRef.current = true
      chart.clearCrosshairPosition()
      setLegendContent(
        lastDataPoint.macd,
        lastDataPoint.signal,
        lastDataPoint.histogram,
        lastDataPoint.time,
      )
      isSyncingRef.current = false
      return
    }

    if (activeChart === "macd") {
      return
    }

    const point = MACDData.find((item) => item.time === crosshairTime)

    if (!point) {
      return
    }

    isSyncingRef.current = true
    chart.setCrosshairPosition(point.macd, point.time, series)
    setLegendContent(point.macd, point.signal, point.histogram, point.time)
    isSyncingRef.current = false
  }, [MACDData, activeChart, crosshairTime])

  useEffect(() => {
    const chart = chartApiRef.current

    if (!chart || !visibleLogicalRange || activeChart === "macd") {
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
        ref={MACDRef}
        className="h-full w-full"
      />
    </div>
  )
}
