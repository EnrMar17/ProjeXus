"use client";

import { API_URL } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { jwtDecode } from "jwt-decode";
import {
  Home,
  Users,
  FileText,
  ClipboardList,
  Bell,
  UserCircle,
  FilePlus,
} from "lucide-react";
import axios from "axios";
import { CheckCircle, XCircle, Clock } from "lucide-react";
import DashboardParticipante from "@/components/ui/DashboardParticipante";
import MultiConvocatoriaDashboard from "@/components/ui/MultiConvocatoriaDashboard";

interface UsuarioInfo {
  correo: string;
  rol: string;
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  verificacionDosPasos: boolean;
}

export default function UsuarioDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("Inicio");
  const [user, setUser] = useState<UsuarioInfo | null>(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const [convocatorias, setConvocatorias] = useState<any[]>([]);
  const formatFecha = (fechaStr: string) => {
    return new Date(fechaStr).toLocaleDateString("es-MX", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };
  const ordenadas = [...convocatorias].sort(
    (a, b) =>
      new Date(b.fecha_inscripcion).getTime() -
      new Date(a.fecha_inscripcion).getTime()
  );
  const [mostrarModal, setMostrarModal] = useState(false);

  useEffect(() => {
    const yaMostrado = sessionStorage.getItem("modalBienvenidaMostrado");
    if (!yaMostrado) {
      setMostrarModal(true);
      sessionStorage.setItem("modalBienvenidaMostrado", "true");
    }
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  const handleNavigate = (tab: string, path: string) => {
    setActiveTab(tab);
    router.push(path);
  };
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setShowProfileMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      logout();
      return;
    }

    try {
      const decoded = jwtDecode<{ sub: string }>(token);
      const correo = decoded.sub;

      if (!correo) throw new Error("Correo no encontrado en el token");

      // 🔹 Obtener perfil
      axios
        .get(`${API_URL}/api/usuarios/perfil?correo=${correo}`)
        .then((res) => {
          const {
            correo,
            rol,
            nombres,
            apellidoPaterno,
            apellidoMaterno,
            verificacionDosPasos,
          } = res.data;

          setUser({
            correo,
            rol,
            nombres,
            apellidoPaterno,
            apellidoMaterno,
            verificacionDosPasos,
          });
        })
        .catch((err) => {
          console.error("Error al obtener perfil:", err);
          logout();
        });

      // 🔹 Obtener convocatorias inscritas
      axios
        .get(
          `${API_URL}/api/usuarios/convocatoria-asignada?correo=${correo}`
        )
        .then((convRes) => {
          console.log("📦 Convocatorias recibidas:", convRes.data);

          if (convRes.data.asignado && convRes.data.convocatorias.length > 0) {
            const enriquecidas = convRes.data.convocatorias.map(
              (conv: any) => ({
                ...conv,
                fase: conv.fase || "Local", // si no viene de backend, ponle Local por defecto
                proyectoRegistrado: !!conv.proyecto, // true si hay proyecto
                equipoAsignado: !!conv.equipo, // true si hay equipo
                evaluacion: conv.evaluacion || null, // objeto o null
              })
            );

            setConvocatorias(enriquecidas);
          }
        })

        .catch((err) => {
          console.error("❌ Error al obtener convocatorias:", err);
        });
    } catch (err) {
      console.error("Token inválido", err);
      logout();
    }
  }, []);
  {
    mostrarModal && (
      <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
        <div className="bg-white p-6 rounded shadow-lg w-full max-w-lg">
          <h2 className="text-lg font-semibold mb-2 text-[#4FA2D4]">
            Bienvenido a ProjeXus 🎉
          </h2>
          <ul className="text-sm text-gray-700 list-disc pl-5 space-y-1">
            <li>Inscríbete a una convocatoria activa.</li>
            <li>Crea o únete a un equipo.</li>
            <li>Registra tu proyecto antes del cierre.</li>
            <li>Consulta tu evaluación y sigue tu progreso.</li>
          </ul>
          <button
            className="mt-4 bg-[#4FA2D4] text-white px-4 py-2 rounded"
            onClick={() => setMostrarModal(false)}
          >
            Entendido
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex font-sans">
      {/* Sidebar */}
      <aside className="w-60 bg-[#0A2E5C] text-white flex flex-col py-6 px-4">
        <div className="flex flex-col items-center mb-6">
          <img src="/logo.png" alt="Logo" className="w-14 mt-4 mb-2" />
          <h1 className="text-lg font-bold">ProjeXus</h1>
        </div>

        <nav className="flex flex-col space-y-2">
          <button
            onClick={() => handleNavigate("Inicio", "/dashboards/participante")}
            className={`flex items-center gap-2 px-4 py-2 rounded ${
              activeTab === "Inicio"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            } cursor-pointer`}
          >
            <Home size={20} /> Inicio
          </button>
          <button
            onClick={() =>
              handleNavigate(
                "Convocatorias",
                "/dashboards/participante/convocatorias"
              )
            }
            className={`flex items-center gap-2 px-4 py-2 rounded ${
              activeTab === "Convocatorias"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            } cursor-pointer`}
          >
            <FilePlus size={20} /> Convocatorias
          </button>
          <button
            onClick={() =>
              handleNavigate("Proyecto", "/dashboards/participante/proyecto")
            }
            className={`flex items-center gap-2 px-4 py-2 rounded ${
              activeTab === "Proyecto"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            } cursor-pointer`}
          >
            <FileText size={20} /> Proyecto
          </button>
          <button
            onClick={() =>
              handleNavigate("Equipo", "/dashboards/participante/equipo")
            }
            className={`flex items-center gap-2 px-4 py-2 rounded ${
              activeTab === "Equipo"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            } cursor-pointer`}
          >
            <Users size={20} /> Equipo
          </button>

          <button
            onClick={() =>
              handleNavigate(
                "Evaluaciones",
                "/dashboards/participante/evaluaciones"
              )
            }
            className={`flex items-center gap-2 px-4 py-2 rounded ${
              activeTab === "Evaluaciones"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            } cursor-pointer`}
          >
            <CheckCircle size={20} /> Evaluaciones
          </button>
        </nav>
      </aside>

      {/* Contenido Principal */}
      <div className="flex-1 p-8">
        {/* Menú superior */}
        <div className="flex justify-end mb-4 relative" ref={profileRef}>
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="bg-[#4FA2D4] text-white p-2 rounded-full hover:bg-[#1C3F6A] cursor-pointer"
          >
            <UserCircle size={24} className="text-white" />
          </button>

          {showProfileMenu && user && (
            <div className="absolute right-0 top-10 w-64 bg-white shadow-lg rounded-lg z-10 border border-gray-200">
              <div className="flex flex-col items-center p-4">
                <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-xl">
                  <UserCircle size={32} />
                </div>
                <p className="mt-2 font-semibold text-[#2E2E2E]">
                  {user.nombres}
                </p>
                <p className="text-sm text-gray-500">{user.correo}</p>
              </div>
              <div className="border-t border-gray-200">
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    router.push("/perfil");
                  }}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                >
                  Mi perfil
                </button>
                <button
                  onClick={logout}
                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  Cerrar sesión
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Dashboard */}
        {user ? (
          /*<MultiConvocatoriaDashboard user={user} convocatorias={convocatorias} />*/

          <DashboardParticipante user={user} convocatorias={convocatorias} />
        ) : (
          <div className="text-gray-500 text-center mt-10">
            Cargando información...
          </div>
        )}
      </div>
    </div>
  );
}
