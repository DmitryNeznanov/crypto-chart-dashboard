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

export default function DashboardControls({
  activeRange,
  activeCurrency,
  onRangeChange,
  onCurrencyChange,
}: {
  activeRange: ChartRange
  activeCurrency: Currency
  onRangeChange: (range: ChartRange) => void
  onCurrencyChange: (currency: Currency) => void
}) {
  return (
    <aside className="flex h-full flex-col gap-[16px] p-[16px]">
      <article className="">
        <h2 className="text-lg font-semibold text-white">Сryptocurrency </h2>
        <p className="text-sm text-white/50">
          Select a cryptocurrency to view its price data
        </p>
        <div className="mt-[16px] grid grid-cols-2 gap-3">
          {currencyOptions.map((option) => {
            const isActive = option.value === activeCurrency
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onCurrencyChange(option.value)}
                className={`button-secondary ${
                  isActive
                    ? "border-blue-500 bg-blue-500/30 text-white"
                    : "border-white/10 bg-white/[0.03] text-white/70 hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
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
        <div className="mt-[16px] grid grid-cols-2 gap-3">
          {rangeOptions.map((option) => {
            const isActive = option.value === activeRange

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onRangeChange(option.value)}
                className={`button-secondary ${
                  isActive
                    ? "border-blue-400 bg-blue-500/20 text-white"
                    : "border-white/10 bg-white/[0.03] text-white/70 hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
                }`}>
                {option.label}
              </button>
            )
          })}
        </div>
      </article>
    </aside>
  )
}
