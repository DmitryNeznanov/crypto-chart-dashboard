import {
  ColorType,
  createChart,
  HistogramSeries,
  LineSeries,
} from "lightweight-charts"
import { useEffect, useRef } from "react"

export default function MACD({ MACDData }: { MACDData: MACDItem[] }) {
  const MACDRef = useRef<HTMLDivElement | null>(null)
  const legendRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const MACDChartContainer = MACDRef.current
    const legend = legendRef.current

    if (!MACDChartContainer || !legend) {
      return
    }
    // Chart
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
    // Series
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
    areaSeries.setData(
      MACDData.map((point) => ({
        time: point.time,
        value: point.histogram,
        color: point.histogram >= 0 ? "#26a69a" : "#ef5350",
      })),
    )
    // Set data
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
    // Fit content
    MACDchart.timeScale().fitContent()
    // Legend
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
      if (!param.point || !param.time) {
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

      setLegendContent(macdValue, signalValue, histogramValue, date)
    })
    // Resize observer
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
      MACDchart.timeScale().fitContent()
    })

    resizeObserver.observe(MACDChartContainer)
    // Cleanup
    return () => {
      resizeObserver.disconnect()
      MACDchart.remove()
    }
  }, [MACDData])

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
