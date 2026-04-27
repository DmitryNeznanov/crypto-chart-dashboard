export default function handleShare() {
  const currentUrl = window.location.href
  navigator.clipboard.writeText(currentUrl).then(() => {
    alert("Link copied to clipboard!")
  })
}
