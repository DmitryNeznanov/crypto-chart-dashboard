"use client"

import { useState, useRef } from "react"
import BTCPriceHistory from "./data/BTC.json"
import ETHPriceHistory from "./data/ETH.json"
import USDTPriceHistory from "./data/USDT.json"
import Settings from "./components/DashboardControls"
import calcMACD from "./utils/calcMACD"
import calcFakeMFI from "./utils/caclMFI"
import PriceChart from "./components/PriceChart"
import Header from "./components/Header"
import MACD from "./components/Indicators/MACD"
import MFI from "./components/Indicators/MFI"

// Ts types
type ChartRange = "1m" | "3m" | "6m" | "all"
type Currency = "BTC" | "USDT" | "ETH"

// Helper function to filter data based on the selected range
function filterByRange<T extends { time: string }>(
  data: T[],
  activeRange: ChartRange,
) {
  if (data.length === 0 || activeRange === "all") {
    return data
  }

  const lastDataPoint = data[data.length - 1]
  const endDate = new Date(`${lastDataPoint.time}T23:59:59`)
  const startDate = new Date(endDate)

  if (activeRange === "1m") {
    startDate.setMonth(endDate.getMonth() - 1)
  } else if (activeRange === "3m") {
    startDate.setMonth(endDate.getMonth() - 3)
  } else {
    startDate.setMonth(endDate.getMonth() - 6)
  }

  return data.filter((item) => new Date(`${item.time}T00:00:00`) >= startDate)
}

export default function Dashboard() {
  const [activeRange, setActiveRange] = useState<ChartRange>("all")
  const [activeCurrency, setActiveCurrency] = useState<Currency>("BTC")
  const chartRef = useRef<any>(null)
  // Map currency
  const priceHistoryMap: Record<Currency, PriceItem[]> = {
    BTC: BTCPriceHistory,
    USDT: USDTPriceHistory,
    ETH: ETHPriceHistory,
  }
  // Prepare data for charts
  const allPriceData = priceHistoryMap[activeCurrency]
  const allMACDData: MACDItem[] = calcMACD(allPriceData)
  const allMFIData: MFIItem[] = calcFakeMFI(allPriceData)
  const PriceData = filterByRange(allPriceData, activeRange)
  const MACDData = filterByRange(allMACDData, activeRange)
  const MFIData = filterByRange(allMFIData, activeRange)

  return (
    <div className="grid grid-cols-12 grid-rows-12 h-screen w-screen gap-[16px] bg-black p-[16px]">
      <div className="frame col-span-10 row-span-1">
        <Header
          PriceData={PriceData}
          currency={activeCurrency}
          chartRef={chartRef}
        />
      </div>
      <div className="frame col-span-10 row-span-6 col-start-1 row-start-2">
        <PriceChart
          PriceData={PriceData}
          ref={chartRef}
        />
      </div>
      <div className="frame col-span-5 row-span-5 col-start-1 row-start-8 bg-background">
        <MACD MACDData={MACDData} />
      </div>
      <div className="frame col-span-5 row-span-5 col-start-6 row-start-8">
        <MFI MFIData={MFIData} />
      </div>
      <div className="frame col-span-2 row-span-12 col-start-11 row-start-1">
        <Settings
          activeRange={activeRange}
          activeCurrency={activeCurrency}
          onRangeChange={setActiveRange}
          onCurrencyChange={setActiveCurrency}
        />
      </div>
    </div>
  )
}
