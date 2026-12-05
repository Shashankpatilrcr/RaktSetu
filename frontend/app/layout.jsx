import './globals.css'
import { ThemeProvider } from 'next-themes'
import { Toaster } from 'sonner'

export const metadata = {
  title: 'RAKTSETU – Blood & Platelet Exchange Network',
  description: 'Connecting Blood Banks. Saving Every Unit.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      </head>
      <body className="bg-[#FFF8F7] text-[#3B0A16] antialiased selection:bg-[#D91E3F]/15 selection:text-[#D91E3F]">
        <ThemeProvider attribute="class" defaultTheme="light">{children}</ThemeProvider>
        <Toaster richColors position="bottom-right" />
      </body>
    </html>
  )
}
