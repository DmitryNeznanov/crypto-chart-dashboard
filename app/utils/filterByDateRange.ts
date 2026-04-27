export default function filterByDateRange<T extends Item>(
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
