import {
  CreatePriceLineOptions,
  IChartApi,
  LineSeries,
} from "lightweight-charts"

export function addMFISeries(
  chart: IChartApi,
  MFIData: MFIItem[],
  pane: number,
) {
  const mfiSeries = chart.addSeries(
    LineSeries,
    {
      color: "#ffcc00",
      lineWidth: 2,
      lastValueVisible: false,
      priceLineVisible: false,
    },
    pane,
  )
  const minPriceLine: CreatePriceLineOptions = {
    price: 30,
    color: "#ef5350",
    lineWidth: 1,
    axisLabelVisible: true,
  }
  mfiSeries.createPriceLine(minPriceLine)

  const avgPriceLine: CreatePriceLineOptions = {
    price: 50,
    color: "#ffba4e",
    lineWidth: 1,
    axisLabelVisible: true,
  }
  mfiSeries.createPriceLine(avgPriceLine)

  const maxPriceLine: CreatePriceLineOptions = {
    price: 70,
    color: "#26a69a",
    lineWidth: 1,
    axisLabelVisible: true,
  }
  mfiSeries.createPriceLine(maxPriceLine)

  mfiSeries.setData(
    MFIData.map((p) => ({
      time: p.time,
      value: p.value,
    })),
  )
}
