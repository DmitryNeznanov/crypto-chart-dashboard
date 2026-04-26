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
