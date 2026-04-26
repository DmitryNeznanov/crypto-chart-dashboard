import { useEffect, useRef, forwardRef, useImperativeHandle } from "react"
import { initPriceChart } from "./chart-setup"
import { setupLegendListener } from "./legend"
import resizeObserver from "@/app/utils/resizeObserver"

interface PriceChartProps {
  PriceData: PriceItem[]
}

export default forwardRef<any, PriceChartProps>(function PriceChart(
  { PriceData },
  ref,
) {
  const PriceChartRef = useRef<HTMLDivElement | null>(null)
  const legendRef = useRef<HTMLDivElement | null>(null)
  const chartInstanceRef = useRef<any>(null)

  useImperativeHandle(ref, () => chartInstanceRef.current)

  useEffect(() => {
    const PriceChartContainer = PriceChartRef.current
    const legend = legendRef.current

    if (!PriceChartContainer || !legend) {
      return
    }

    const { chart, areaSeries } = initPriceChart(PriceChartContainer, PriceData)

    chartInstanceRef.current = chart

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
