import type { Metadata } from "next"
import { Inter, JetBrains_Mono } from "next/font/google"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter-sans",
})
const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
})
export const metadata: Metadata = {
  title: "Crypto Chart Dashboard",
  description:
    "A dashboard for displaying cryptocurrency charts using the lightweight-charts library.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetBrainsMono.variable} h-full`}>
      <body className="">
        <main>{children}</main>
      </body>
    </html>
  )
}
