"use client";

import Link from "next/link";
import { Ghost } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-[#e3f2fd] via-white to-[#eaf3fb] px-6 text-center font-sans">
      {/* Logo institucional */}
      <img
        src="/logo.png"
        alt="Logo ProjeXus"
        className="h-12 mb-6 drop-shadow"
      />

      {/* Ícono central */}
      <div className="bg-[#175A8B]/10 p-6 rounded-full mb-6 animate-bounce-slow">
        <Ghost className="w-16 h-16 text-[#175A8B]" />
      </div>

      <h1 className="text-5xl font-extrabold text-[#175A8B] tracking-tight">
        404
      </h1>
      <p className="text-lg text-gray-600 mt-2 font-medium">
        Uy… no encontramos esta página en ProjeXus.
      </p>
      <p className="text-sm text-gray-500 mt-1">
        Puede que esté oculta en otra dimensión académica, o que ya no exista.
      </p>

      {/* Botón */}
      <Link
        href="/"
        className="mt-6 inline-block bg-[#4FA2D4] text-white px-6 py-2.5 rounded-full font-semibold text-sm hover:bg-[#3a88b4] transition duration-200"
      >
        Volver al inicio
      </Link>

      {/* Frase footer */}
      <p className="text-xs text-gray-400 mt-8 italic">
        Plataforma desarrollada con orgullo por el equipo ProjeXus
      </p>
    </div>
  );
}
