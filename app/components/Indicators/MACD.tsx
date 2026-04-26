"use client"

import {
  ColorType,
  createChart,
  HistogramSeries,
  LineSeries,
  MouseEventParams,
  Time,
} from "lightweight-charts"
import { useEffect, useRef, useState } from "react"
import resizeObserver from "@/app/utils/resizeObserver"

export default function MACD({ MACDData }: { MACDData: MACDItem[] }) {
  const MACDRef = useRef<HTMLDivElement | null>(null)
  const lastDataPoint = MACDData[MACDData.length - 1]

  const [legend, setLegend] = useState<MACDItem>({
    macd: lastDataPoint.macd,
    signal: lastDataPoint.signal,
    histogram: lastDataPoint.histogram,
    time: lastDataPoint.time,
  })

  function updateLegend(data: MACDItem) {
    setLegend({
      macd: data.macd,
      signal: data.signal,
      histogram: data.histogram,
      time: data.time,
    })
  }
  useEffect(() => {
    const container = MACDRef.current
    if (!container) return
    // Create chart
    const chart = createChart(container, {
      layout: {
        background: { type: ColorType.Solid, color: "#0b0f1a" },
        textColor: "white",
      },
      grid: {
        vertLines: { color: "black" },
        horzLines: { color: "black" },
      },
    })
    // Chart series
    const histogramSeries = chart.addSeries(HistogramSeries, {
      lastValueVisible: true,
      priceLineVisible: false,
    })

    const macdSeries = chart.addSeries(LineSeries, {
      color: "#4f8cff",
      lineWidth: 2,
      lastValueVisible: true,
      priceLineVisible: false,
    })

    const signalSeries = chart.addSeries(LineSeries, {
      color: "#ffb74d",
      lineWidth: 2,
      lastValueVisible: true,
      priceLineVisible: false,
    })

    // Set series data
    histogramSeries.setData(
      MACDData.map((p) => ({
        time: p.time,
        value: p.histogram,
        color: p.histogram >= 0 ? "#26a69a" : "#ef5350",
      })),
    )

    macdSeries.setData(
      MACDData.map((p) => ({
        time: p.time,
        value: p.macd,
      })),
    )

    signalSeries.setData(
      MACDData.map((p) => ({
        time: p.time,
        value: p.signal,
      })),
    )
    // Update legend on crosshair move
    chart.subscribeCrosshairMove((param: MouseEventParams<Time>) => {
      if (!param.time) {
        updateLegend(lastDataPoint)
        return
      }
      // Find the data point corresponding to the hovered time
      const dataPoint = MACDData.find((point) => point.time === param.time)

      if (dataPoint) {
        updateLegend(dataPoint)
      }
    })
    // Resize handling
    const resizeChart = resizeObserver(chart)
    resizeChart.observe(container)

    // Fit content after setting data to ensure the chart scales correctly
    chart.timeScale().fitContent()
    return () => {
      resizeChart.disconnect()
      chart.remove()
    }
  }, [MACDData, lastDataPoint])

  return (
    <div className="relative h-full w-full">
      <div className="pointer-events-none absolute left-[12px] top-[12px] z-10 flex flex-col gap-[2px] text-white/50 text-[12px]">
        <div className="font-medium">MACD</div>
        <div className="text-[22px] font-semibold leading-none text-white">
          {legend.macd.toFixed(2)}
        </div>
        <div>Signal {legend.signal.toFixed(2)}</div>
        <div>Histogram {legend.histogram.toFixed(2)}</div>
        <div>{legend.time}</div>
      </div>

      <div
        ref={MACDRef}
        className="h-full w-full"
      />
    </div>
  )
}
