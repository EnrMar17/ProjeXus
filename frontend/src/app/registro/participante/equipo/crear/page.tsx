"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CrearEquipoPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleCrearEquipo = () => {
    setLoading(true);
    // Simulamos espera para mostrar el spinner antes de redirigir
    setTimeout(() => {
      router.push("/registro/verificacioncorreo");
    }, 2000);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-[#fdfbfb] font-sans text-center">
      <img src="/logo.png" alt="Logo" className="w-32 mb-4" />
      <h1 className="text-2xl font-bold text-[#2E2E2E]">ProjeXus</h1>
      <h2 className="text-xl font-semibold text-[#2E2E2E] mb-8">Crea tu equipo</h2>

      {/* Formulario */}
      <div className="bg-white border shadow-md rounded-xl p-8 w-full max-w-md space-y-4">
        <input
          type="text"
          placeholder="Nombre del equipo"
          className="w-full border border-gray-300 rounded px-4 py-2"
        />
        <select className="w-full border border-gray-300 rounded px-4 py-2">
          <option>Número de Integrantes</option>
          <option>2</option>
          <option>3</option>
          <option>4</option>
        </select>
        <select className="w-full border border-gray-300 rounded px-4 py-2">
          <option>Institución de adscripción</option>
          <option>IT Morelia</option>
          <option>UPN</option>
          <option>UAM</option>
        </select>
        <select className="w-full border border-gray-300 rounded px-4 py-2">
          <option>Área de participación</option>
          <option>Tecnología</option>
          <option>Ciencias</option>
          <option>Innovación</option>
        </select>

        <button
          onClick={handleCrearEquipo}
          disabled={loading}
          className={`w-full text-white font-semibold py-2 rounded transition ${
            loading
              ? "bg-[#3b90c3] cursor-not-allowed"
              : "bg-[#4FA2D4] hover:bg-[#3b90c3]"
          }`}
        >
          {loading ? (
            <div className="flex items-center justify-center gap-2">
              <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></span>
              Cargando...
            </div>
          ) : (
            "Crear equipo"
          )}
        </button>
      </div>

      {/* Barra de Progreso */}
      <div className="mt-12 w-full max-w-4xl px-6">
        <div className="flex items-center justify-between relative">
          <div className="absolute top-[14px] left-0 right-0 h-0.5 bg-gray-200 z-0" />

          {/* Paso 1 */}
          <div className="z-10 flex flex-col items-center w-1/3">
            <div className="bg-[#4FA2D4] text-white rounded-full w-7 h-7 flex items-center justify-center text-sm font-bold shadow-md">
              ✓
            </div>
            <p className="text-sm font-semibold mt-2">Datos Principales</p>
            <p className="text-xs text-gray-600">Nombre y correo electrónico</p>
          </div>

          {/* Paso 2 */}
          <div className="z-10 flex flex-col items-center w-1/3">
            <div className="w-7 h-7 bg-[#4FA2D4] rounded-full flex items-center justify-center text-white text-sm font-bold">
              ✓
            </div>
            <p className="text-sm font-semibold mt-2">Escoge una contraseña</p>
            <p className="text-xs text-gray-600">Escoge una contraseña segura</p>
          </div>

          {/* Paso 3 */}
          <div className="z-10 flex flex-col items-center w-1/3">
            <div className="relative w-7 h-7 flex items-center justify-center">
              <div className="absolute w-7 h-7 bg-[#b3e5fc] rounded-full" />
              <div className="w-3.5 h-3.5 bg-[#4FA2D4] rounded-full z-10 border-2 border-white" />
            </div>
            <p className="text-sm font-semibold mt-2 text-[#2E2E2E]">
              Únete o crea tu equipo
            </p>
            <p className="text-xs text-gray-600">Comienza a colaborar</p>
          </div>
        </div>
      </div>
    </div>
  );
}

