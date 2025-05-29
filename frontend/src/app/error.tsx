"use client";
import { useEffect } from "react";
import Link from "next/link";
import { Bug } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  useEffect(() => {
    console.error("🔴 Error capturado por error.tsx:", error);
  }, [error]);

  return (
    <html>
      <body className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-[#fdecea] via-white to-[#fff7f7] px-6 text-center font-sans">
        <img src="/logo.png" alt="Logo ProjeXus" className="h-12 mb-6" />
        <div className="bg-red-100 p-6 rounded-full mb-6 animate-pulse">
          <Bug className="w-16 h-16 text-red-500" />
        </div>
        <h1 className="text-4xl font-bold text-red-600">500</h1>
        <p className="text-lg text-gray-700 mt-2 font-medium">
          Algo salió mal dentro de ProjeXus. 😓
        </p>
        <p className="text-sm text-gray-500 mt-1">
          No te preocupes, nuestro equipo ya está en ello. Mientras tanto,
          puedes intentar recargar o volver al inicio.
        </p>
        <div className="mt-6 flex gap-4 justify-center">
          <button
            onClick={() => reset()}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2.5 rounded font-semibold text-sm"
          >
            Reintentar
          </button>
          <Link
            href="/"
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2.5 rounded font-semibold text-sm"
          >
            Ir al inicio
          </Link>
        </div>
      </body>
    </html>
  );
}
