"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { jwtDecode } from "jwt-decode";
import {
  Home,
  Users,
  FileText,
  ClipboardList,
  Bell,
  UserCircle,
  CheckCircle,
  FilePlus,
} from "lucide-react";

interface UsuarioInfo {
  correo: string;
  rol: string;
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  verificacionDosPasos: boolean;
}

interface Comentario {
  id: number;
  evaluador: string;
  comentario: string;
  imagenUrl?: string;
  fecha: string; // Formato legible tipo "hace 2 horas"
}

export default function EvaluacionesParticipante() {
  const router = useRouter();
  const [user, setUser] = useState<UsuarioInfo | null>(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [activeTab, setActiveTab] = useState("Evaluaciones");
  const [comentarios, setComentarios] = useState<Comentario[]>([]);
  const profileRef = useRef<HTMLDivElement>(null);
  const [rubrica, setRubrica] = useState<any | null>(null);
  const [rubricaCargando, setRubricaCargando] = useState(false);

  const logout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };
  const cargarRubrica = async (rubricaId: number) => {
    setRubricaCargando(true);
    try {
      const res = await fetch(
        `http://localhost:8080/api/rubricas/${rubricaId}`
      );
      const data = await res.json();
      setRubrica(data);
    } catch (err) {
      console.error("Error al cargar rúbrica:", err);
    } finally {
      setRubricaCargando(false);
    }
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
    if (token) {
      try {
        const decoded: any = jwtDecode(token);
        setUser({
          correo: decoded.sub,
          rol: decoded.rol,
          nombres: decoded.nombres,
          apellidoPaterno: decoded.apellidoPaterno,
          apellidoMaterno: decoded.apellidoMaterno,
          verificacionDosPasos: decoded.verificacionDosPasos,
        });
      } catch (err) {
        console.error("Token inválido", err);
        logout();
      }
    } else {
      logout();
    }

    // TODO: Reemplazar con llamada real al backend
    // fetch("/api/comentarios").then(res => res.json()).then(setComentarios);
  }, []);

  return (
    <div className="min-h-screen flex font-sans">
      <aside className="fixed top-0 left-0 w-60 h-screen bg-[#0A2E5C] text-white flex flex-col py-6 px-4 z-50">
        <div className="flex flex-col items-center mb-6">
          <img src="/logo.png" alt="Logo" className="w-14 mt-4 mb-2" />
          <h1 className="text-lg font-bold">ProjeXus</h1>
        </div>

        <nav className="flex flex-col space-y-2">
          <button
            onClick={() => handleNavigate("Inicio", "/dashboards/participante")}
            className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
              activeTab === "Inicio"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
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
            className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
              activeTab === "Convocatorias"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <FilePlus size={20} /> Convocatorias
          </button>
          <button
            onClick={() =>
              handleNavigate("Proyecto", "/dashboards/participante/proyecto")
            }
            className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
              activeTab === "Proyecto"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <FileText size={20} /> Proyecto
          </button>
          <button
            onClick={() =>
              handleNavigate("Equipo", "/dashboards/participante/equipo")
            }
            className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
              activeTab === "Equipo"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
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
            className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
              activeTab === "Evaluaciones"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <CheckCircle size={20} /> Evaluaciones
          </button>
        </nav>
      </aside>

      <main className="flex-1 p-10 relative ml-60">
        <div className="flex justify-end mb-6 relative" ref={profileRef}>
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="bg-[#4FA2D4] text-white p-2 rounded-full hover:bg-[#3b90c3] cursor-pointer"
          >
            <UserCircle size={24} className="text-white" />
          </button>
          {showProfileMenu && user && (
            <div className="absolute right-0 top-10 w-64 bg-white shadow-lg rounded-lg z-10 border border-gray-200">
              <div className="flex flex-col items-center p-4">
                <div className="cursor-pointer w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-xl">
                  <UserCircle size={32} />
                </div>
                <p className="mt-2 font-semibold text-[#2E2E2E]">
                  {user.nombres}
                </p>
                <p className="text-sm text-gray-500">{user.correo}</p>
              </div>
              <div className="border-t border-gray-200">
                <button
                  onClick={() => router.push("/perfil")}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 cursor-pointer"
                >
                  Mi perfil
                </button>
                <button
                  onClick={logout}
                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  Cerrar sesión
                </button>
              </div>
            </div>
          )}
        </div>
        {/** ESTE ES EL CONTENIDO DE LA PÁGINA */}

        <div className="space-y-6">
          {comentarios.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center h-[calc(100vh-120px)]">
              <img
                src="/noevaluaciones.svg"
                alt="Sin evaluaciones"
                className="w-64 h-auto mb-6 opacity-90"
              />
              <h3 className="text-xl font-semibold text-[#2E2E2E] mb-2">
                Aún no hay comentarios o evaluaciones disponibles
              </h3>
              <p className="text-gray-500 max-w-xl px-4">
                Esta sección mostrará los comentarios y resultados de tus
                evaluaciones una vez que hayas participado en alguna
                convocatoria y tus proyectos hayan sido revisados por los jueces
                asignados.
              </p>
            </div>
          ) : (
            comentarios.map((comentario) => (
              <div
                key={comentario.id}
                className="bg-white shadow rounded-lg p-5 flex items-start justify-between border"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={comentario.imagenUrl || "/avatar-default.png"}
                    alt="evaluador"
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-semibold text-[#2E2E2E]">
                      {comentario.evaluador}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      {comentario.comentario}
                    </p>
                  </div>
                </div>
                <span className="text-xs text-gray-400">
                  {comentario.fecha}
                </span>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
