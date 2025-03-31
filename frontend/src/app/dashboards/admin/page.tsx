"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Users,
  FileText,
  BarChart2,
  Settings,
  Bell,
  Users2,
  UserCircle,
} from "lucide-react";

export default function AdminDashboard() {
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
          <img src="/logo.png" alt="Logo" className="w-16 mt-2 mb-1" />
          <h1 className="text-lg font-bold">ProjeXus</h1>
        </div>

        <nav className="flex flex-col space-y-2">
          <button
            onClick={() => handleNavigate("Inicio", "/dashboards/admin")}
            className={`flex items-center gap-2 px-4 py-2 rounded ${
              activeTab === "Inicio"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <Users size={18} /> Inicio
          </button>

          <button
            onClick={() => handleNavigate("Jueces", "/dashboards/admin/jueces")}
            className={`flex items-center gap-2 px-4 py-2 rounded ${
              activeTab === "Jueces"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <Users2 size={18} /> Jueces
          </button>

          <button
            onClick={() =>
              handleNavigate("Proyectos", "/dashboards/admin/proyectos")
            }
            className={`flex items-center gap-2 px-4 py-2 rounded ${
              activeTab === "Proyectos"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <FileText size={18} /> Proyectos
          </button>

          <button
            onClick={() => handleNavigate("Equipos", "/dashboards/admin/equipos")}
            className={`flex items-center gap-2 px-4 py-2 rounded ${
              activeTab === "Equipos"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <Users2 size={18} /> Equipos
          </button>

          <button
            onClick={() =>
              handleNavigate("Convocatorias", "/dashboards/admin/convocatorias")
            }
            className={`flex items-center gap-2 px-4 py-2 rounded ${
              activeTab === "Convocatorias"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <Settings size={18} /> Convocatorias
          </button>

          <button
            onClick={() =>
              handleNavigate("Estadisticas", "/dashboards/admin/estadisticas")
            }
            className={`flex items-center gap-2 px-4 py-2 rounded ${
              activeTab === "Estadisticas"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <BarChart2 size={18} /> Estadísticas
          </button>

          <button
            onClick={() => handleNavigate("Usuarios", "/dashboards/admin/usuarios")}
            className={`flex items-center gap-2 px-4 py-2 rounded ${
              activeTab === "Usuarios"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <UserCircle size={18} /> Usuarios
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

        <div className="flex flex-col justify-start w-full mt-16 ml-16">
          <h1 className="text-4xl font-bold text-[#2E2E2E] mb-12">
            Bienvenido a ProjeXus
          </h1>

          <div className="flex flex-col gap-6">
            <button
              onClick={() => router.push("/dashboards/admin/usuarios")}
              className="flex items-center gap-4 px-6 py-4 bg-white shadow-md rounded-lg hover:bg-[#f0faff] transition text-left w-[420px]"
            >
              <Users size={28} className="text-[#4FA2D4]" />
              <div>
                <h2 className="text-lg font-semibold text-[#2E2E2E]">
                  Administrar
                </h2>
                <p className="text-sm text-gray-600">
                  Administra los Proyectos, Jueces y Equipos registrados
                </p>
              </div>
            </button>

            <button
              onClick={() => router.push("/dashboards/admin/proyectos")}
              className="flex items-center gap-4 px-6 py-4 bg-white shadow-md rounded-lg hover:bg-[#f0faff] transition text-left w-[420px]"
            >
              <FileText size={28} className="text-[#4FA2D4]" />
              <div>
                <h2 className="text-lg font-semibold text-[#2E2E2E]">
                  Proyectos
                </h2>
                <p className="text-sm text-gray-600">
                  Revisa los proyectos registrados hasta el momento
                </p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
