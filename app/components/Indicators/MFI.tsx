"use client"

import {
  AreaSeries,
  ColorType,
  type CreatePriceLineOptions,
  createChart,
} from "lightweight-charts"
import { useEffect, useRef } from "react"
import resizeObserver from "@/app/utils/resizeObserver"
import useCrosshairLegend from "@/app/hooks/useCrosshairLegend"

export default function MFI({ MFIData }: { MFIData: MFIItem[] }) {
  const MFIChartRef = useRef<HTMLDivElement | null>(null)

  const { legend, setupCrosshair } = useCrosshairLegend(MFIData)

  useEffect(() => {
    const container = MFIChartRef.current
    if (!container) return

    // Create chart
    const chart = createChart(container, {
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

    // Series
    const areaSeries = chart.addSeries(AreaSeries, {
      lineColor: "#2962FF",
      topColor: "#2e6cca",
      bottomColor: "#0c1526",
      lastValueVisible: false,
      priceLineVisible: false,
    })

    // Price lines
    const minPriceLine: CreatePriceLineOptions = {
      price: 30,
      color: "#ef5350",
      lineWidth: 1,
      axisLabelVisible: true,
    }
    const avgPriceLine: CreatePriceLineOptions = {
      price: 50,
      color: "#ffba4e",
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

    // Set series data
    areaSeries.setData(MFIData)

    // Setup legend and crosshair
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
  }, [MFIData])

  return (
    <div className="relative h-full w-full">
      <div className="pointer-events-none absolute left-[12px] top-[12px] z-10 flex flex-col gap-[2px] text-white/50 text-[12px]">
        <div className="font-medium">MFI</div>
        <div className="text-[22px] font-semibold leading-none text-white">
          {legend.value.toFixed(2)}
        </div>
        <div>{legend.time}</div>
      </div>

      <div
        ref={MFIChartRef}
        className="h-full w-full"
      />
    </div>
  )
}
