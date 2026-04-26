export function setMFILegendContent(
  legend: HTMLDivElement,
  price: number,
  date: string,
) {
  legend.innerHTML = [
    '<div class="text-[12px] font-medium uppercase tracking-[0.08em] text-white/50">BTC / USD</div>',
    `<div class="text-[22px] font-semibold leading-none text-white">${price.toFixed(2)}</div>`,
    `<div class="text-[12px] text-white/70">${date}</div>`,
  ].join("")
}

export function setupMFILegendListener(
  chart: any,
  areaSeries: any,
  legend: HTMLDivElement,
  MFIData: MFIItem[],
) {
  const lastDataPoint = MFIData[MFIData.length - 1]
  setMFILegendContent(legend, lastDataPoint.value, lastDataPoint.time)

  chart.subscribeCrosshairMove((param: any) => {
    if (!param.point || !param.time) {
      setMFILegendContent(legend, lastDataPoint.value, lastDataPoint.time)
      return
    }

    const data = param.seriesData.get(areaSeries)

    if (!data) {
      setMFILegendContent(legend, lastDataPoint.value, lastDataPoint.time)
      return
    }

    const price = "value" in data ? data.value : lastDataPoint.value
    const date =
      typeof param.time === "string"
        ? param.time
        : typeof param.time === "object" && "year" in param.time
          ? `${param.time.year}-${String(param.time.month).padStart(2, "0")}-${String(param.time.day).padStart(2, "0")}`
          : lastDataPoint.time

    setMFILegendContent(legend, price, date)
  })
}
