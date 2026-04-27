interface PriceItem {
  time: string
  value: number
}
interface MACDItem {
  time: string
  macd: number
  signal: number
  histogram: number
}
interface MFIItem {
  time: string
  value: number
}
interface CandleItem {
  time: string
  open: number
  high: number
  low: number
  close: number
}
type Item = {
  time: string
}
type ChartRange = "1m" | "3m" | "6m" | "all"
type Currency = "BTC" | "USDT" | "ETH"
