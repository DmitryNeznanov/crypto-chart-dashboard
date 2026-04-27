export default function calcMFI(data: PriceItem[]): MFIItem[] {
  const result = []

  for (let i = 1; i < data.length; i++) {
    const prev = data[i - 1].value
    const curr = data[i].value

    const change = curr - prev

    const volumeFactor = Math.abs(change)

    const rawFlow = change * volumeFactor

    let mfi = 50 + rawFlow * 8

    mfi = Math.max(0, Math.min(100, mfi))

    result.push({
      time: data[i].time,
      value: +mfi.toFixed(2),
    })
  }

  return result
}
