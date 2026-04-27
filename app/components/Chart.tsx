"use client"

import { ColorType, createChart } from "lightweight-charts"
import { useEffect, useRef } from "react"
import resizeObserver from "@/app/utils/resizeObserver"
import useCrosshairLegend from "../hooks/useCrosshairLegend"
import { addPriceSeries } from "../utils/Indicators/addPriceSeries"
import { addMACDSeries } from "../utils/Indicators/addMACDSeries"

import { addMFISeries } from "../utils/Indicators/addMFISeries"

export default function Chart({
  chartData,
  chartCandleData,
  MACDData,
  MFIData,
  indicators,
}: {
  chartData: PriceItem[]
  chartCandleData: CandleItem[]
  MACDData: MACDItem[]
  MFIData: MFIItem[]
  indicators: { macd: boolean; mfi: boolean; price: boolean }
}) {
  const chartRef = useRef<HTMLDivElement | null>(null)
  const { legend: MACDlegend, setupCrosshair: setupMACDCrosshair } =
    useCrosshairLegend(MACDData)
  const { legend: MFILegend, setupCrosshair: setupMFICrosshair } =
    useCrosshairLegend(MFIData)
  const { legend: PriceLegend, setupCrosshair: setupPriceCrosshair } =
    useCrosshairLegend(chartData)
  useEffect(() => {
    const chartContainer = chartRef.current
    if (!chartContainer) return

    const chart = createChart(chartContainer, {
      layout: {
        background: { type: ColorType.Solid, color: "#0b0f1a" },
        textColor: "white",
      },
      grid: {
        vertLines: { color: "false" },
        horzLines: { color: "false" },
      },
    })

    let paneIndex = 0

    if (indicators.price) {
      addPriceSeries(chart, chartData, chartCandleData, paneIndex++)
    }

    if (indicators.macd) {
      addMACDSeries(chart, MACDData, paneIndex++)
    }

    if (indicators.mfi) {
      addMFISeries(chart, MFIData, paneIndex++)
    }

    setupMACDCrosshair(chart)
    setupMFICrosshair(chart)
    setupPriceCrosshair(chart)

    const resize = resizeObserver(chart)
    resize.observe(chartContainer)

    chart.timeScale().fitContent()

    return () => {
      resize.disconnect()
      chart.remove()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chartData, chartCandleData, MACDData, MFIData, indicators])

  return (
    <div className="relative w-full h-full">
      <div className="pointer-events-none absolute left-[12px] top-[12px] z-10 flex flex-col gap-[6px] text-white/80 text-[12px] tabular-nums overflow-hidden w-max h-max">
        <time>{MACDlegend.time}</time>

        {indicators.price && (
          <ul className="flex flex-row items-center gap-[4px]">
            <li className="text-xl font-semibold leading-none text-white">
              PRICE:
            </li>
            <li>{PriceLegend.value.toFixed(2)} €</li>
          </ul>
        )}
        {indicators.macd && (
          <ul className="flex flex-row items-center gap-[4px]">
            <li className="text-xl font-semibold leading-none text-white">
              MACD:
            </li>
            <li>Value {MACDlegend.macd.toFixed(2)}</li>
            <li>Signal {MACDlegend.signal.toFixed(2)}</li>
            <li>Histogram {MACDlegend.histogram.toFixed(2)}</li>
          </ul>
        )}

        {indicators.mfi && (
          <ul className="flex flex-row items-center gap-[4px]">
            <li className="text-xl font-semibold leading-none text-white">
              MFI:
            </li>
            <li>Value {MFILegend.value.toFixed(2)}</li>
          </ul>
        )}
      </div>
      <div
        className="h-full w-full"
        ref={chartRef}
      />
    </div>
  )
}
