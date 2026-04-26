import { useEffect, useRef } from "react"
import { initMFIChart } from "./chart-setup"
import { setupMFILegendListener } from "./legend"
import resizeObserver from "@/app/utils/resizeObserver"

interface MFIProps {
  MFIData: MFIItem[]
}

export default function MFI({ MFIData }: MFIProps) {
  const MFIChartRef = useRef<HTMLDivElement | null>(null)
  const legendRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const MFIChartContainer = MFIChartRef.current
    const legend = legendRef.current

    if (!MFIChartContainer || !legend) {
      return
    }

    const { chart, areaSeries } = initMFIChart(MFIChartContainer)

    // Set data
    areaSeries.setData(MFIData)

    // Setup legend
    setupMFILegendListener(chart, areaSeries, legend, MFIData)

    // Resize observer
    const resizeChart = resizeObserver(chart)
    resizeChart.observe(MFIChartContainer)

    return () => {
      resizeChart.disconnect()
      chart.remove()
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
