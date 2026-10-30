import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import './recall-desk.css'
import './sketchbook-readability.css'

const interfaceFont = localFont({
  src: './fonts/Figtree-wght.ttf',
  weight: '300 900',
  variable: '--font-interface',
  display: 'swap',
})
const sketchDisplayFont = localFont({
  src: [
    { path: './fonts/CabinSketch-Regular.ttf', weight: '400' },
    { path: './fonts/CabinSketch-Bold.ttf', weight: '700' },
  ],
  variable: '--font-sketch',
  display: 'swap',
})
const pencilFont = localFont({
  src: './fonts/ReenieBeanie-Regular.ttf',
  weight: '400',
  variable: '--font-pencil',
  display: 'swap',
})
const typewriterFont = localFont({
  src: './fonts/CutiveMono-Regular.ttf',
  weight: '400',
  variable: '--font-typewriter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'AVI — Recall Desk',
  description: 'A personal archive that brings useful saved things back when you return to the work.',
  applicationName: 'AVI',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}
export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4efe4' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${interfaceFont.variable} ${sketchDisplayFont.variable} ${pencilFont.variable} ${typewriterFont.variable}`}>
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}

