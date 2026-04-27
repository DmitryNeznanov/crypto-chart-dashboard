"use client"

import {
  ColorType,
  createChart,
  HistogramSeries,
  LineSeries,
} from "lightweight-charts"
import { useEffect, useRef } from "react"
import resizeObserver from "@/app/utils/resizeObserver"
import useCrosshairLegend from "@/app/hooks/useCrosshairLegend"

export default function MACD({ MACDData }: { MACDData: MACDItem[] }) {
  const MACDRef = useRef<HTMLDivElement | null>(null)

  const { legend, setupCrosshair } = useCrosshairLegend(MACDData)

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
    // setupCrosshair(chart)

    // Resize handling
    const resizeChart = resizeObserver(chart)
    resizeChart.observe(container)

    // Fit content after setting data to ensure the chart scales correctly
    chart.timeScale().fitContent()
    return () => {
      resizeChart.disconnect()
      chart.remove()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [MACDData])

  return (
    <div className="relative h-full w-full">
      {/* <div className="pointer-events-none absolute left-[12px] top-[12px] z-10 flex flex-col gap-[2px] text-white/50 text-[12px]">
        <div className="font-medium">MACD</div>
        <div className="text-[22px] font-semibold leading-none text-white">
          {// legend.macd.toFixed(2)}
        </div>
        <div>Signal {// legend.signal.toFixed(2)}</div>
        <div>Histogram {// legend.histogram.toFixed(2)}</div>
        <div>{// legend.time}</div>
      </div> */}

      <div
        ref={MACDRef}
        className="h-full w-full"
      />
    </div>
  )
}
