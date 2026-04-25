type Point = { time: string; value: number }

type MACDPoint = {
  time: string
  macd: number
  signal: number
  histogram: number
}

// EMA helper
function calcEMA(data: number[], period: number) {
  const k = 2 / (period + 1)
  const ema: number[] = []

  let prev = data[0]

  ema.push(prev)

  for (let i = 1; i < data.length; i++) {
    const current = data[i] * k + prev * (1 - k)
    ema.push(current)
    prev = current
  }

  return ema
}

// MACD
export function calcMACD(price: Point[]): MACDPoint[] {
  const values = price.map((p) => p.value)

  const ema12 = calcEMA(values, 12)
  const ema26 = calcEMA(values, 26)

  const macdLine = ema12.map((v, i) => v - ema26[i])

  const signalLine = calcEMA(macdLine, 9)

  return price.map((p, i) => ({
    time: p.time,
    macd: macdLine[i],
    signal: signalLine[i],
    histogram: macdLine[i] - signalLine[i],
  }))
}
