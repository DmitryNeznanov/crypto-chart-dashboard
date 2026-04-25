import {
  ColorType,
  createChart,
  HistogramSeries,
  LineSeries,
} from "lightweight-charts"
import { useEffect, useRef } from "react"

export default function MACD({
  MACDData,
}: {
  MACDData: { time: string; macd: number; signal: number; histogram: number }[]
}) {
  const chartContainerRef = useRef<HTMLDivElement | null>(null)
  const legendRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const chartContainer = chartContainerRef.current
    const legend = legendRef.current

    if (!chartContainer || !legend) {
      return
    }

    const chart = createChart(chartContainer, {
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

    const areaSeries = chart.addSeries(HistogramSeries, {
      lastValueVisible: false,
      priceLineVisible: false,
    })
    const macdSeries = chart.addSeries(LineSeries, {
      color: "#4f8cff",
      lineWidth: 2,
      lastValueVisible: false,
      priceLineVisible: false,
    })
    const signalSeries = chart.addSeries(LineSeries, {
      color: "#ffb74d",
      lineWidth: 2,
      lastValueVisible: false,
      priceLineVisible: false,
    })
    // const minPriceLine = {
    //   price: 30,
    //   color: "#ef5350",
    //   lineWidth: 1,
    //   lineStyle: 2, // LineStyle.Dashed
    //   axisLabelVisible: true,
    // }
    // const avgPriceLine = {
    //   price: 50,
    //   color: "white",
    //   lineWidth: 1,
    //   lineStyle: 2, // LineStyle.Dotted
    //   axisLabelVisible: true,
    // }
    // const maxPriceLine = {
    //   price: 70,
    //   color: "#26a69a",
    //   lineWidth: 1,
    //   lineStyle: 2, // LineStyle.Dashed
    //   axisLabelVisible: true,
    // }
    // areaSeries.createPriceLine(minPriceLine)
    // areaSeries.createPriceLine(avgPriceLine)
    // areaSeries.createPriceLine(maxPriceLine)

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
    chart.timeScale().fitContent()

    const setLegendContent = (
      macd: number,
      signal: number,
      histogram: number,
      date: string,
    ) => {
      legend.innerHTML = [
        '<div class="text-[12px] font-medium uppercase tracking-[0.08em] text-white/50">MACD</div>',
        `<div class="text-[22px] font-semibold leading-none text-[#4f8cff]">${macd.toFixed(2)}</div>`,
        `<div class="text-[12px] text-[#ffb74d]">Signal ${signal.toFixed(2)}</div>`,
        `<div class="text-[12px] text-white/70">Histogram ${histogram.toFixed(2)}</div>`,
        `<div class="text-[12px] text-white/70">${date}</div>`,
      ].join("")
    }

    const lastDataPoint = MACDData[MACDData.length - 1]
    setLegendContent(
      lastDataPoint.macd,
      lastDataPoint.signal,
      lastDataPoint.histogram,
      lastDataPoint.time,
    )

    chart.subscribeCrosshairMove((param) => {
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
          : `${param.time.year}-${String(param.time.month).padStart(2, "0")}-${String(param.time.day).padStart(2, "0")}`

      setLegendContent(macdValue, signalValue, histogramValue, date)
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

      chart.applyOptions({
        width,
        height,
      })
      chart.timeScale().fitContent()
    })

    resizeObserver.observe(chartContainer)

    return () => {
      resizeObserver.disconnect()
      chart.remove()
    }
  }, [MACDData])

  return (
    <div className="relative h-full min-h-0 w-full">
      <div
        ref={legendRef}
        className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col gap-1"
      />
      <div
        ref={chartContainerRef}
        className="h-full min-h-0 w-full"
      />
    </div>
  )
}
