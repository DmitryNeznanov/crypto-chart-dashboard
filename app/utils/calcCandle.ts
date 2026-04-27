export default function calcCandle(data: PriceItem[]): CandleItem[] {
  if (!data.length) return []

  return data.map((item, index) => {
    const prev = data[index - 1]

    const open = prev ? prev.value : item.value
    const close = item.value

    return {
      time: item.time,
      open,
      high: Math.max(open, close),
      low: Math.min(open, close),
      close,
    }
  })
}
