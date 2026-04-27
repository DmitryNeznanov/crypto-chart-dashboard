"use client"

import {
  AreaSeries,
  ColorType,
  createChart,
  CreatePriceLineOptions,
} from "lightweight-charts"
import { useEffect, useRef } from "react"
import resizeObserver from "@/app/utils/resizeObserver"
import useCrosshairLegend from "../hooks/useCrosshairLegend"

export default function Chart({ PriceData }: { PriceData: PriceItem[] }) {
  const PriceChartRef = useRef<HTMLDivElement | null>(null)

  const { legend, setupCrosshair } = useCrosshairLegend(PriceData)

  useEffect(() => {
    const container = PriceChartRef.current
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
    })

    // Price lines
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

    // Set series data
    areaSeries.setData(PriceData)

    // Localization
    const currentLocale = window.navigator.languages[0]
    const myPriceFormatter = Intl.NumberFormat(currentLocale, {
      style: "currency",
      currency: "EUR",
    }).format
    chart.applyOptions({
      localization: {
        priceFormatter: myPriceFormatter,
      },
    })
    // Setup legend and crosshair
    setupCrosshair(chart)
    // Resize handling
    const resizeChart = resizeObserver(chart)
    resizeChart.observe(container)

    // Fit content after setting data to ensure the chart scales correctly
    chart.timeScale().fitContent()

    return () => {
      resizeChart.disconnect()
      chart.remove()
    }
  }, [PriceData, setupCrosshair])

  return (
    <div className="relative h-full w-full">
      <div className="pointer-events-none absolute left-[12px] top-[12px] z-10 flex flex-col gap-[2px] text-white/50 text-[12px]">
        <div className="font-medium uppercase">Price</div>
        <div className="text-[22px] font-semibold leading-none text-white">
          {legend.value.toFixed(2)}
        </div>
        <div>{legend.time}</div>
      </div>

      <div
        ref={PriceChartRef}
        className="h-full w-full"
      />
    </div>
  )
}
