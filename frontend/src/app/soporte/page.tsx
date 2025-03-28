"use client";

import Link from "next/link";
import { useState } from "react";
import {
  RiHomeSmileLine,
  RiSettings3Line,
} from "react-icons/ri";

export default function SoportePage() {
  const [active, setActive] = useState("soporte");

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
      <main className="flex-1 bg-[#fdfbfb] px-10 py-6">
        {/* Botón de inicio de sesión */}
        <div className="flex justify-end mb-10">
          <button
            onClick={() => (window.location.href = "/login.php")}
            className="bg-[#4FA2D4] text-white px-6 py-2 rounded hover:bg-[#3b90c3] transition font-bold"
          >
            Iniciar Sesión
          </button>
        </div>

        {/* Contenido de soporte */}
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">
            Contacto y Soporte Técnico
          </h1>
          <p className="text-gray-700 text-lg mb-2">
            Si necesitas ayuda con ProjeXus, estamos aquí para asistirte.
          </p>
          <p className="text-gray-700 text-md mb-6">
            Puedes comunicarte con nuestro equipo de soporte a través de los siguientes correos:
          </p>

          <div className="text-left text-gray-700 text-md mb-8">
            <p className="font-semibold text-center mb-2">📧 Correos de soporte:</p>
            <ul className="list-disc pl-10">
              <li>l22121289@morelia.tecnm.mx</li>
              <li>l22121331@morelia.tecnm.mx</li>
              <li>l22121275@morelia.tecnm.mx</li>
              <li>l22121268@morelia.tecnm.mx</li>
            </ul>
          </div>

          <div className="text-gray-700 text-md mb-8">
            <p className="font-semibold text-center mb-1">📍 Ubicación:</p>
            <p>
              Instituto Tecnológico de Morelia <br />
              Av. Tecnológico No. 1500, Col. Lomas de Santiaguito, C.P. 58120, Morelia, Michoacán, México
            </p>
          </div>

          <div className="text-gray-700 text-md">
            <p className="font-semibold text-center mb-1">🕘 Horario de atención:</p>
            <p>
              Lunes a viernes: 9:00 AM – 6:00 PM <br />
              Sábados: 10:00 AM – 10:05 AM <br />
              (Zona horaria: GMT-6, Ciudad de México)
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
