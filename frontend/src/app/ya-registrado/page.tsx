"use client";

import { signOut } from "next-auth/react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function YaRegistrado() {
  const router = useRouter();

  useEffect(() => {
    // Redirigir automáticamente al dashboard
    router.replace("/dashboards/participante");
  }, [router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white px-4 text-center">
      <img src="/logo.png" alt="Logo" className="w-32 mb-4" />
      <h1 className="text-2xl font-bold text-gray-800">
        ¡Bienvenido de nuevo!
      </h1>
      <p className="text-gray-600 mt-2 mb-6">
        Ya has iniciado sesión correctamente y tus datos están completos.
      </p>
      <button
        onClick={() => signOut({ callbackUrl: "/" })}
        className="bg-red-500 text-white px-6 py-2 rounded hover:bg-red-600 transition"
      >
        Cerrar Sesión
      </button>
    </div>
  );
}
