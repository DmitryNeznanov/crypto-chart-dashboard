import type { LogicalRange } from "lightweight-charts"
import MainChart from "./PriceChart"

export default function MainContent({
  PriceData,
  crosshairTime,
  onCrosshairChange,
  activeChart,
  onActiveChartChange,
  visibleLogicalRange,
  onVisibleLogicalRangeChange,
}: {
  PriceData: PriceItem[]
  crosshairTime: string | null
  onCrosshairChange: (time: string | null) => void
  activeChart: "price" | "macd" | "mfi" | null
  onActiveChartChange: (chart: "price" | "macd" | "mfi" | null) => void
  visibleLogicalRange: LogicalRange | null
  onVisibleLogicalRangeChange: (range: LogicalRange | null) => void
}) {
  return (
    <section className="h-full">
      <div className="flex h-full flex-col">
        <article>
          <h1>USD</h1>
          <p>price 484575$</p>
        </article>
        <div className="frame flex-1 overflow-hidden">
          <MainChart
            PriceData={PriceData}
            crosshairTime={crosshairTime}
            onCrosshairChange={onCrosshairChange}
            activeChart={activeChart}
            onActiveChartChange={onActiveChartChange}
            visibleLogicalRange={visibleLogicalRange}
            onVisibleLogicalRangeChange={onVisibleLogicalRangeChange}
          />
        </div>
      </div>
    </section>
  )
}
