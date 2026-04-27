"use client"

import { useState } from "react"
import BTCPriceHistory from "./data/BTC.json"
import ETHPriceHistory from "./data/ETH.json"
import USDTPriceHistory from "./data/USDT.json"
import Settings from "./components/Controls"
import calcMACD from "./utils/calcMACD"
import calcMFI from "./utils/calcMFI"
import PriceChart from "./components/Chart"
import Header from "./components/Header"
import filterByDateRange from "./utils/filterByDateRange"
import calcCandle from "./utils/calcCandle"

export default function Dashboard() {
  const [activeRange, setActiveRange] = useState<ChartRange>("all")
  const [activeCurrency, setActiveCurrency] = useState<Currency>("BTC")
  const [indicators, setIndicators] = useState({
    price: true,
    macd: true,
    mfi: true,
  })
  // Map currency
  const priceHistoryMap: Record<Currency, PriceItem[]> = {
    BTC: BTCPriceHistory,
    USDT: USDTPriceHistory,
    ETH: ETHPriceHistory,
  }
  // Prepare data for charts
  const baseData = priceHistoryMap[activeCurrency]

  const filteredData = filterByDateRange(baseData, activeRange)
  const chartCandleData = calcCandle(filteredData)
  const MACDData = filterByDateRange(calcMACD(filteredData), activeRange)
  const MFIData = filterByDateRange(calcMFI(filteredData), activeRange)

  function handleCurrencyChange(key: "macd" | "mfi" | "price") {
    setIndicators((prev) => ({
      ...prev,
      [key]: !prev[key],
    }))
  }
  return (
    <div
      className="grid h-screen w-screen gap-[16px] p-[16px] bg-black overflow-hidden grid-cols-[minmax(0,1fr)_260px] grid-rows-[60px_1fr_minmax(0,1fr)]
">
      <div className="min-h-0 frame col-span-1 row-start-1">
        <Header
          PriceData={filteredData}
          currency={activeCurrency}
        />
      </div>
      <div className="min-h-0 frame col-start-2 row-span-3 row-start-1">
        <Settings
          activeRange={activeRange}
          activeCurrency={activeCurrency}
          onRangeChange={setActiveRange}
          onCurrencyChange={setActiveCurrency}
          indicators={indicators}
          onToggleIndicator={handleCurrencyChange}
        />
      </div>
      <div className="min-h-0 frame col-start-1 row-start-2 row-span-2">
        <PriceChart
          chartData={filteredData}
          chartCandleData={chartCandleData}
          MACDData={MACDData}
          MFIData={MFIData}
          indicators={indicators}
        />
      </div>
      {/* <div className="min-h-0 col-start-1 row-start-3 grid grid-cols-2 gap-4">
        <div className="min-h-0 frame">
          <MACD MACDData={MACDData} />
        </div>
        <div className="min-h-0 frame">
          <MFI MFIData={MFIData} />
        </div>
      </div> */}
      {/* <div
        className="min-h-0 col-start-1 row-start-3 grid gap-4"
        style={{
          gridTemplateColumns:
            indicators.macd && indicators.mfi ? "1fr 1fr" : "1fr",
        }}>
        {indicators.macd && (
          <div className="min-h-0 frame">
            <MACD MACDData={MACDData} />
          </div>
        )}

        {indicators.mfi && (
          <div className="min-h-0 frame">
            <MFI MFIData={MFIData} />
          </div>
        )}
      </div> */}
    </div>
  )
}
