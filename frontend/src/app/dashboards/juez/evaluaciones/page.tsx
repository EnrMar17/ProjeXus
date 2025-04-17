"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Home,
  ClipboardList,
  FileText,
  Settings,
  MessageSquare,
  Sun,
  UserCircle,
  Bell,
} from "lucide-react";
import { jwtDecode } from "jwt-decode";

interface UsuarioInfo {
  correo: string;
  rol: string;
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
}

interface Evaluacion {
  id: number;
  titulo: string;
  estado: "Completed" | "Pending";
  prioridad: "low" | "medium" | "high";
  autor: string;
  fecha: string;
}

export default function EvaluacionesJuez() {
  const router = useRouter();
  const profileRef = useRef<HTMLDivElement>(null);

  const [evaluaciones, setEvaluaciones] = useState<Evaluacion[]>([]);
  const [user, setUser] = useState<UsuarioInfo | null>(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [activeTab, setActiveTab] = useState("Evaluaciones");

  const handleNavigate = (tab: string, path: string) => {
    setActiveTab(tab);
    router.push(path);
  };

  const logout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  useEffect(() => {
    setEvaluaciones([
      {
        id: 402235,
        titulo: "Retroalimentacion Proyecto 1",
        estado: "Completed",
        prioridad: "low",
        autor: "Yash Ghori",
        fecha: "Opened 10 days ago",
      },
      {
        id: 402236,
        titulo: "Retroalimentacion 1",
        estado: "Completed",
        prioridad: "low",
        autor: "Yash Ghori",
        fecha: "Opened 10 days ago",
      },
      {
        id: 402237,
        titulo: "Retroalimentacion 2",
        estado: "Completed",
        prioridad: "low",
        autor: "Yash Ghori",
        fecha: "Opened 10 days ago",
      },
    ]);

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
        });
      } catch (err) {
        console.error("Token inválido", err);
        logout();
      }
    } else {
      logout();
    }
  }, []);

  return (
    <div className="min-h-screen flex font-sans">
      <aside className="w-60 bg-[#0A2E5C] text-white flex flex-col py-6 px-4">
        <div className="flex flex-col items-center mb-6">
          <img src="/logo.png" alt="Logo" className="w-14 mt-4 mb-2" />
          <h1 className="text-lg font-bold">ProjeXus</h1>
        </div>

        <nav className="flex flex-col space-y-2">
          <button
            onClick={() => handleNavigate("Inicio", "/dashboards/juez")}
            className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Inicio" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"}`}
          >
            <Home size={18} /> Inicio
          </button>
          <button
            onClick={() => handleNavigate("Proyectos", "/dashboards/juez/proyectos")}
            className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Proyectos" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"}`}
          >
            <FileText size={18} /> Proyectos
          </button>
          <button
            onClick={() => handleNavigate("Evaluaciones", "/dashboards/juez/evaluaciones")}
            className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Evaluaciones" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"}`}
          >
            <ClipboardList size={18} /> Evaluaciones
          </button>
          <button
            onClick={() => handleNavigate("Convocatorias", "/dashboards/juez/convocatorias")}
            className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Convocatorias" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"}`}
          >
            <Settings size={18} /> Convocatorias
          </button>
        </nav>
      </aside>

      <main className="flex-1 p-10">
        <div className="flex justify-end mb-6 relative" ref={profileRef}>
          <Bell size={24} className="text-[#4FA2D4] mr-4 cursor-pointer" />
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="bg-[#4FA2D4] text-white p-2 rounded-full hover:bg-[#3b90c3]"
          >
            <UserCircle size={24} className="text-white" />
          </button>
          {showProfileMenu && user && (
            <div className="absolute right-0 top-10 w-64 bg-white shadow-lg rounded-lg z-10 border border-gray-200">
              <div className="flex flex-col items-center p-4">
                <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-xl">
                  <UserCircle size={32} />
                </div>
                <p className="mt-2 font-semibold text-[#2E2E2E]">{user.nombres}</p>
                <p className="text-sm text-gray-500">{user.correo}</p>
              </div>
              <div className="border-t border-gray-200">
                <button
                  onClick={() => { setShowProfileMenu(false); router.push("/perfil"); }}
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

        <h2 className="text-2xl font-bold mb-6 text-[#2E2E2E]">Evaluaciones</h2>
        <div className="space-y-4">
          {evaluaciones.map((eva) => (
            <div
              key={eva.id}
              className="bg-white rounded-lg shadow-sm px-6 py-4 flex items-center justify-between hover:shadow-md transition"
            >
              <div className="flex items-start gap-4">
                <Sun size={18} className="text-gray-400 mt-1" />
                <div>
                  <h3 className="font-semibold text-[#2E2E2E]">{eva.titulo}</h3>
                  <p className="text-sm text-gray-600">
                    #{eva.id} — {eva.fecha} by <span className="font-semibold">{eva.autor}</span>
                  </p>
                  <div className="flex gap-2 mt-2">
                    <span className="text-xs bg-green-100 text-green-600 px-3 py-1 rounded-full capitalize">
                      {eva.estado}
                    </span>
                    <span className="text-xs bg-green-100 text-green-600 px-3 py-1 rounded-full capitalize">
                      {eva.prioridad}
                    </span>
                  </div>
                </div>
              </div>
              <button className="text-gray-500 hover:text-[#4FA2D4] transition">
                <MessageSquare size={20} />
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
