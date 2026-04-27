import { useState } from "react"
import { IChartApi } from "lightweight-charts"

export default function useCrosshairLegend<T extends Item>(data: T[]) {
  const lastDataPoint = data[data.length - 1]
  const [legend, setLegend] = useState(lastDataPoint)
  const updateLegend = (data: T) => {
    setLegend(data)
  }
  function setupCrosshair(chart: IChartApi) {
    chart.subscribeCrosshairMove((param) => {
      if (!param.time) {
        updateLegend(lastDataPoint)
        return
      }
      const dataPoint = data.find((point) => point.time === param.time)
      if (dataPoint) {
        updateLegend(dataPoint)
      }
    })
  }

  return { legend, setupCrosshair }
}
