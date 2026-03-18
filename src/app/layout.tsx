import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Link from 'next/link'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Cookbook & Grocery',
  description: 'Your personal cookbook and grocery manager',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
          <div className="max-w-6xl mx-auto px-4">
            <div className="flex items-center justify-between h-14">
              <Link href="/" className="font-bold text-lg text-gray-900">
                🍳 CookBook
              </Link>
              <div className="flex gap-6">
                <Link href="/cookbook" className="text-gray-600 hover:text-gray-900 font-medium">
                  Cookbook
                </Link>
                <Link href="/grocery" className="text-gray-600 hover:text-gray-900 font-medium">
                  Grocery
                </Link>
                <Link href="/suggest" className="text-gray-600 hover:text-gray-900 font-medium">
                  Suggest
                </Link>
              </div>
            </div>
          </div>
        </nav>
        <main className="max-w-6xl mx-auto px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  )
}
