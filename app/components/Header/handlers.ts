export function handleDownloadJSON(PriceData: PriceItem[], currency: string) {
  const jsonString = JSON.stringify(PriceData, null, 2)
  const blob = new Blob([jsonString], { type: "application/json" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `${currency}.json`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function handleShare() {
  const currentUrl = window.location.href
  navigator.clipboard.writeText(currentUrl).then(() => {
    alert("Link copied to clipboard!")
  })
}

export function handleScreenshot(chartRef: any) {
  if (!chartRef || !chartRef.current) {
    alert("Chart is not loaded yet")
    return
  }

  try {
    const canvas = chartRef.current.takeScreenshot()
    canvas.toBlob((blob: Blob | null) => {
      if (!blob) {
        alert("Failed to create screenshot blob")
        return
      }
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `chart-${new Date().toISOString().slice(0, 10)}.png`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    })
  } catch (error) {
    console.error("Failed to take screenshot:", error)
    alert("Failed to take screenshot")
  }
}
