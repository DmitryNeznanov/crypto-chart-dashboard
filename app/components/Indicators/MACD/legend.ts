export function setMACDLegendContent(
  legend: HTMLDivElement,
  macd: number,
  signal: number,
  histogram: number,
  date: string,
) {
  legend.innerHTML = [
    '<div class="text-[12px] font-medium  text-foreground">MACD</div>',
    `<div class="text-[22px] font-semibold leading-none text-foreground">${macd.toFixed(2)}</div>`,
    `<div class="text-[12px] text-foreground">Signal ${signal.toFixed(2)}</div>`,
    `<div class="text-[12px] text-foreground">Histogram ${histogram.toFixed(2)}</div>`,
    `<div class="text-[12px] text-foreground">${date}</div>`,
  ].join("")
}

export function setupMACDLegendListener(
  chart: any,
  areaSeries: any,
  macdSeries: any,
  signalSeries: any,
  legend: HTMLDivElement,
  MACDData: MACDItem[],
) {
  const lastDataPoint = MACDData[MACDData.length - 1]
  setMACDLegendContent(
    legend,
    lastDataPoint.macd,
    lastDataPoint.signal,
    lastDataPoint.histogram,
    lastDataPoint.time,
  )

  chart.subscribeCrosshairMove((param: any) => {
    if (!param.point || !param.time) {
      setMACDLegendContent(
        legend,
        lastDataPoint.macd,
        lastDataPoint.signal,
        lastDataPoint.histogram,
        lastDataPoint.time,
      )
      return
    }

    const histogramData = param.seriesData.get(areaSeries)
    const macdDataPoint = param.seriesData.get(macdSeries)
    const signalDataPoint = param.seriesData.get(signalSeries)

    if (!histogramData || !macdDataPoint || !signalDataPoint) {
      setMACDLegendContent(
        legend,
        lastDataPoint.macd,
        lastDataPoint.signal,
        lastDataPoint.histogram,
        lastDataPoint.time,
      )
      return
    }

    const histogramValue =
      "value" in histogramData ? histogramData.value : lastDataPoint.histogram
    const macdValue =
      "value" in macdDataPoint ? macdDataPoint.value : lastDataPoint.macd
    const signalValue =
      "value" in signalDataPoint ? signalDataPoint.value : lastDataPoint.signal
    const date =
      typeof param.time === "string"
        ? param.time
        : typeof param.time === "object" && "year" in param.time
          ? `${param.time.year}-${String(param.time.month).padStart(2, "0")}-${String(param.time.day).padStart(2, "0")}`
          : lastDataPoint.time

    setMACDLegendContent(legend, macdValue, signalValue, histogramValue, date)
  })
}
