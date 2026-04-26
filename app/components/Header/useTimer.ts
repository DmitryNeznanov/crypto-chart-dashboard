import { useEffect, useState } from "react"

export function useTimer() {
  const [utcTime, setUtcTime] = useState<string>("")

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      const utcString = now.toLocaleTimeString("en-US", {
        timeZone: "UTC",
        hour12: false,
      })
      setUtcTime(utcString)
    }

    updateTime()
    const interval = setInterval(updateTime, 1000)

    return () => clearInterval(interval)
  }, [])

  return utcTime
}
