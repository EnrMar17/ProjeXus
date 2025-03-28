export const metadata = {
  title: "ProjeXus",
  description: "Plataforma para administración de proyectos",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <link rel="stylesheet" href="../public/styles.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
