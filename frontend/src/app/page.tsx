"use client";

import Link from "next/link";
import { useState } from "react";

export default function Home() {
  const [active, setActive] = useState("inicio");

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <aside className="bg-[#0F2C60] text-white w-[220px] h-screen fixed top-0 left-0 flex flex-col items-center py-5">
        <div>
          <div className="text-center mb-6">
            <img src="/logo.png" alt="Logo" className="w-16 mx-auto" />
            <h1 className="text-sm mt-1 font-semibold">ProjeXus</h1>
          </div>
          <nav>
            <ul>
              <li>
                <Link href="/"
                  onClick={() => setActive("inicio")}
                  className={`flex items-center px-4 py-2 rounded transition duration-200 hover:bg-[#4FA2D4] ${active === "inicio" ? "bg-[#4FA2D4]" : ""}`}
                >
                  <span className="mr-2">🏠</span> Inicio
                </Link>
              </li>
              <li>
                <Link href="/convocatorias"
                  onClick={() => setActive("convocatorias")}
                  className={`flex items-center px-4 py-2 rounded transition duration-200 hover:bg-[#4FA2D4] ${active === "convocatorias" ? "bg-[#4FA2D4]" : ""}`}
                >
                  <span className="mr-2">⚙️</span> Convocatorias
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <button
          onClick={() => (window.location.href = "/soporte.html")}
          className="fixed right-5 bottom-5 bg-[#0F2C60] hover:bg-[#1e3a8a] text-white px-4 py-2 rounded-full flex items-center gap-2 transition"
        >
          <span className="text-sm">🛟 Soporte</span>
          <span>⌃</span>
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 bg-[#f8f8f8] ml-[220px]">
        <div className="flex justify-end p-4">
          <button
            onClick={() => (window.location.href = "/login.php")}
            className="bg-[#4FA2D4] text-white px-4 py-2 rounded hover:bg-[#3b90c3] transition"
          >
            Iniciar Sesión
          </button>
        </div>

        <div className="p-8 max-w-4xl mx-auto bg-white p-10 rounded shadow-md mt-10">
          <h2 className="text-3xl font-bold mb-6">Bienvenido a ProjeXus</h2>

          <section className="mb-8">
            <h3 className="text-xl font-semibold mb-2">¿Quiénes somos?</h3>
            <p className="text-[#444] leading-relaxed text-sm">
              ProjeXus es una empresa dedicada a la administración de proyectos para concursos. <br /><br />
              Nuestra plataforma permite organizar, gestionar y monitorear competencias en diversas categorías,
              ofreciendo herramientas para inscripción, evaluación y resultados en tiempo real. <br /><br />
              ProjeXus facilita la participación de usuarios y la transparencia en los procesos, asegurando una experiencia
              eficiente tanto para organizadores como para concursantes.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold flex items-center mb-2">
              <span className="mr-2">⚙️</span> Convocatorias
            </h3>
            <p className="text-sm text-[#444]">
              Revisa la convocatoria actual haciendo clic en el icono
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
