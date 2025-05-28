// app/convocatorias/page.tsx
"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { RiHomeSmileLine, RiSettings3Line } from "react-icons/ri";
import { motion, AnimatePresence } from "framer-motion";

interface Convocatoria {
  id: number;
  nombre: string;
  descripcion?: string;
  emisor: string;
  fechaPublicacion?: string;
  fechaCierreOficial?: string;
  area?: string;
  institucionOrganizadora?: string;
  correoContacto?: string;
  telefonoContacto?: string;
  archivoPdfUrl?: string;
}

export default function ConvocatoriasPage() {
  const router = useRouter();
  const [convocatorias, setConvocatorias] = useState<Convocatoria[]>([]);
  const [modal, setModal] = useState<Convocatoria | null>(null);
  const [activeTab, setActiveTab] = useState("convocatorias");
  const [search, setSearch] = useState("");
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchConvocatorias = async () => {
      try {
        const res = await fetch("http://localhost:8080/api/convocatorias");
        const data = await res.json();
        setConvocatorias(data);
      } catch (err) {
        console.error("Error al cargar convocatorias:", err);
      }
    };
    fetchConvocatorias();
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        setModal(null);
      }
    };
    if (modal) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [modal]);

  const handleNavigate = (tab: string, path: string) => {
    setActiveTab(tab);
    router.push(path);
  };

  const convocatoriasFiltradas = convocatorias.filter((conv) => {
    const texto = search.toLowerCase();
    return (
      conv.nombre.toLowerCase().includes(texto) ||
      conv.emisor.toLowerCase().includes(texto) ||
      conv.area?.toLowerCase().includes(texto) ||
      conv.descripcion?.toLowerCase().includes(texto) ||
      conv.institucionOrganizadora?.toLowerCase().includes(texto)
    );
  });

  return (
    <div className="flex h-screen font-sans">
      <aside className="w-60 bg-[#0A2E5C] text-white flex flex-col py-6 px-4 shadow-xl">
        <div className="flex flex-col items-center mb-6">
          <Image src="/logo.png" alt="Logo ProjeXus" width={64} height={64} />
          <h1 className="text-lg font-bold">ProjeXus</h1>
        </div>
        <nav className="flex flex-col space-y-2">
          <button onClick={() => handleNavigate("Inicio", "/")} className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Inicio" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"}`}>
            <RiHomeSmileLine size={18} /> Inicio
          </button>
          <button onClick={() => handleNavigate("Convocatorias", "/convocatorias")} className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "convocatorias" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"}`}>
            <RiSettings3Line size={18} /> Convocatorias
          </button>
        </nav>
      </aside>

      <main className="flex-1 bg-gradient-to-br from-gray-50 to-white px-10 py-8 overflow-y-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-[#0A2E5C]">Convocatorias Públicas</h1>
          <button onClick={() => router.push("/login")} className="bg-[#4FA2D4] text-white px-6 py-2 rounded-lg hover:bg-[#3b90c3] font-bold shadow-md">
            Iniciar Sesión
          </button>
        </div>

        <div className="mb-6">
          <input type="text" placeholder="Buscar por nombre, emisor, área o institución" className="w-full sm:w-96 border px-4 py-2 rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        {convocatoriasFiltradas.length === 0 ? (
          <p className="text-gray-500">No hay convocatorias disponibles.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {convocatoriasFiltradas.map((conv) => (
              <div key={conv.id} onClick={() => setModal(conv)} className="bg-white border border-gray-100 p-6 rounded-xl shadow-md hover:shadow-xl hover:border-[#4FA2D4] cursor-pointer transition duration-200">
                <h2 className="text-xl font-bold text-[#0A2E5C] mb-2">{conv.nombre}</h2>
                <p className="text-sm text-gray-600"><strong>Emisor:</strong> {conv.emisor}</p>
                <p className="text-sm text-gray-600"><strong>Área:</strong> {conv.area || "Sin categoría"}</p>
                <p className="text-sm text-gray-600"><strong>Fechas:</strong> {conv.fechaPublicacion} — {conv.fechaCierreOficial}</p>
                <p className="text-sm text-gray-600 mt-2">{conv.descripcion ? conv.descripcion.slice(0, 80) + "..." : "Sin descripción"}</p>
              </div>
            ))}
          </div>
        )}

        <AnimatePresence>
          {modal && (
            <motion.div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <motion.div ref={modalRef} initial={{ scale: 0.8 }} animate={{ scale: 1 }} exit={{ scale: 0.8 }} transition={{ duration: 0.2 }} className="bg-white rounded-xl shadow-2xl w-full max-w-xl p-6 relative border border-gray-200">
                <button onClick={() => setModal(null)} className="absolute top-4 right-4 text-gray-500 hover:text-red-500 text-lg">&times;</button>
                <h2 className="text-2xl font-bold text-[#0A2E5C] mb-4 border-b pb-2">{modal.nombre}</h2>
                <div className="text-sm text-gray-700 space-y-3">
                  <p><strong>📨 Emisor:</strong> {modal.emisor}</p>
                  {modal.institucionOrganizadora && <p><strong>🏫 Institución:</strong> {modal.institucionOrganizadora}</p>}
                  <p><strong>🧠 Área:</strong> {modal.area || "Sin categoría"}</p>
                  <p><strong>📅 Fechas:</strong> {modal.fechaPublicacion} — {modal.fechaCierreOficial}</p>
                  {modal.correoContacto && <p><strong>📧 Correo:</strong> <a href={`mailto:${modal.correoContacto}`} className="text-blue-600 underline">{modal.correoContacto}</a></p>}
                  {modal.telefonoContacto && <p><strong>📞 Teléfono:</strong> {modal.telefonoContacto}</p>}
                  <div>
                    <p className="font-semibold">📝 Descripción:</p>
                    <p className="text-gray-600 whitespace-pre-line">{modal.descripcion || "Sin descripción disponible."}</p>
                  </div>
                  {modal.archivoPdfUrl && (
                    <div className="mt-2">
                      <p className="font-semibold">📎 Archivo PDF:</p>
                      <a href={modal.archivoPdfUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">Ver o descargar archivo</a>
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}