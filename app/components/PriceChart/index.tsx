"use client"

import {
  ColorType,
  createChart,
  AreaSeries,
  CreatePriceLineOptions,
} from "lightweight-charts"
import { useEffect, useRef, forwardRef, useImperativeHandle } from "react"
import resizeObserver from "@/app/utils/resizeObserver"

// ============= Chart Setup =============
function initPriceChart(
  container: HTMLDivElement,
  PriceData: PriceItem[],
) {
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

  const areaSeries = chart.addSeries(AreaSeries, {
    lineColor: "#2962FF",
    topColor: "#2e6cca",
    bottomColor: "#0c1526",
  })

  // Calculate price lines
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

  // Set data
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

  chart.timeScale().fitContent()

  return { chart, areaSeries }
}

// ============= Legend =============
function setLegendContent(
  legend: HTMLDivElement,
  price: number,
  date: string,
) {
  legend.innerHTML = [
    '<div class="text-[12px] font-medium  text-white/50">Price</div>',
    `<div class="text-[22px] font-semibold leading-none text-white">${price.toFixed(2)}</div>`,
    `<div class="text-[12px] text-white/50">${date}</div>`,
  ].join("")
}

function setupLegendListener(
  chart: any,
  areaSeries: any,
  legend: HTMLDivElement,
  PriceData: PriceItem[],
) {
  const lastDataPoint = PriceData[PriceData.length - 1]
  setLegendContent(legend, lastDataPoint.value, lastDataPoint.time)

  chart.subscribeCrosshairMove((param: any) => {
    if (!param.point || !param.time) {
      setLegendContent(legend, lastDataPoint.value, lastDataPoint.time)
      return
    }

    const data = param.seriesData.get(areaSeries)

    if (!data) {
      setLegendContent(legend, lastDataPoint.value, lastDataPoint.time)
      return
    }

    const price = "value" in data ? data.value : lastDataPoint.value
    const date =
      typeof param.time === "string"
        ? param.time
        : typeof param.time === "object" && "year" in param.time
          ? `${param.time.year}-${String(param.time.month).padStart(2, "0")}-${String(param.time.day).padStart(2, "0")}`
          : lastDataPoint.time

    setLegendContent(legend, price, date)
  })
}

// ============= Component =============
export default forwardRef(function PriceChart({
  PriceData,
}: {
  PriceData: PriceItem[]
}) {
  const PriceChartRef = useRef<HTMLDivElement | null>(null)
  const legendRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const PriceChartContainer = PriceChartRef.current
    const legend = legendRef.current

    if (!PriceChartContainer || !legend) {
      return
    }

    const { chart, areaSeries } = initPriceChart(PriceChartContainer, PriceData)

    // Setup legend
    setupLegendListener(chart, areaSeries, legend, PriceData)

    // Resize observer
    const resizeChart = resizeObserver(chart)
    resizeChart.observe(PriceChartContainer)

    return () => {
      resizeChart.disconnect()
      chart.remove()
    }
  }, [PriceData])

  return (
    <div className="relative h-full w-full">
      <div
        ref={legendRef}
        className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col gap-1"
      />
      <div
        ref={PriceChartRef}
        className="h-full w-full"
      />
    </div>
  )
})
