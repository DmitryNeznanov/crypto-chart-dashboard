import { useEffect, useRef } from "react"
import { initMACDChart, setMACDData } from "./chart-setup"
import { setupMACDLegendListener } from "./legend"
import resizeObserver from "@/app/utils/resizeObserver"

interface MACDProps {
  MACDData: MACDItem[]
}

export default function MACD({ MACDData }: MACDProps) {
  const MACDRef = useRef<HTMLDivElement | null>(null)
  const legendRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const MACDChartContainer = MACDRef.current
    const legend = legendRef.current

    if (!MACDChartContainer || !legend) {
      return
    }

    const { chart, areaSeries, macdSeries, signalSeries } =
      initMACDChart(MACDChartContainer)

    // Set data
    setMACDData(areaSeries, macdSeries, signalSeries, MACDData)

    // Setup legend
    setupMACDLegendListener(
      chart,
      areaSeries,
      macdSeries,
      signalSeries,
      legend,
      MACDData,
    )

    // Resize observer
    const resizeChart = resizeObserver(chart)
    resizeChart.observe(MACDChartContainer)

    return () => {
      resizeChart.disconnect()
      chart.remove()
    }
  }, [MACDData])

  return (
    <div className="relative h-full w-full">
      <div
        ref={legendRef}
        className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col gap-1"
      />
      <div
        ref={MACDRef}
        className="h-full w-full"
      />
    </div>
  )
}
