import type { Metadata } from 'next'
import './globals.css'
import '@/styles/globals.css'

export const metadata: Metadata = {
  title: 'EcommStore - Your Online Shopping Platform',
  description:
    'Shop electronics and more with secure Razorpay payments and fast Shiprocket shipping',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="flex flex-col min-h-screen">
          <main className="flex-1">{children}</main>
        </div>
      </body>
    </html>
  )
}
