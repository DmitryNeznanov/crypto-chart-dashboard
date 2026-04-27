"use client"

import handleDownloadJSON from "@/app/utils/handleDownloadJSON"
import handleShare from "@/app/utils/handleShare"
import useTimer from "@/app/hooks/useTimer"
export default function Header({
  PriceData,
  currency,
}: {
  PriceData: PriceItem[]
  currency: Currency
}) {
  const lastPrice = PriceData[PriceData.length - 1]?.value
  const utcTime = useTimer()

  return (
    <section className="h-max">
      <div className="h-full flex flex-row items-center gap-[16px] shrink-1 ">
        <h1 className="text-2xl font-bold text-blue-500">{currency}</h1>
        <p className="text-white/50">
          {lastPrice ? `Price: ${lastPrice}€` : "Price -"}
        </p>
        <div className="ml-auto flex flex-row gap-[16px] items-center">
          <button
            onClick={() => handleDownloadJSON(PriceData, currency)}
            className="button-primary">
            Download JSON
          </button>
          <button
            onClick={handleShare}
            className="button-primary">
            Share
          </button>
          <p className="text-sm text-white/50 tabular-nums">UTC: {utcTime}</p>
        </div>
      </div>
    </section>
  )
}
