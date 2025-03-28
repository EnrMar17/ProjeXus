import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'ProjeXus',
  description: 'Plataforma para gestión de proyectos',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
