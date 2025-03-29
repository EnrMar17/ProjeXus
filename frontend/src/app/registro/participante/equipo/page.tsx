"use client";
import { useRouter } from "next/navigation";

export default function SeleccionEquipoPage() {
    const router = useRouter();

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#fdfbfb] px-4 font-sans text-center">
            <img src="/logo.png" alt="Logo" className="w-32 mb-4" />
            <h1 className="text-2xl font-bold text-gray-800">ProjeXus</h1>
            <h2 className="text-xl font-semibold text-gray-700 mt-1 mb-6">
                Crea un equipo o ingresa a uno existente
            </h2>

            <div className="bg-white border shadow-md rounded-xl p-8 w-full max-w-md space-y-4">
                <button
                    onClick={() => router.push("/registro/participante/equipo/unirse")}
                    className="w-full bg-[#4FA2D4] hover:bg-[#3b90c3] text-white font-semibold py-2 rounded transition"
                >
                    Unirme a un equipo
                </button>
                <button
                    onClick={() => router.push("/registro/participante/equipo/crear")}
                    className="w-full bg-[#4FA2D4] hover:bg-[#3b90c3] text-white font-semibold py-2 rounded transition"
                >
                    Crear un equipo
                </button>

            </div>

            {/* Barra de Progreso */}
      <div className="mt-12 w-full max-w-4xl px-6">
        <div className="flex items-center justify-between relative">
          {/* Línea gris de fondo */}
          <div className="absolute top-[14px] left-0 right-0 h-0.5 bg-gray-200 z-0" />

          {/* Paso 1 - completado */}
          <div className="z-10 flex flex-col items-center w-1/3">
            <div className="bg-[#4FA2D4] text-white rounded-full w-7 h-7 flex items-center justify-center text-sm font-bold shadow-md">
              ✓
            </div>
            <p className="text-sm font-semibold mt-2">Datos Principales</p>
            <p className="text-xs text-gray-600">Nombre y correo electrónico</p>
          </div>

          {/* Paso 2 - completado */}
          <div className="z-10 flex flex-col items-center w-1/3">
            <div className="w-7 h-7 bg-[#4FA2D4] rounded-full flex items-center justify-center text-white text-sm font-bold">
              ✓
            </div>
            <p className="text-sm font-semibold mt-2 text-[#2E2E2E]"></p>
            <p className="text-sm font-semibold mt-2">Escoge una contraseña</p>
            <p className="text-xs text-gray-600">Escoge una contraseña segura</p>
          </div>

          {/* Paso 3 - actual */}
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
