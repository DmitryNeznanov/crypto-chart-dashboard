import { IChartApi } from "lightweight-charts"

export default function resizeObserver(chart: IChartApi) {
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
  })

  return resizeObserver
}
