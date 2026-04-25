import { AreaSeries, ColorType, createChart } from "lightweight-charts"
import { useEffect, useRef } from "react"

export default function MainChart({
  initialData,
}: {
  initialData: { time: string; value: number }[]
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
    let minimumPrice = initialData[0].value
    const minPriceLine = {
      price: minimumPrice,
      color: "#ef5350",
      lineWidth: 1,
      lineStyle: 2, // LineStyle.Dashed
      axisLabelVisible: true,
    }

    let maximumPrice = minimumPrice
    for (let i = 1; i < initialData.length; i++) {
      const price = initialData[i].value
      if (price > maximumPrice) {
        maximumPrice = price
      }
      if (price < minimumPrice) {
        minimumPrice = price
      }
    }
    const maxPriceLine = {
      price: maximumPrice,
      color: "#26a69a",
      lineWidth: 1,
      lineStyle: 2, // LineStyle.Dashed
      axisLabelVisible: true,
    }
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
    const areaSeries = chart.addSeries(AreaSeries, {
      lineColor: "#2962FF",
      topColor: "#2e6cca",
      bottomColor: "#0c1526",
    })
    areaSeries.createPriceLine(minPriceLine)
    areaSeries.createPriceLine(maxPriceLine)
    areaSeries.setData(initialData)
    chart.timeScale().fitContent()

    const setLegendContent = (price: number, date: string) => {
      legend.innerHTML = [
        '<div class="text-[12px] font-medium uppercase tracking-[0.08em] text-white/50">BTC / USD</div>',
        `<div class="text-[22px] font-semibold leading-none text-white">${price.toFixed(2)}</div>`,
        `<div class="text-[12px] text-white/70">${date}</div>`,
      ].join("")
    }

    const lastDataPoint = initialData[initialData.length - 1]
    setLegendContent(lastDataPoint.value, lastDataPoint.time)

    chart.subscribeCrosshairMove((param) => {
      if (!param.point || !param.time) {
        setLegendContent(lastDataPoint.value, lastDataPoint.time)
        return
      }

      const data = param.seriesData.get(areaSeries)

      if (!data) {
        setLegendContent(lastDataPoint.value, lastDataPoint.time)
        return
      }

      const price = "value" in data ? data.value : data.close
      const date =
        typeof param.time === "string"
          ? param.time
          : `${param.time.year}-${String(param.time.month).padStart(2, "0")}-${String(param.time.day).padStart(2, "0")}`

      setLegendContent(price, date)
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
  }, [])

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
