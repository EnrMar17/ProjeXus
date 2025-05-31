"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { RiHomeSmileLine, RiSettings3Line } from "react-icons/ri";
import { Mail, MapPin, Clock } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";

export default function SoportePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [correoCopiado, setCorreoCopiado] = useState("");
  const handleNavigate = (tab: string, path: string) => {
    setActiveTab(tab);
    router.push(path);
  };

  const correos = [
    "l22121289@morelia.tecnm.mx",
    "l22121331@morelia.tecnm.mx",
    "l22121275@morelia.tecnm.mx",
    "l22121268@morelia.tecnm.mx",
  ];

  const copiar = (correo: string) => {
    navigator.clipboard.writeText(correo);
    setCorreoCopiado(correo);
    setShowModal(true);
    setTimeout(() => setShowModal(false), 2500);
  };

  return (
    <div className="flex h-screen font-sans bg-[#f6f9fc]">
      {/* Sidebar */}
      <aside className="w-60 bg-[#0A2E5C] text-white flex flex-col py-6 px-4">
        <div className="flex flex-col items-center mb-6">
          <img src="/logo.png" alt="Logo" className="w-16 mt-2 mb-1" />
          <h1 className="text-lg font-bold">ProjeXus</h1>
        </div>
        <nav className="flex flex-col space-y-2">
          <button
            onClick={() => handleNavigate("Inicio", "/")}
            className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
              activeTab === "Inicio" ? "bg-[#4FA2D4]" : "hover:bg-[#1C3F6A]"
            }`}
          >
            <RiHomeSmileLine size={18} /> Inicio
          </button>
          <button
            onClick={() => handleNavigate("Convocatorias", "convocatorias")}
            className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
              activeTab === "convocatorias"
                ? "bg-[#4FA2D4]"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <RiSettings3Line size={18} /> Convocatorias
          </button>
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 px-8 py-10 overflow-y-auto">
        {/* Login */}
        <div className="flex justify-end mb-6">
          <button
            onClick={() => (window.location.href = "/login")}
            className="bg-[#4FA2D4] hover:bg-[#3b90c3] text-white font-semibold px-6 py-2 rounded-lg shadow-md transition cursor-pointer"
          >
            Iniciar Sesión
          </button>
        </div>

        {/* Título */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-[#0A2E5C]">
            Contacto y Soporte Técnico
          </h1>
          <div className="w-64 h-1 bg-[#4FA2D4] rounded-full mx-auto mt-3 animate-pulse" />
          <p className="text-gray-600 text-lg mt-4">
            Estamos aquí para ayudarte con cualquier duda o inconveniente.
          </p>
        </div>

        {/* Texto institucional + imagen */}
        <div className="flex flex-col-reverse md:flex-row items-center justify-center gap-10 mb-10">
          <div className="text-center md:text-left max-w-md text-gray-600">
            <p className="text-sm leading-relaxed">
              Nuestro equipo de soporte está disponible en horarios establecidos
              para resolver tus preguntas, escuchar tus sugerencias y ayudarte a
              tener la mejor experiencia posible con ProjeXus.
            </p>
          </div>
          <img
            src="/soporte.svg"
            alt="Soporte técnico"
            className="w-52 md:w-60 opacity-90"
          />
        </div>

        {/* Tarjeta ubicación */}
        <motion.div
          whileHover={{ scale: 1.01 }}
          className="bg-white border-l-4 border-[#4FA2D4] rounded-xl shadow-md p-6 mb-8 max-w-5xl mx-auto transition"
        >
          <h2 className="text-xl font-semibold text-[#0A2E5C] flex items-center gap-2 mb-4">
            <MapPin className="w-5 h-5" /> Ubicación
          </h2>
          <p className="text-gray-700 text-sm leading-relaxed mb-4">
            Instituto Tecnológico de Morelia <br />
            Av. Tecnológico No. 1500, Col. Lomas de Santiaguito, C.P. 58120{" "}
            <br />
            Morelia, Michoacán, México
          </p>
          <iframe
            title="Mapa IT Morelia"
            src="https://maps.google.com/maps?q=instituto%20tecnologico%20de%20morelia&t=&z=15&ie=UTF8&iwloc=&output=embed"
            className="w-full h-52 rounded-md border border-gray-200"
            loading="lazy"
          ></iframe>
        </motion.div>

        {/* Tarjetas Correos y Horario */}
        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto mb-10">
          {/* Correos */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-white border-l-4 border-[#4FA2D4] rounded-xl shadow-md p-6 transition"
          >
            <h2 className="text-xl font-semibold text-[#0A2E5C] flex items-center gap-2 mb-4">
              <Mail className="w-5 h-5" /> Correos de soporte
            </h2>
            <ul className="text-gray-700 space-y-2 pl-2 text-sm">
              {correos.map((correo, idx) => (
                <li
                  key={idx}
                  className="cursor-pointer hover:text-[#4FA2D4] transition"
                  onClick={() => copiar(correo)}
                >
                  {correo}
                </li>
              ))}
            </ul>
            <p className="text-xs text-gray-400 mt-2">*Haz clic para copiar*</p>
          </motion.div>

          {/* Horario */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-white border-l-4 border-[#4FA2D4] rounded-xl shadow-md p-6 transition"
          >
            <h2 className="text-xl font-semibold text-[#0A2E5C] flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5" /> Horario de atención
            </h2>
            <p className="text-gray-700 text-sm leading-relaxed">
              <strong>Lunes a viernes:</strong> 9:30 AM – 10:00 AM <br />
              <strong>Sábados:</strong> 10:00 AM – 10:10 AM <br />
              <span className="text-gray-500 text-xs">(Hora CDMX)</span>
            </p>
          </motion.div>
        </div>

        {/* Pie de sugerencias */}
        <div className="text-center text-sm text-gray-500 mt-4 mb-2">
          ¿Tienes alguna sugerencia para mejorar el sistema? Escríbenos. Tu
          opinión es importante para nosotros.
        </div>
        <AnimatePresence>
          {showModal && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 bg-white border border-[#4FA2D4] px-6 py-4 rounded-xl shadow-xl w-[320px] flex items-center gap-3"
            >
              <div className="bg-[#4FA2D4] text-white rounded-full w-8 h-8 flex items-center justify-center shadow-md">
                📋
              </div>
              <div className="text-sm text-gray-700 font-medium leading-tight">
                Correo{" "}
                <span className="text-[#0A2E5C] font-semibold">
                  {correoCopiado}
                </span>{" "}
                copiado al portapapeles.
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
