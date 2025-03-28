"use client";
import { useRouter } from "next/navigation";

export default function CrearEquipoPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-[#fdfbfb] font-sans text-center">
      <img src="/logo.png" alt="Logo" className="w-20 mb-4" />
      <h1 className="text-2xl font-bold text-[#2E2E2E]">ProjeXus</h1>
      <h2 className="text-xl font-semibold text-[#2E2E2E] mb-8">Crea tu equipo</h2>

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
          onClick={() => alert("Equipo creado")}
          className="w-full bg-[#4FA2D4] hover:bg-[#3b90c3] text-white font-semibold py-2 rounded transition"
        >
          Crear equipo
        </button>
      </div>

      {/* Línea de progreso */}
      <div className="mt-12 flex justify-center items-center gap-8 text-sm text-gray-600">
        <div className="flex flex-col items-center">
          <div className="w-4 h-4 bg-[#4FA2D4] rounded-full mb-1"></div>
          <p className="text-xs text-center leading-4">Datos Principales<br />Nombre y correo</p>
        </div>
        <div className="w-8 h-1 bg-gray-300 rounded"></div>
        <div className="flex flex-col items-center">
          <div className="w-4 h-4 bg-[#4FA2D4] rounded-full mb-1"></div>
          <p className="text-xs text-center leading-4">Escoge una contraseña<br />segura</p>
        </div>
        <div className="w-8 h-1 bg-gray-300 rounded"></div>
        <div className="flex flex-col items-center">
          <div className="w-4 h-4 bg-[#4FA2D4] rounded-full mb-1"></div>
          <p className="text-xs text-center leading-4">Únete o crea tu equipo<br />Comienza a colaborar</p>
        </div>
      </div>
    </div>
  );
}
