"use client";

import Link from "next/link";
import { useState } from "react";
import {
  RiHomeSmileLine,
  RiSettings3Line,
  RiHeadphoneLine,
} from "react-icons/ri";

export default function ConvocatoriasPage() {
  const [active, setActive] = useState("convocatorias");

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

      {/* Contenido Principal */}
      <main className="flex-1 bg-[#fdfbfb] relative px-10 py-6">
        {/* Botón de inicio de sesión */}
        <div className="flex justify-end">
          <button
            onClick={() => (window.location.href = "/login.php")}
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

        {/* Botón Soporte flotante */}
        <button
          onClick={() => (window.location.href = "/soporte")}
          className="fixed bottom-6 right-6 bg-[#0F2C60] hover:bg-[#3b90c3] text-white px-6 py-3 rounded-full flex items-center gap-2 shadow-md transition"
        >
          <RiHeadphoneLine className="text-lg" />
          <span className="text-sm font-medium">Soporte</span>
          <span className="text-sm">⌃</span>
        </button>
      </main>
    </div>
  );
}
