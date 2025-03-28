
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'ProjeXus',
  description: 'Landing Page',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body className="font-sans bg-[#f8f8f8]">{children}</body>
    </html>
  )
}
