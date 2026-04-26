import {
  ColorType,
  createChart,
  AreaSeries,
  CreatePriceLineOptions,
} from "lightweight-charts"

export function initPriceChart(
  container: HTMLDivElement,
  PriceData: PriceItem[],
) {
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
  })

  // Calculate price lines
  let minimumPrice = PriceData[0].value
  let maximumPrice = minimumPrice
  for (let i = 1; i < PriceData.length; i++) {
    const price = PriceData[i].value
    if (price > maximumPrice) {
      maximumPrice = price
    }
    if (price < minimumPrice) {
      minimumPrice = price
    }
  }

  const minPriceLine: CreatePriceLineOptions = {
    price: minimumPrice,
    color: "#ef5350",
    lineWidth: 1,
    lineStyle: 2,
    axisLabelVisible: true,
  }

  const maxPriceLine: CreatePriceLineOptions = {
    price: maximumPrice,
    color: "#26a69a",
    lineWidth: 1,
    lineStyle: 2,
    axisLabelVisible: true,
  }

  areaSeries.createPriceLine(minPriceLine)
  areaSeries.createPriceLine(maxPriceLine)

  // Set data
  areaSeries.setData(PriceData)

  // Localization
  const currentLocale = window.navigator.languages[0]
  const myPriceFormatter = Intl.NumberFormat(currentLocale, {
    style: "currency",
    currency: "EUR",
  }).format

  chart.applyOptions({
    localization: {
      priceFormatter: myPriceFormatter,
    },
  })

  chart.timeScale().fitContent()

  return { chart, areaSeries }
}
