import {
  AreaSeries,
  ColorType,
  type CreatePriceLineOptions,
  createChart,
} from "lightweight-charts"

export function initMFIChart(container: HTMLDivElement) {
  const chart = createChart(container, {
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

  const areaSeries = chart.addSeries(AreaSeries, {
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

  chart.timeScale().fitContent()

  return { chart, areaSeries }
}
