"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Home, Users, FileText, ClipboardList, Bell } from "lucide-react";

export default function UsuarioDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("Inicio");

  const handleNavigate = (tab: string, path: string) => {
    setActiveTab(tab);
    router.push(path);
  };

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
            onClick={() => handleNavigate("Inicio", "/dashboards")}
            className={`flex items-center gap-2 px-4 py-2 rounded ${
              activeTab === "Inicio" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
            }`}
          >
            <Home size={20} /> Inicio
          </button>

          <button
            onClick={() => handleNavigate("Equipo", "/dahsboards/equipo")}
            className={`flex items-center gap-2 px-4 py-2 rounded ${
              activeTab === "Equipo" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
            }`}
          >
            <Users size={20} /> Equipo
          </button>

          <button
            onClick={() => handleNavigate("Proyecto", "/dahsboards/proyecto")}
            className={`flex items-center gap-2 px-4 py-2 rounded ${
              activeTab === "Proyecto" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
            }`}
          >
            <FileText size={20} /> Proyecto
          </button>

          <button
            onClick={() => handleNavigate("Evaluaciones", "/dahsboards/evaluaciones")}
            className={`flex items-center gap-2 px-4 py-2 rounded ${
              activeTab === "Evaluaciones" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
            }`}
          >
            <ClipboardList size={20} /> Evaluaciones
          </button>
        </nav>
      </aside>

      {/* Contenido Principal */}
      <div className="flex-1 p-8">
        <div className="flex justify-end mb-4">
          <Bell size={24} className="text-[#4FA2D4] mr-4 cursor-pointer" />
          <button className="bg-[#4FA2D4] text-white px-4 py-2 rounded hover:bg-[#3b90c3]">
            Cerrar Sesión
          </button>
        </div>

        <div className="flex flex-col items-start justify-start w-full mt-16 ml-40">
          <h1 className="text-4xl font-bold text-[#2E2E2E] mb-12">
            Bienvenido a ProjeXus
          </h1>

          <div className="flex flex-col gap-6">
            <button
              onClick={() => router.push("/dahsboards/proyecto")}
              className="flex items-center gap-4 px-6 py-4 bg-[#f0faff] shadow-md rounded-lg hover:bg-[#e4f4ff] transition text-left w-[340px]"
            >
              <FileText size={30} className="text-[#4FA2D4]" />
              <div>
                <h2 className="text-lg font-semibold text-[#2E2E2E]">Proyecto</h2>
                <p className="text-sm text-gray-600">Revisa los detalles de tu proyecto</p>
              </div>
            </button>

            <button
              onClick={() => router.push("/dahsboards/equipo")}
              className="flex items-center gap-4 px-6 py-4 bg-white shadow-md rounded-lg hover:bg-[#f5faff] transition text-left w-[340px]"
            >
              <Users size={30} className="text-[#4FA2D4]" />
              <div>
                <h2 className="text-lg font-semibold text-[#2E2E2E]">Equipo</h2>
                <p className="text-sm text-gray-600">Revisa los detalles de tu equipo</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

