import {
  ColorType,
  createChart,
  HistogramSeries,
  LineSeries,
} from "lightweight-charts"

export function initMACDChart(container: HTMLDivElement) {
  const chart = createChart(container, {
    layout: {
      background: { type: ColorType.Solid, color: "#0b0f1a" },
      textColor: "white",
    },
    grid: {
      vertLines: {
        color: "black",
      },
      horzLines: {
        color: "black",
      },
    },
  })

  const areaSeries = chart.addSeries(HistogramSeries, {
    lastValueVisible: false,
    priceLineVisible: false,
  })

  const macdSeries = chart.addSeries(LineSeries, {
    color: "#4f8cff",
    lineWidth: 2,
    lastValueVisible: false,
    priceLineVisible: false,
  })

  const signalSeries = chart.addSeries(LineSeries, {
    color: "#ffb74d",
    lineWidth: 2,
    lastValueVisible: false,
    priceLineVisible: false,
  })

  chart.timeScale().fitContent()

  return { chart, areaSeries, macdSeries, signalSeries }
}

export function setMACDData(
  areaSeries: any,
  macdSeries: any,
  signalSeries: any,
  MACDData: MACDItem[],
) {
  areaSeries.setData(
    MACDData.map((point) => ({
      time: point.time,
      value: point.histogram,
      color: point.histogram >= 0 ? "#26a69a" : "#ef5350",
    })),
  )

  macdSeries.setData(
    MACDData.map((point) => ({
      time: point.time,
      value: point.macd,
    })),
  )

  signalSeries.setData(
    MACDData.map((point) => ({
      time: point.time,
      value: point.signal,
    })),
  )
}
