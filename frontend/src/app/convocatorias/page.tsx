"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  RiHomeSmileLine,
  RiSettings3Line,
  RiHeadphoneLine,
} from "react-icons/ri";

export default function ConvocatoriasPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("convocatorias");

  const handleNavigate = (tab: string, path: string) => {
    setActiveTab(tab);
    router.push(path);
  };

  return (
    <div className="flex h-screen font-sans">
      {/* Sidebar */}
      <aside className="w-60 bg-[#0A2E5C] text-white flex flex-col py-6 px-4">
        <div className="flex flex-col items-center mb-6">
          <img src="/logo.png" alt="Logo" className="w-16 mt-2 mb-1" />
          <h1 className="text-lg font-bold">ProjeXus</h1>
        </div>
        <nav className="flex flex-col space-y-2">
          <button
            onClick={() => handleNavigate("Inicio", "/")}
            className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Inicio" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
              }`}
          >
            <RiHomeSmileLine size={18} /> Inicio
          </button>

          <button
            onClick={() => handleNavigate("Convocatorias", "convocatorias")}
            className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "convocatorias" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
              }`}
          >
            <RiSettings3Line size={18} /> Convocatorias
          </button>
        </nav>
      </aside>

      {/* Contenido Principal */}
      <main className="flex-1 bg-[#fdfbfb] relative px-10 py-6">
        {/* Botón de inicio de sesión */}
        <div className="flex justify-end">
          <button
            onClick={() => (window.location.href = "/login")}
            className="bg-[#4FA2D4] text-white px-6 py-2 rounded hover:bg-[#3b90c3] transition font-bold"
          >
            Iniciar Sesión
          </button>
        </div>

        {/* Título */}
        <h1 className="text-3xl font-bold mb-10 mt-6">Convocatoria</h1>

        <div className="grid grid-cols-2 gap-10">
          {/* Columna izquierda */}
          <div>
            <h3 className="font-semibold mb-1">Resumen de la convocatoria</h3>
            <p className="text-sm text-gray-500 mb-8 leading-relaxed">
              Lorem Ipsum is simply dummy text of the printing and typesetting
              industry. Lorem Ipsum has been the industry's standard dummy text
              ever since the 1500s, when an unknown printer took a galley of
              type and scrambled it to make a type specimen book. It has
              survived not only five centuries,
            </p>

            <h3 className="font-semibold mb-1">Palabras Clave</h3>
            <p className="text-sm text-gray-500 mb-8">
              Ejemplo, Palabras, Clave
            </p>

            <h3 className="font-semibold mb-1">Estado de la Convocatoria</h3>
            <div className="flex items-center gap-2 text-sm">
              <span className="font-semibold">Activo</span>
              <span className="w-2 h-2 rounded-full bg-green-500 inline-block"></span>
            </div>
          </div>

          {/* Columna derecha */}
          <div>
            <div className="mb-6">
              <h3 className="font-semibold mb-1">Categorias</h3>
              <p className="text-sm text-gray-500">Ej. Categorias</p>
            </div>
            <div className="mb-6">
              <h3 className="font-semibold mb-1">Institucion</h3>
              <p className="text-sm text-gray-500">Ej. Institucion</p>
            </div>
            <div className="mb-6">
              <h3 className="font-semibold mb-1">Fecha de inicio</h3>
              <p className="text-sm text-gray-500">Fecha ejemplo</p>
            </div>
            <div className="mb-6">
              <h3 className="font-semibold mb-1">Fecha de cierre</h3>
              <p className="text-sm text-gray-500">Fecha ejemplo</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
