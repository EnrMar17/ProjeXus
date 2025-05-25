"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useUser } from "@/context/UserContext";
import { signOut } from "next-auth/react";
import { useEffect } from "react";

export default function RegistroPage() {
  const router = useRouter();
  const { setNombres, setApellidoPaterno, setApellidoMaterno, setCorreo } =
    useUser();

  const [nombresInput, setNombresInput] = useState("");
  const [apellidoPaternoInput, setApellidoPaternoInput] = useState("");
  const [apellidoMaternoInput, setApellidoMaternoInput] = useState("");
  const [correoInput, setCorreoInput] = useState("");
  const [mensajeError, setMensajeError] = useState("");
  const [mostrarModal, setMostrarModal] = useState(false);

  // al iniciar registro manual, cerrar sesión de Google
  useEffect(() => {
    signOut({ redirect: false });
    setNombres("");
    setApellidoPaterno("");
    setApellidoMaterno("");
    setCorreo("");
  }, []);

  const handleRegistro = async (rol: "participante" | "juez") => {
    if (!correoInput) {
      alert("Por favor ingresa tu correo institucional.");
      return;
    }

    try {
      const res = await fetch(
        `http://localhost:8080/api/usuarios/existe?correo=${correoInput}`
      );
      const yaExiste = await res.json();

      if (yaExiste) {
        setMensajeError(
          "Este correo ya está registrado. Por favor inicia sesión o usa otro correo."
        );
        setMostrarModal(true);
        return;
      }

      // 🧹 Limpiar posibles datos viejos
      sessionStorage.removeItem("registroUsuario");
      sessionStorage.removeItem("registroManual");

      // Resetear valores anteriores en el contexto también
      setNombres("");
      setApellidoPaterno("");
      setApellidoMaterno("");
      setCorreo("");

      // Guardar en contexto
      setNombres(nombresInput);
      setApellidoPaterno(apellidoPaternoInput);
      setApellidoMaterno(apellidoMaternoInput);
      setCorreo(correoInput);

      router.push(`/registro/${rol}`);
    } catch (error) {
      console.error("Error al verificar el correo", error);
      setMensajeError("No se pudo verificar el correo. Intenta más tarde.");
      setMostrarModal(true);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white px-4">
      <div className="text-center mb-6">
        <img src="/logo.png" alt="Logo" className="w-32 mx-auto mb-2" />
        <h1 className="text-2xl font-bold text-gray-800">Bienvenido</h1>
        <p className="text-gray-600 font-medium">Crea tu cuenta</p>
      </div>

      <div className="bg-white rounded-md shadow-md border border-gray-200 p-8 w-full max-w-md">
        <p className="text-center text-sm text-gray-600 mb-6">
          Es un placer darte la bienvenida
        </p>

        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <input
            type="text"
            placeholder="Apellido Paterno"
            value={apellidoPaternoInput}
            onChange={(e) => setApellidoPaternoInput(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]"
            required
          />
          <input
            type="text"
            placeholder="Apellido Materno"
            value={apellidoMaternoInput}
            onChange={(e) => setApellidoMaternoInput(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]"
            required
          />
          <input
            type="text"
            placeholder="Nombres"
            value={nombresInput}
            onChange={(e) => setNombresInput(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]"
            required
          />
          <input
            type="email"
            placeholder="Correo Institucional"
            value={correoInput}
            onChange={(e) => setCorreoInput(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]"
            required
          />

          <div className="text-center text-gray-700 font-medium pt-2">Soy</div>

          <div className="flex flex-col gap-3 mt-2">
            <button
              type="button"
              onClick={() => handleRegistro("participante")}
              className="bg-[#4FA2D4] hover:bg-[#3b90c3] text-white font-semibold py-2 rounded transition cursor-pointer"
            >
              Participante
            </button>
            <button
              type="button"
              onClick={() => handleRegistro("juez")}
              className="bg-[#4FA2D4] hover:bg-[#3b90c3] text-white font-semibold py-2 rounded transition cursor-pointer"
            >
              Juez
            </button>
          </div>
        </form>

        <p className="text-sm text-center mt-6 text-gray-600">
          ¿Ya tienes una cuenta?{" "}
          <Link href="/login" className="text-[#4FA2D4] hover:underline">
            Inicia Sesión
          </Link>
        </p>
      </div>
      {mostrarModal && (
        <div className="fixed inset-0 bg-white/30 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 text-center border border-gray-200 transition-all duration-300 transform scale-95 opacity-0 animate-fade-in">
            <div className="flex flex-col items-center mb-4">
              <svg
                className="w-10 h-10 text-[#4FA2D4]"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"
                />
              </svg>
              <h2 className="text-base font-semibold text-gray-800 mt-3">
                Éste correo ya está en uso
              </h2>
            </div>

            <p className="text-sm text-gray-600">
              Ya existe una cuenta registrada con este correo.
              <br /> Por favor inicia sesión o usa otro.
            </p>

            <button
              onClick={() => setMostrarModal(false)}
              className="mt-6 px-5 py-2 rounded-md bg-[#4FA2D4] text-white font-medium hover:bg-[#3b90c3] transition cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
