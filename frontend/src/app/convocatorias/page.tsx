// app/convocatorias/page.tsx
"use client";

import { API_URL } from "@/lib/api";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { RiHomeSmileLine, RiSettings3Line } from "react-icons/ri";
import { X } from "lucide-react";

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
  imagenUrl?: string;
  modalidad?: string;
}

export default function ConvocatoriasPage() {
  const router = useRouter();
  const [convocatorias, setConvocatorias] = useState<Convocatoria[]>([]);
  const [activeTab, setActiveTab] = useState("convocatorias");
  const [search, setSearch] = useState("");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [convocatoriaSeleccionada, setConvocatoriaSeleccionada] = useState<Convocatoria | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchConvocatorias = async () => {
      try {
        const res = await fetch(`${API_URL}/api/convocatorias`);
        const data = await res.json();
        setConvocatorias(data);
      } catch (err) {
        console.error("Error al cargar convocatorias:", err);
      }
    };
    fetchConvocatorias();
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        setModalAbierto(false);
        setConvocatoriaSeleccionada(null);
      }
    };
    if (modalAbierto) document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [modalAbierto]);

  const convocatoriasFiltradas = convocatorias.filter((conv) => {
    const texto = search.toLowerCase();
    return (
      conv.nombre.toLowerCase().includes(texto) ||
      conv.emisor.toLowerCase().includes(texto) ||
      conv.area?.toLowerCase().includes(texto) ||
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
          <button onClick={() => router.push("/")} className="flex items-center gap-2 px-4 py-2 rounded hover:bg-[#1C3F6A]">
            <RiHomeSmileLine size={18} /> Inicio
          </button>
          <button onClick={() => setActiveTab("convocatorias")} className="flex items-center gap-2 px-4 py-2 rounded bg-[#4FA2D4] text-white">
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {convocatoriasFiltradas.map((conv) => (
            <div key={conv.id} className="bg-white border border-gray-200 rounded-xl shadow-lg hover:shadow-xl overflow-hidden">
              <div className="w-full h-40 bg-gray-100">
                <img
                  src={conv.imagenUrl?.trim() || "/banner-convocatoria.png"}
                  alt={conv.nombre}
                  className="object-cover w-full h-full"
                />
              </div>
              <div className="p-4 flex flex-col items-center text-center">
                <h2 className="text-lg font-bold text-[#0A2E5C] mb-1">{conv.nombre}</h2>
                <p className="text-sm text-gray-500 mb-1">
                  {conv.fechaPublicacion} — {conv.fechaCierreOficial}
                </p>
                <button
                  onClick={() => {
                    setConvocatoriaSeleccionada(conv);
                    setModalAbierto(true);
                  }}
                  className="mt-3 bg-[#1a73e8] hover:bg-[#1558b0] text-white text-sm px-4 py-2 rounded shadow font-medium"
                >
                  Más Información
                </button>
              </div>
            </div>
          ))}
        </div>

        {modalAbierto && convocatoriaSeleccionada && (
          <div className="fixed inset-0 backdrop-blur-sm bg-white/50 flex justify-center items-center z-50">
            <div ref={modalRef} className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-lg relative text-center">
              <button onClick={() => setModalAbierto(false)} className="absolute top-3 right-3 text-gray-500 hover:text-gray-700">
                <X size={20} />
              </button>
              {convocatoriaSeleccionada.imagenUrl && (
                <img
                  src={convocatoriaSeleccionada.imagenUrl.trim()}
                  alt={convocatoriaSeleccionada.nombre}
                  className="w-full h-48 object-cover rounded-t-md mb-4"
                />
              )}
              <h2 className="text-xl font-bold text-[#0A2E5C] mb-2">{convocatoriaSeleccionada.nombre}</h2>
              <p><strong>Fecha de publicación:</strong> {convocatoriaSeleccionada.fechaPublicacion}</p>
              <p><strong>Vigencia:</strong> {convocatoriaSeleccionada.fechaPublicacion} — {convocatoriaSeleccionada.fechaCierreOficial}</p>
              <p><strong>Área:</strong> {convocatoriaSeleccionada.area || "No especificado"}</p>
              <p><strong>Modalidad:</strong> {convocatoriaSeleccionada.modalidad || "No especificado"}</p>
              {convocatoriaSeleccionada.descripcion && <p><strong>Descripción:</strong> {convocatoriaSeleccionada.descripcion}</p>}
              {convocatoriaSeleccionada.archivoPdfUrl && (
                <div className="mt-4">
                  <a href={convocatoriaSeleccionada.archivoPdfUrl} target="_blank" rel="noopener noreferrer">
                    <img src="/pdf-icon.png" alt="PDF" className="w-8 h-8 mx-auto" />
                    <p className="text-sm text-blue-700 underline mt-1">Convocatoria</p>
                  </a>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}