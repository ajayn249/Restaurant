import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "RestoPOS Admin",
  description: "Restaurant POS Management Panel",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
