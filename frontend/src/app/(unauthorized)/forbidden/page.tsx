"use client";
import Link from "next/link";
import { ShieldOff } from "lucide-react";

export default function ForbiddenPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-[#e3f2fd] via-white to-[#eaf3fb] px-6 text-center font-sans">
      <img src="/logo.png" alt="Logo ProjeXus" className="h-12 mb-6" />
      <div className="bg-[#175A8B]/10 p-6 rounded-full mb-6 animate-bounce-slow">
        <ShieldOff className="w-16 h-16 text-[#175A8B]" />
      </div>
      <h1 className="text-4xl font-bold text-[#175A8B]">403</h1>
      <p className="text-lg text-gray-700 mt-2 font-medium">
        No tienes permiso para acceder a esta sección de ProjeXus.
      </p>
      <p className="text-sm text-gray-500 mt-1">
        Puede que estés intentando ingresar a un módulo restringido o que tu
        sesión haya expirado.
      </p>
      <Link
        href="/"
        className="mt-6 inline-block bg-[#4FA2D4] text-white px-6 py-2.5 rounded-full font-semibold text-sm hover:bg-[#3a88b4] transition"
      >
        Volver al inicio
      </Link>
    </div>
  );
}
