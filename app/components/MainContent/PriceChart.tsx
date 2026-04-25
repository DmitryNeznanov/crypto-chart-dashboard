import {
  AreaSeries,
  ColorType,
  createChart,
  CreatePriceLineOptions,
} from "lightweight-charts"
import { useEffect, useRef } from "react"

export default function MainChart({ PriceData }: { PriceData: PriceItem[] }) {
  const PriceChartRef = useRef<HTMLDivElement | null>(null)
  const legendRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const PriceChartContainer = PriceChartRef.current
    const legend = legendRef.current

    if (!PriceChartContainer || !legend) {
      return
    }

    // Chart
    const PriceChart = createChart(PriceChartContainer, {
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
    const areaSeries = PriceChart.addSeries(AreaSeries, {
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

    // Set data
    areaSeries.setData(PriceData)

    // Localization
    const currentLocale = window.navigator.languages[0]
    const myPriceFormatter = Intl.NumberFormat(currentLocale, {
      style: "currency",
      currency: "EUR",
    }).format
    PriceChart.applyOptions({
      localization: {
        priceFormatter: myPriceFormatter,
      },
    })
    // Fit content
    PriceChart.timeScale().fitContent()
    // Legend
    const setLegendContent = (price: number, date: string) => {
      legend.innerHTML = [
        '<div class="text-[12px] font-medium uppercase tracking-[0.08em] text-white/50">BTC / USD</div>',
        `<div class="text-[22px] font-semibold leading-none text-white">${price.toFixed(2)}</div>`,
        `<div class="text-[12px] text-white/70">${date}</div>`,
      ].join("")
    }
    const lastDataPoint = PriceData[PriceData.length - 1]
    setLegendContent(lastDataPoint.value, lastDataPoint.time)
    PriceChart.subscribeCrosshairMove((param) => {
      if (!param.point || !param.time) {
        setLegendContent(lastDataPoint.value, lastDataPoint.time)
        return
      }

      const data = param.seriesData.get(areaSeries)

      if (!data) {
        setLegendContent(lastDataPoint.value, lastDataPoint.time)
        return
      }
      const price = "value" in data ? data.value : lastDataPoint.value
      const date =
        typeof param.time === "string"
          ? param.time
          : typeof param.time === "object" && "year" in param.time
            ? `${param.time.year}-${String(param.time.month).padStart(2, "0")}-${String(param.time.day).padStart(2, "0")}`
            : lastDataPoint.time

      setLegendContent(price, date)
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

      PriceChart.applyOptions({
        width,
        height,
      })
      PriceChart.timeScale().fitContent()
    })

    resizeObserver.observe(PriceChartContainer)

    return () => {
      resizeObserver.disconnect()
      PriceChart.remove()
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
}
