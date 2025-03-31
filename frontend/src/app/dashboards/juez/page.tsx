"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Home, ClipboardList, FileText, Bell } from "lucide-react";

export default function JuezDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("Inicio");

  return (
    <div className="min-h-screen flex font-sans">
      {/* Sidebar */}
      <aside className="w-60 bg-[#0A2E5C] text-white flex flex-col py-6 px-4">
        <div className="flex flex-col items-center mb-6">
          <img src="/logo.png" alt="Logo" className="w-14 mt-4 mb-2" />
          <h1 className="text-lg font-bold">ProjeXus</h1>
        </div>

        <nav className="flex flex-col space-y-2">
          <button
            onClick={() => setActiveTab("Inicio")}
            className={`flex items-center gap-2 px-4 py-2 rounded ${
              activeTab === "Inicio" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
            }`}
          >
            <Home size={18} /> Inicio
          </button>

          <button
            onClick={() => router.push("/dashboards/juez/proyectos")}
            className="flex items-center gap-2 px-4 py-2 rounded hover:bg-[#1C3F6A]"
          >
            <FileText size={18} /> Proyectos
          </button>

          <button
            onClick={() => router.push("/dashboards/juez/evaluaciones")}
            className="flex items-center gap-2 px-4 py-2 rounded hover:bg-[#1C3F6A]"
          >
            <ClipboardList size={18} /> Evaluaciones
          </button>
        </nav>
      </aside>

      {/* Contenido principal */}
      <div className="flex-1 p-8">
        <div className="flex justify-end mb-4">
          <Bell size={24} className="text-[#4FA2D4] mr-4 cursor-pointer" />
          <button className="bg-[#4FA2D4] text-white px-4 py-2 rounded hover:bg-[#3b90c3]">
            Cerrar Sesión
          </button>
        </div>

        <div className="flex flex-col justify-start mt-12 ml-40">
          <h1 className="text-4xl font-bold text-[#2E2E2E] mb-12">
            Bienvenido a ProjeXus
          </h1>

          <div className="flex flex-col items-start gap-6">
            <button
              onClick={() => router.push("/dashboards/juez/evaluaciones")}
              className="flex items-center gap-4 px-6 py-4 bg-white shadow-md rounded-lg hover:bg-[#f0faff] transition text-left w-[380px]"
            >
              <ClipboardList size={28} className="text-[#4FA2D4]" />
              <div>
                <h2 className="text-lg font-semibold text-[#2E2E2E]">Evaluaciones</h2>
                <p className="text-sm text-gray-600">Revisa los proyectos por evaluar y los evaluados</p>
              </div>
            </button>

            <button
              onClick={() => router.push("/dashboards/juez/proyectos")}
              className="flex items-center gap-4 px-6 py-4 bg-white shadow-md rounded-lg hover:bg-[#f0faff] transition text-left w-[380px]"
            >
              <FileText size={28} className="text-[#4FA2D4]" />
              <div>
                <h2 className="text-lg font-semibold text-[#2E2E2E]">Proyectos</h2>
                <p className="text-sm text-gray-600">Revisa los proyectos asignados</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
