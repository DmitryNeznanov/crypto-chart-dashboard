"use client"

import {
  ColorType,
  createChart,
  HistogramSeries,
  LineSeries,
  MouseEventParams,
  Time,
} from "lightweight-charts"
import { useEffect, useRef } from "react"
import resizeObserver from "@/app/utils/resizeObserver"

// ============= Legend =============
function setMACDLegendContent(
  legend: HTMLDivElement,
  macd: number,
  signal: number,
  histogram: number,
  date: string,
) {
  legend.innerHTML = [
    '<div class="text-[12px] font-medium text-white/50">MACD</div>',
    `<div class="text-[22px] font-semibold leading-none text-white">${macd.toFixed(2)}</div>`,
    `<div class="text-[12px] text-white/50">Signal ${signal.toFixed(2)}</div>`,
    `<div class="text-[12px] text-white/50">Histogram ${histogram.toFixed(2)}</div>`,
    `<div class="text-[12px] text-white/50">${date}</div>`,
  ].join("")
}

// ============= Component =============
export default function MACD({ MACDData }: { MACDData: MACDItem[] }) {
  const MACDRef = useRef<HTMLDivElement | null>(null)
  const legendRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const container = MACDRef.current
    const legend = legendRef.current

    if (!container || !legend || MACDData.length === 0) return

    const lastDataPoint = MACDData[MACDData.length - 1]

    // ========== CHART ==========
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

    // ========== DATA ==========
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

    chart.timeScale().fitContent()

    // ========== LEGEND ==========
    const updateLegend = (data: MACDItem) => {
      setMACDLegendContent(
        legend,
        data.macd,
        data.signal,
        data.histogram,
        String(data.time),
      )
    }

    updateLegend(lastDataPoint)

    const dataMap = new Map(MACDData.map((p) => [p.time, p]))

    let lastUpdate = 0

    chart.subscribeCrosshairMove((param: MouseEventParams<Time>) => {
      const now = Date.now()
      if (now - lastUpdate < 16) return
      lastUpdate = now

      if (!param.time) {
        updateLegend(lastDataPoint)
        return
      }

      const dataPoint = dataMap.get(param.time as number)

      if (dataPoint) {
        updateLegend(dataPoint)
      }
    })

    // ========== RESIZE ==========
    const resizeChart = resizeObserver(chart)
    resizeChart.observe(container)

    return () => {
      resizeChart.disconnect()
      chart.remove()
    }
  }, [MACDData])

  return (
    <div className="relative h-full w-full">
      <div
        ref={legendRef}
        className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col gap-1 text-white/50 text-[12px]"
      />
      <div
        ref={MACDRef}
        className="h-full w-full"
      />
    </div>
  )
}
