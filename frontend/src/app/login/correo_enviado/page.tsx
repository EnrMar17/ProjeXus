"use client";
import { useRouter } from "next/navigation";

export default function CorreoEnviadoPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-white font-sans text-center">
      <img src="/logo.png" alt="Logo" className="w-32 mb-4" />
      <h1 className="text-xl font-bold text-gray-800">¡Revisa tu correo!</h1>
      <p className="text-sm text-gray-600 max-w-md mt-2">
        Hemos enviado un enlace a tu correo para que puedas restablecer tu contraseña.
        Si no lo ves, revisa la carpeta de spam.
      </p>

      <div className="mt-8">
        <button
          onClick={() => router.push("/login")}
          className="bg-[#4FA2D4] hover:bg-[#3b90c3] text-white font-semibold px-6 py-2 rounded transition"
        >
          Volver al login
        </button>
      </div>
    </div>
  );
}
