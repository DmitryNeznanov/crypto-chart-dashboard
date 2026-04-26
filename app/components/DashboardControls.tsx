type ChartRange = "1m" | "3m" | "6m" | "all"
type Currency = "BTC" | "USDT" | "ETH"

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
    <aside className="flex h-full flex-col gap-6 p-5">
      <div className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-white/45">
          Asset
        </p>
        <h2 className="text-lg font-semibold text-white">Current currency</h2>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {currencyOptions.map((option) => {
          const isActive = option.value === activeCurrency

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onCurrencyChange(option.value)}
              className={`rounded-lg border px-4 py-3 text-left text-sm font-medium transition ${
                isActive
                  ? "border-emerald-400 bg-emerald-500/20 text-white"
                  : "border-white/10 bg-white/[0.03] text-white/70 hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
              }`}
            >
              {option.label}
            </button>
          )
        })}
      </div>

      <div className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-white/45">
          Chart Range
        </p>
        <h2 className="text-lg font-semibold text-white">Slice active charts</h2>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {rangeOptions.map((option) => {
          const isActive = option.value === activeRange

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onRangeChange(option.value)}
              className={`rounded-lg border px-4 py-3 text-left text-sm font-medium transition ${
                isActive
                  ? "border-blue-400 bg-blue-500/20 text-white"
                  : "border-white/10 bg-white/[0.03] text-white/70 hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
              }`}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </aside>
  )
}
