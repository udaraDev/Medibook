import type { Metadata, Viewport } from 'next'
import { Poppins } from 'next/font/google'
import './globals.css'

const poppins = Poppins({ 
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'] 
})

export const metadata: Metadata = {
  title: 'MediBook — Clinic Management',
  description: 'A medical clinic management platform for patients, doctors and admins.',
}

export const viewport: Viewport = {
  themeColor: '#f1f5f9',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="bg-background" suppressHydrationWarning>
      <body className={`${poppins.className} font-sans antialiased`}>
        {children}
      </body>
    </html>
  )
}
