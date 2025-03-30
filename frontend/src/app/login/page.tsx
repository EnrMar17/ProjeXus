"use client";
import Link from "next/link";
import { signIn } from "next-auth/react";

export default function LoginPage() {
  const handleGoogleLogin = async () => {
    await signIn("google", {
      callbackUrl: "/registro/participante/completar",
    });
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center bg-cover bg-center px-4"
      style={{
        backgroundImage: "url(/waves2.png)",
      }}
    >
      <div className="mb-6 text-center">
        <img src="/logo.png" alt="Logo" className="w-28 mx-auto mb-4" />
        <h1 className="text-2xl md:text-3xl font-bold text-[#2E2E2E] leading-tight">
          Bienvenido a ProjeXus
          <br />
          <span className="text-gray-700 font-semibold">
            Ingresa a tu cuenta
          </span>
        </h1>
      </div>

      <div className="bg-white rounded-md shadow-md border-2 border-[#4FA2D4] p-10 w-full max-w-md">
        <p className="text-center text-gray-600 mb-6 font-medium">
          Es un placer tenerte aquí
        </p>

        <form className="space-y-4">
          <input
            type="email"
            placeholder="Correo electrónico"
            className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]"
            required
          />
          <input
            type="password"
            placeholder="Contraseña"
            className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]"
            required
          />
          <button
            type="submit"
            className="w-full bg-[#4FA2D4] hover:bg-[#3b90c3] text-white font-bold py-2 px-4 rounded-md transition duration-200"
          >
            Iniciar Sesión
          </button>
        </form>

        {/* Google Login Button */}
        <div className="mt-3">
          <button
            onClick={() =>
              signIn("google", { callbackUrl: "/registro/participante" })
            }
            className="w-full bg-white border border-gray-300 hover:border-gray-400 text-[#2E2E2E] font-semibold py-2 px-4 rounded-md flex items-center justify-center gap-2 transition duration-200 mt-1"
          >
            <img src="/google-icon.png" alt="Google" className="w-5 h-5" />
            Iniciar sesión con Google
          </button>
        </div>

        <p className="mt-6 text-sm text-center text-gray-600">
          ¿No tienes cuenta?{" "}
          <Link
            href="/registro"
            className="text-[#4FA2D4] font-medium hover:underline"
          >
            Regístrate
          </Link>
        </p>
      </div>
    </div>
  );
}
