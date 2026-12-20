"use client";
import { API_URL } from "@/lib/api";
import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

export default function RecuperarContraPage() {
  const [correo, setCorreo] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      await axios.post(`${API_URL}/api/usuarios/recuperar-contrasena`, {
        correo,
      });

      router.push("/login/correo_enviado"); // Redirige si todo sale bien
    } catch (err: any) {
      const mensaje = err.response?.data || "Error al enviar el correo.";
      setError(mensaje);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center bg-cover bg-center px-4"
      style={{ backgroundImage: "url(/waves2.png)" }}
    >
      <div className="mb-6 text-center">
        <img src="/logo.png" alt="Logo" className="w-28 mx-auto mb-4" />
        <h1 className="text-2xl md:text-3xl font-bold text-[#2E2E2E] leading-tight">
          Recuperar contraseña
        </h1>
        <p className="text-gray-700 mt-2 text-sm">
          Ingresa tu correo para enviarte el enlace de recuperación
        </p>
      </div>

      <div className="bg-white rounded-md shadow-md border-2 border-[#4FA2D4] p-10 w-full max-w-md">
        {error && <p className="text-red-600 text-sm text-center mb-4">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Correo electrónico"
            required
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]"
          />
          <button
            type="submit"
            className="w-full bg-[#4FA2D4] hover:bg-[#3b90c3] text-white font-bold py-2 px-4 rounded-md transition duration-200"
          >
            Enviar enlace
          </button>
        </form>
      </div>
    </div>
  );
}
