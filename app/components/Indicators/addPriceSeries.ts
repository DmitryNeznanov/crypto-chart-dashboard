import {
  CandlestickSeries,
  IChartApi,
  CreatePriceLineOptions,
} from "lightweight-charts"
export function addPriceSeries(
  chart: IChartApi,
  chartData: PriceItem[],
  candleData: CandleItem[],
  pane: number,
) {
  const priceSeries = chart.addSeries(
    CandlestickSeries,
    {
      upColor: "#26a69a",
      downColor: "#ef5350",
      borderVisible: false,
      wickUpColor: "#26a69a",
      wickDownColor: "#ef5350",
    },
    pane,
  )
  let min = chartData[0].value
  let max = min

  for (let i = 1; i < chartData.length; i++) {
    const v = chartData[i].value
    if (v > max) max = v
    if (v < min) min = v
  }

  const minLine: CreatePriceLineOptions = {
    price: min,
    color: "#ef5350",
    lineWidth: 1,
    lineStyle: 2,
    axisLabelVisible: true,
  }
  priceSeries.createPriceLine(minLine)

  const maxLine: CreatePriceLineOptions = {
    price: max,
    color: "#4f8bff",
    lineWidth: 1,
    lineStyle: 2,
    axisLabelVisible: true,
  }

  priceSeries.createPriceLine(maxLine)

  priceSeries.setData(candleData)

  return { priceSeries }
}
