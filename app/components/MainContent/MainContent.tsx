import MainChart from "./PriceChart"

export default function MainContent({ PriceData }: { PriceData: PriceItem[] }) {
  return (
    <section className="h-full">
      <div className="flex h-full flex-col">
        <article>
          <h1>USD</h1>
          <p>price 484575$</p>
        </article>
        <div className="frame flex-1 overflow-hidden">
          <MainChart PriceData={PriceData} />
        </div>
      </div>
    </section>
  )
}
