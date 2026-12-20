"use client";
import { API_URL } from "@/lib/api";
import { Suspense, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import axios from "axios";

function RestablecerContraForm() {
  const [nuevaContra, setNuevaContra] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [error, setError] = useState("");
  const [exito, setExito] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!token) {
      setError("El enlace de recuperación no es válido.");
      return;
    }

    if (nuevaContra !== confirmar) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    try {
      await axios.post(`${API_URL}/api/usuarios/restablecer-contrasena`, {
        token,
        nuevaContrasena: nuevaContra,
      });

      setExito(true);
      setTimeout(() => {
        router.push("/login");
      }, 3000);
    } catch (err: any) {
      const mensaje = err.response?.data || "Error al restablecer la contraseña.";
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
        <h1 className="text-2xl font-bold text-[#2E2E2E]">Restablece tu contraseña</h1>
        <p className="text-sm text-gray-700 mt-2">
          Ingresa y confirma tu nueva contraseña
        </p>
      </div>

      <div className="bg-white rounded-md shadow-md border-2 border-[#4FA2D4] p-10 w-full max-w-md">
        {error && <p className="text-red-600 text-sm mb-4 text-center">{error}</p>}
        {exito && (
          <p className="text-green-600 text-sm mb-4 text-center">
            ✅ Contraseña restablecida correctamente. Redirigiendo al login...
          </p>
        )}

        {!exito && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="password"
              placeholder="Nueva contraseña"
              required
              value={nuevaContra}
              onChange={(e) => setNuevaContra(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-4 py-2"
            />
            <input
              type="password"
              placeholder="Confirmar contraseña"
              required
              value={confirmar}
              onChange={(e) => setConfirmar(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-4 py-2"
            />
            <button
              type="submit"
              className="w-full bg-[#4FA2D4] hover:bg-[#3b90c3] text-white font-bold py-2 px-4 rounded-md transition duration-200"
            >
              Restablecer contraseña
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

// useSearchParams exige un límite de Suspense para poder prerenderizar la página.
export default function RestablecerContraPage() {
  return (
    <Suspense fallback={null}>
      <RestablecerContraForm />
    </Suspense>
  );
}
