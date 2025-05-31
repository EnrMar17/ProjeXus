import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "./Providers";
import PageTransition from "@/components/ui/PageTransition";
import { Toaster } from "react-hot-toast";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ProjeXus",
  description: "Gestion de convocatorias",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#fdfbfb]`}
      >
        <Providers>
          <PageTransition>
            <div className="relative min-h-screen">{children}</div>
          </PageTransition>
        </Providers>

        {/* ✅ Toaster para alertas bonitas */}
        <Toaster
          position="bottom-center"
          toastOptions={{
            style: {
              fontSize: "0.9rem",
              borderRadius: "10px",
              padding: "12px 16px",
            },
            success: {
              style: { background: "#e6fffa", color: "#175A8B" },
            },
            error: {
              style: { background: "#fff1f2", color: "#b91c1c" },
            },
          }}
        />
      </body>
    </html>
  );
}
