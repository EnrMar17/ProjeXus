"use client";

import Link from "next/link";
import { useState } from "react";

export default function Home() {
  const [active, setActive] = useState("inicio");

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <aside className="bg-[#0D1D52] text-white w-48 flex flex-col justify-between py-4">
        <div>
          <div className="text-center mb-6">
            <img src="/logo.png" alt="Logo" className="w-16 mx-auto" />
            <h1 className="text-sm mt-1 font-semibold">ProjeXus</h1>
          </div>
          <nav>
            <ul>
              <li>
                <Link
                  href="/"
                  onClick={() => setActive("inicio")}
                  className={`flex items-center px-4 py-2 rounded transition duration-200 hover:bg-[#4FA2D4] ${
                    active === "inicio" ? "bg-[#4FA2D4]" : ""
                  }`}
                >
                  <span className="mr-2">🏠</span> Inicio
                </Link>
              </li>
              <li>
                <Link
                  href="/convocatorias"
                  onClick={() => setActive("convocatorias")}
                  className={`flex items-center px-4 py-2 rounded transition duration-200 hover:bg-[#4FA2D4] ${
                    active === "convocatorias" ? "bg-[#4FA2D4]" : ""
                  }`}
                >
                  <span className="mr-2">⚙️</span> Convocatorias
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <button
          onClick={() => (window.location.href = "/soporte.html")}
          className="bg-[#0D1D52] hover:bg-[#1e3a8a] text-white px-4 py-2 rounded-full mx-4 flex items-center justify-between"
        >
          <span className="text-sm">🛟 Soporte</span>
          <span className="ml-2">⌃</span>
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 bg-[#fdfbfb] pt-20 px-8">
        {/* Botón de login */}
        <div className="flex justify-end mb-6">
          <button
            onClick={() => (window.location.href = "/login.php")}
            className="bg-[#4FA2D4] text-white px-4 py-2 rounded hover:bg-[#3b90c3] transition"
          >
            Iniciar Sesión
          </button>
        </div>

        {/* Contenedor de bienvenida */}
        <div className="bg-white border border-[#4FA2D4] rounded-xl p-6 max-w-3xl mx-auto shadow-md">
          <h2 className="text-2xl font-bold text-[#4FA2D4] mb-4">
            Bienvenido a ProjeXus
          </h2>

          <section className="mb-6">
            <h3 className="text-lg font-semibold text-[#333] mb-2">
              ¿Quiénes somos?
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              ProjeXus es una empresa dedicada a la administración de proyectos
              para concursos. <br />
              <br />
              Nuestra plataforma permite organizar, gestionar y monitorear
              competencias en diversas categorías, ofreciendo herramientas para
              inscripción, evaluación y resultados en tiempo real. <br />
              <br />
              ProjeXus facilita la participación de usuarios y la transparencia
              en los procesos, asegurando una experiencia eficiente tanto para
              organizadores como para concursantes.
            </p>
          </section>

          <section>
            <h3 className="text-lg font-semibold flex items-center mb-2">
              <span className="mr-2">⚙️</span> Convocatorias
            </h3>
            <p className="text-sm text-gray-600">
              Revisa la convocatoria actual haciendo clic en el icono
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
