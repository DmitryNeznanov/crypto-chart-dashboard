import {
  AreaSeries,
  ColorType,
  type CreatePriceLineOptions,
  createChart,
} from "lightweight-charts"
import { useEffect, useRef } from "react"

export default function MFI({ MFIData }: { MFIData: MFIItem[] }) {
  const MFIChartRef = useRef<HTMLDivElement | null>(null)
  const legendRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const MFIChartContainer = MFIChartRef.current
    const legend = legendRef.current

    if (!MFIChartContainer || !legend) {
      return
    }

    // Chart
    const MFIchart = createChart(MFIChartContainer, {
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
    const areaSeries = MFIchart.addSeries(AreaSeries, {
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
      color: "white",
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

    // Set data
    areaSeries.setData(MFIData)

    // Fit content
    MFIchart.timeScale().fitContent()

    // Legend
    const setLegendContent = (price: number, date: string) => {
      legend.innerHTML = [
        '<div class="text-[12px] font-medium uppercase tracking-[0.08em] text-white/50">BTC / USD</div>',
        `<div class="text-[22px] font-semibold leading-none text-white">${price.toFixed(2)}</div>`,
        `<div class="text-[12px] text-white/70">${date}</div>`,
      ].join("")
    }
    const lastDataPoint = MFIData[MFIData.length - 1]
    setLegendContent(lastDataPoint.value, lastDataPoint.time)
    MFIchart.subscribeCrosshairMove((param) => {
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

      MFIchart.applyOptions({
        width,
        height,
      })
      MFIchart.timeScale().fitContent()
    })

    resizeObserver.observe(MFIChartContainer)
    // Cleanup
    return () => {
      resizeObserver.disconnect()
      MFIchart.remove()
    }
  }, [MFIData])

  return (
    <div className="relative h-full w-full">
      <div
        ref={legendRef}
        className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col gap-1"
      />
      <div
        ref={MFIChartRef}
        className="h-full w-full"
      />
    </div>
  )
}
