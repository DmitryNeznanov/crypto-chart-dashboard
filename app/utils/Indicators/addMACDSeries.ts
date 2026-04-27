import { HistogramSeries, IChartApi, LineSeries } from "lightweight-charts"
export function addMACDSeries(
  chart: IChartApi,
  MACDData: MACDItem[],
  pane: number,
) {
  const histogramSeries = chart.addSeries(HistogramSeries, {}, pane)

  const macdSeries = chart.addSeries(
    LineSeries,
    {
      color: "#4f8cff",
      lineWidth: 2,
    },
    pane,
  )

  const signalSeries = chart.addSeries(
    LineSeries,
    {
      color: "#ffb74d",
      lineWidth: 2,
    },
    pane,
  )

  histogramSeries.setData(
    MACDData.map((p) => ({
      time: p.time,
      value: p.histogram,
      color: p.histogram >= 0 ? "#26a69a" : "#ef5350",
    })),
  )

  macdSeries.setData(
    MACDData.map((p) => ({
      time: p.time,
      value: p.macd,
    })),
  )

  signalSeries.setData(
    MACDData.map((p) => ({
      time: p.time,
      value: p.signal,
    })),
  )
}
