import type React from "react"
import type { Metadata } from "next"
import { Geist } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { Auth0Provider } from "@/lib/auth0-provider"
import { CartProvider } from "@/contexts/cart-context"
import { Toaster } from "@/components/ui/toaster"
import "./globals.css"

const geist = Geist({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Kandy Pharmacy - Your Health, Our Priority",
  description:
    "Quality care & Pharmacy services. Caring for your health with trusted professionals and quality medications.",
  icons: {
    icon: "/images/logo.png",
    apple: "/images/logo.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${geist.className} font-sans antialiased`} suppressHydrationWarning>
        <Auth0Provider>
          <CartProvider>
            {children}
            <Toaster />
          </CartProvider>
        </Auth0Provider>
        <Analytics />
      </body>
    </html>
  )
}
