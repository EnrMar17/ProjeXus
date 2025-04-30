"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Home,
  Users,
  FileText,
  ClipboardList,
  UserCircle,
  Bell,
  Mail,
  Phone,
  Trash2,
  Upload,
  UserPlus,
} from "lucide-react";
import { jwtDecode } from "jwt-decode";

interface UsuarioInfo {
  correo: string;
  rol: string;
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  verificacionDosPasos: boolean;
}

interface Integrante {
  id: number;
  nombre: string;
  email: string;
  edad: number;
  sexo: string;
  apodo?: string;
  rol?: string;
  imagenUrl?: string;
}

export default function EquipoParticipante() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("Equipo");
  const [user, setUser] = useState<UsuarioInfo | null>(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [integrantes, setIntegrantes] = useState<Integrante[]>([]);
  const [seleccionado, setSeleccionado] = useState<Integrante | null>(null);
  const profileRef = useRef<HTMLDivElement>(null);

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
        if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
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

    // TODO: Conectar con backend para obtener integrantes
    // fetch("/api/equipo")...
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
            onClick={() => handleNavigate("Inicio", "/dashboards/participante")}
            className={`flex items-center gap-2 px-4 py-2 rounded ${
              activeTab === "Inicio" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
            }`}
          >
            <Home size={20} /> Inicio
          </button>
          <button
            onClick={() => handleNavigate("Equipo", "/dashboards/participante/equipo")}
            className={`flex items-center gap-2 px-4 py-2 rounded ${
              activeTab === "Equipo" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
            }`}
          >
            <Users size={20} /> Equipo
          </button>
          <button
            onClick={() => handleNavigate("Proyecto", "/dashboards/participante/proyecto")}
            className={`flex items-center gap-2 px-4 py-2 rounded ${
              activeTab === "Proyecto" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
            }`}
          >
            <FileText size={20} /> Proyecto
          </button>
          <button
            onClick={() => handleNavigate("Evaluaciones", "/dashboards/participante/evaluaciones")}
            className={`flex items-center gap-2 px-4 py-2 rounded ${
              activeTab === "Evaluaciones" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
            }`}
          >
            <ClipboardList size={20} /> Evaluaciones
          </button>
          <button
                        onClick={() => handleNavigate("Convocatorias", "/dashboards/participante/convocatorias")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Convocatorias" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <ClipboardList size={20} /> Convocatorias
                    </button>
        </nav>
      </aside>

      <main className="flex-1 px-10 pt-8">
        <div className="flex justify-end mb-4 relative" ref={profileRef}>
          <Bell size={24} className="text-[#4FA2D4] mr-4 cursor-pointer" />
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="bg-[#4FA2D4] text-white p-2 rounded-full hover:bg-[#3b90c3]"
          >
            <UserCircle size={24} />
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
                  onClick={() => router.push("/perfil")}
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

        <div className="flex justify-between items-center mb-6">
          <div className="flex gap-4">
            <button className="bg-blue-100 text-blue-700 font-medium px-4 py-2 rounded flex items-center gap-2">
              <Upload size={16} /> Export CSV
            </button>
            <button className="bg-[#4FA2D4] hover:bg-[#3b90c3] text-white font-medium px-4 py-2 rounded flex items-center gap-2">
              <UserPlus size={16} /> Invitar Participante
            </button>
          </div>
        </div>

        <h1 className="text-3xl font-bold text-center mb-8">Nombre del equipo</h1>

        <div className="flex gap-10">
          <div className="flex-1">
            <table className="w-full text-left border-separate border-spacing-y-2">
              <thead>
                <tr className="text-[#0A2E5C] font-semibold">
                  <th className="px-4 py-2">Nombre</th>
                  <th className="px-4 py-2">Email</th>
                  <th className="px-4 py-2">Edad</th>
                  <th className="px-4 py-2">Sexo</th>
                </tr>
              </thead>
              <tbody>
                {integrantes.map((int) => (
                  <tr
                    key={int.id}
                    className={`cursor-pointer ${seleccionado?.id === int.id ? "bg-blue-100" : "hover:bg-blue-50"}`}
                    onClick={() => setSeleccionado(int)}
                  >
                    <td className="px-4 py-2 flex items-center gap-3">
                      <img
                        src={int.imagenUrl || "/avatar-default.png"}
                        alt="avatar"
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      {int.nombre}
                    </td>
                    <td className="px-4 py-2">{int.email}</td>
                    <td className="px-4 py-2">{int.edad}</td>
                    <td className="px-4 py-2">{int.sexo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {seleccionado && (
            <div className="w-[300px] p-4 border-l border-gray-200">
              <div className="flex flex-col items-center">
                <img
                  src={seleccionado.imagenUrl || "/avatar-default.png"}
                  alt="perfil"
                  className="w-24 h-24 rounded-full object-cover mb-3"
                />
                <p className="text-lg font-semibold text-center">{seleccionado.nombre}</p>
                {seleccionado.apodo && <p className="text-sm text-gray-500">“{seleccionado.apodo}”</p>}
                {seleccionado.rol && <p className="text-sm text-gray-400">{seleccionado.rol}</p>}

                <div className="flex gap-4 mt-4">
                  <button className="p-2 bg-gray-100 rounded-full hover:bg-gray-200">
                    <Mail size={18} />
                  </button>
                  <button className="p-2 bg-gray-100 rounded-full hover:bg-gray-200">
                    <Phone size={18} />
                  </button>
                  <button className="p-2 bg-gray-100 rounded-full hover:bg-gray-200">
                    <Mail size={18} />
                  </button>
                </div>

                <div className="mt-6 text-sm text-gray-700 w-full">
                  <p><strong>Edad:</strong> {seleccionado.edad}</p>
                  <p><strong>Sexo:</strong> {seleccionado.sexo === "Male" ? "Masculino" : "Femenino"}</p>
                </div>

                <button className="mt-6 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 flex items-center gap-2">
                  <Trash2 size={16} /> Quitar del equipo
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
