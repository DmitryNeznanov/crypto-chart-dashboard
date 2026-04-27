const rangeOptions: { label: string; value: ChartRange }[] = [
  { label: "1m", value: "1m" },
  { label: "3m", value: "3m" },
  { label: "6m", value: "6m" },
  { label: "all", value: "all" },
]
const currencyOptions: { label: string; value: Currency }[] = [
  { label: "BTC", value: "BTC" },
  { label: "USDT", value: "USDT" },
  { label: "ETH", value: "ETH" },
]

export default function Controls({
  activeRange,
  activeCurrency,
  onRangeChange,
  onCurrencyChange,
  indicators,
  onToggleIndicator,
}: {
  activeRange: ChartRange
  activeCurrency: Currency
  onRangeChange: (range: ChartRange) => void
  onCurrencyChange: (currency: Currency) => void
  indicators: { macd: boolean; mfi: boolean; price: boolean }
  onToggleIndicator: (key: "macd" | "mfi" | "price") => void
}) {
  return (
    <aside className="flex h-full flex-col gap-[16px] p-[16px]">
      <article className="">
        <h2 className="text-lg font-semibold text-white">Сryptocurrency </h2>
        <p className="text-sm text-white/50">
          Select a cryptocurrency to view its price data
        </p>
        <div className="mt-[16px] grid grid-cols-2 gap-[12px]">
          {currencyOptions.map((option) => {
            const isActive = option.value === activeCurrency
            return (
              <button
                disabled={isActive}
                key={option.value}
                type="button"
                onClick={() => onCurrencyChange(option.value)}
                className={` ${
                  isActive ? "button-active" : "button-inactive"
                }`}>
                {option.label}
              </button>
            )
          })}
        </div>
      </article>
      <article>
        <h2 className="text-lg font-semibold text-white">Chart Range</h2>
        <p className="text-sm text-white/50">Select a time range</p>
        <div className="mt-[16px] grid grid-cols-2 gap-[16px]">
          {rangeOptions.map((option) => {
            const isActive = option.value === activeRange

            return (
              <button
                disabled={isActive}
                key={option.value}
                type="button"
                onClick={() => onRangeChange(option.value)}
                className={` ${
                  isActive ? "button-active" : "button-inactive"
                }`}>
                {option.label}
              </button>
            )
          })}
        </div>
      </article>
      <article>
        <h2 className="text-lg font-semibold text-white">Indicators</h2>
        <p className="text-sm text-white/50">Toggle technical indicators</p>

        <div className="mt-[16px] flex flex-col gap-[12px]">
          <button
            onClick={() => onToggleIndicator("price")}
            className={indicators.price ? "button-active" : "button-inactive"}>
            Price
          </button>
          <button
            onClick={() => onToggleIndicator("macd")}
            className={indicators.macd ? "button-active" : "button-inactive"}>
            MACD
          </button>

          <button
            onClick={() => onToggleIndicator("mfi")}
            className={indicators.mfi ? "button-active" : "button-inactive"}>
            MFI
          </button>
        </div>
      </article>
    </aside>
  )
}
