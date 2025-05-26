"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  RiHomeSmileLine,
  RiSettings3Line,
  RiHeadphoneLine,
} from "react-icons/ri";

export default function Home() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("Inicio");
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

      {/* Main Content */}
      <main className="flex-1 bg-[#fdfbfb] relative px-10 py-6">
        {/* Botón Iniciar Sesión */}
        <div className="flex justify-end">
          <button
            onClick={() => (window.location.href = "/login")}
            className="bg-[#4FA2D4] text-white px-6 py-2 rounded hover:bg-[#3b90c3] transition font-bold cursor-pointer"
          >
            Iniciar Sesión
          </button>
        </div>

        {/* Contenido Principal */}
        <div className="flex justify-center items-start mt-10">
          <div className="w-full max-w-3xl bg-white rounded-xl border border-[#4FA2D4] shadow p-10 mx-4">
            <h2 className="text-2xl font-bold text-[#4FA2D4] mb-4">
              Bienvenido a ProjeXus
            </h2>

            <section className="mb-6">
              <h3 className="text-lg font-bold mb-2 text-gray-800">
                ¿Quiénes somos?
              </h3>
              <p className="text-gray-700 text-sm leading-relaxed">
                ProjeXus es una empresa dedicada a la administración de proyectos para concursos. <br /><br />
                Nuestra plataforma permite organizar, gestionar y monitorear competencias en diversas categorías,
                ofreciendo herramientas para inscripción, evaluación y resultados en tiempo real. <br /><br />
                ProjeXus facilita la participación de usuarios y la transparencia en los procesos, asegurando una experiencia
                eficiente tanto para organizadores como para concursantes.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold flex items-center mb-2 text-gray-800">
                <RiSettings3Line className="mr-2 text-[#4FA2D4] bg-white border border-[#4FA2D4] rounded-full p-1 text-lg" />
                Convocatorias
              </h3>
              <p className="text-sm text-gray-700">
                Revisa la convocatoria actual haciendo clic en el icono
              </p>
            </section>
          </div>
        </div>

        {/* Botón Soporte flotante */}
        <button
          onClick={() => (window.location.href = "/soporte")}
          className="fixed bottom-6 right-6 bg-[#0F2C60] hover:bg-[#3b90c3] text-white px-6 py-3 rounded-full flex items-center gap-2 shadow-md transition cursor-pointer"
        >
          <RiHeadphoneLine className="text-lg" />
          <span className="text-sm font-medium">Soporte</span>
          <span className="text-sm">⌃</span>
        </button>
      </main>
    </div>
  );
}
