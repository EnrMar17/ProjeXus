"use client";

import Link from "next/link";
import { useState } from "react";
import {
  RiHomeSmileLine,
  RiSettings3Line,
  RiHeadphoneLine,
} from "react-icons/ri";

export default function Home() {
  const [active, setActive] = useState("inicio");

  return (
    <div className="flex h-screen font-sans">
      {/* Sidebar */}
      <aside className="bg-[#0D1D52] text-white w-56 flex flex-col py-4">
        <div>
          <div className="text-center mb-6">
            <img src="/logo.png" alt="Logo" className="w-20 mx-auto" />
            <h1 className="text-base mt-2 font-semibold">ProjeXus</h1>
          </div>
          <nav>
            <ul>
              <li>
                <Link
                  href="/"
                  onClick={() => setActive("inicio")}
                  className={`flex items-center px-5 py-3 rounded-lg transition duration-200 hover:bg-[#4FA2D4] ${
                    active === "inicio" ? "bg-[#4FA2D4]" : ""
                  }`}
                >
                  <RiHomeSmileLine className="mr-2" /> Inicio
                </Link>
              </li>
              <li>
                <Link
                  href="/convocatorias"
                  onClick={() => setActive("convocatorias")}
                  className={`flex items-center px-5 py-3 rounded-lg transition duration-200 hover:bg-[#4FA2D4] ${
                    active === "convocatorias" ? "bg-[#4FA2D4]" : ""
                  }`}
                >
                  <RiSettings3Line className="mr-2" /> Convocatorias
                </Link>
              </li>
            </ul>
          </nav>
        </div>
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
          onClick={() => (window.location.href = "/soporte.html")}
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
