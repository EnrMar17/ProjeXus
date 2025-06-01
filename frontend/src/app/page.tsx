"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RiLoginBoxLine, RiHeadphoneLine } from "react-icons/ri";
import { motion } from "framer-motion";
import ParticlesBg from "@/components/ui/ParticlesBg"; // ajusta ruta si es necesario

export default function Home() {
  const router = useRouter();
  const frases = [
    "Impulsando el talento académico desde la raíz.",
    "Tu proyecto, nuestro impulso.",
    "Transparencia y tecnología para tu convocatoria.",
    "La innovación comienza con una buena organización.",
  ];
  const [fraseIndex, setFraseIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setFraseIndex((prev) => (prev + 1) % frases.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex min-h-screen font-sans bg-gradient-to-br from-[#f0f4f8] via-white to-[#eaf3fb]">
      {/* Sidebar estática */}
      <aside className="w-60 bg-[#0A2E5C] text-white flex flex-col py-6 px-4 shadow-lg">
        <div className="flex flex-col items-center mb-8">
          <img src="/logo.png" alt="Logo ProjeXus" className="w-16 mt-2 mb-2" />
          <h1 className="text-xl font-bold tracking-wide">ProjeXus</h1>
        </div>
        <nav className="flex flex-col gap-3">
          <button
            className="flex items-center gap-2 px-4 py-2 rounded bg-[#4FA2D4] font-semibold cursor-pointer"
            disabled
          >
            <span className="text-white"></span> Inicio
          </button>
          <button
            onClick={() => router.push("/convocatorias")}
            className="flex items-center gap-2 px-4 py-2 rounded hover:bg-[#1C3F6A] transition cursor-pointer"
          >
            <span className="text-white"></span> Convocatorias
          </button>
        </nav>
      </aside>

      {/* Contenido principal */}
      <main className="flex-1 px-10 py-10 relative">
        <ParticlesBg />

        {/* Botón Iniciar sesión */}
        <div className="flex justify-end">
          <button
            onClick={() => router.push("/login")}
            className="flex items-center gap-2 bg-[#4FA2D4] hover:bg-[#3b90c3] text-white px-5 py-2 rounded-full font-semibold transition no-underline cursor-pointer"
          >
            <RiLoginBoxLine size={18} />
            Iniciar Sesión
          </button>
        </div>

        {/* Bienvenida */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex justify-center mt-16"
        >
          <div className="bg-white rounded-2xl border border-[#4FA2D4] shadow-xl px-10 py-12 w-full max-w-3xl text-center">
            <img
              src="/logo.png"
              alt="Logo ProjeXus"
              className="h-12 mx-auto mb-4"
            />
            <h1 className="text-3xl font-bold text-[#175A8B] mb-2">
              Bienvenido a ProjeXus
            </h1>
            <motion.p
              key={fraseIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.5 }}
              className="text-sm text-gray-600 italic mb-6"
            >
              {frases[fraseIndex]}
            </motion.p>

            <p className="text-gray-700 text-sm leading-relaxed">
              ProjeXus es una plataforma para gestionar convocatorias y
              concursos de proyectos. <br />
              <br />
              Está diseñada para facilitar la organización, inscripción,
              evaluación y transparencia en procesos académicos, técnicos y
              científicos.
            </p>
          </div>
        </motion.div>

        {/* Botón flotante de soporte */}
        <button
          onClick={() => router.push("/soporte")}
          className="fixed bottom-6 right-6 bg-[#0F2C60] hover:bg-[#3b90c3] text-white px-6 py-3 rounded-full flex items-center gap-2 shadow-lg transition"
        >
          <RiHeadphoneLine size={20} />
          <span className="text-sm font-medium cursor-pointer">
            ¿Necesitas ayuda?
          </span>
        </button>
      </main>
    </div>
  );
}
