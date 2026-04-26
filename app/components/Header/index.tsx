"use client"

import { useTimer } from "./useTimer"
import { handleDownloadJSON, handleShare, handleScreenshot } from "./handlers"

interface HeaderProps {
  PriceData: PriceItem[]
  currency: "BTC" | "USDT" | "ETH"
  chartRef?: any
}

export default function Header({ PriceData, currency, chartRef }: HeaderProps) {
  const lastPrice = PriceData[PriceData.length - 1]?.value
  const utcTime = useTimer()

  return (
    <section className="h-max">
      <div className="h-full flex flex-row items-center gap-[16px] shrink-1 ">
        <h1>{currency}</h1>
        <p>{lastPrice ? `price ${lastPrice}$` : "price -"}</p>
        <button
          onClick={() => handleDownloadJSON(PriceData, currency)}
          className="rounded bg-blue-500 px-3 py-1 text-sm text-white hover:bg-blue-600 active:bg-blue-700">
          Download JSON
        </button>
        <button
          onClick={handleShare}
          className="rounded bg-green-500 px-3 py-1 text-sm text-white hover:bg-green-600 active:bg-green-700">
          Share
        </button>
        <button
          onClick={() => handleScreenshot(chartRef)}
          className="rounded bg-purple-500 px-3 py-1 text-sm text-white hover:bg-purple-600 active:bg-purple-700">
          Screenshot
        </button>
        <p className="ml-auto text-sm text-gray-500">UTC: {utcTime}</p>
      </div>
    </section>
  )
}
