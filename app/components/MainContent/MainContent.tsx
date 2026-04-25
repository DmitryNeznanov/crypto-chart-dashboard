import MainChart from "./PriceChart"

export default function MainContent({
  PriceData,
}: {
  PriceData: { time: string; value: number }[]
}) {
  return (
    <section className="h-full min-h-0">
      <div className="flex h-full min-h-0 flex-col">
        <article>
          <h1>USD</h1>
          <p>price 484575$</p>
        </article>
        <div className="frame min-h-0 flex-1 overflow-hidden">
          <MainChart initialData={PriceData} />
        </div>
      </div>
    </section>
  )
}
