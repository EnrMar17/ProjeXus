"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { jwtDecode } from "jwt-decode";
import {
  Home,
  Users,
  FileText,
  ClipboardList,
  UserCircle,
  Bell,
} from "lucide-react";

interface UsuarioInfo {
  correo: string;
  rol: string;
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  verificacionDosPasos: boolean;
}

interface Proyecto {
  nombre: string;
  categoria: string;
  impacto: string;
  resumen: string;
  palabrasClave: string;
  presupuesto: string;
  convocatoria: string;
  institucion: string;
  fechaRegistro: string;
  estado: string;
  fase: string;
}

export default function ProyectoParticipante() {
  const router = useRouter();
  const [user, setUser] = useState<UsuarioInfo | null>(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [activeTab, setActiveTab] = useState("Proyecto");
  const [proyecto, setProyecto] = useState<Proyecto | null>(null);
  const [formularioVisible, setFormularioVisible] = useState(false);
  const [nuevoProyecto, setNuevoProyecto] = useState<Partial<Proyecto>>({});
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


  const handleGuardar = async () => {
    // TODO: enviar proyecto a backend
    // const res = await fetch('/api/proyectos', { method: 'POST', body: JSON.stringify(nuevoProyecto) })
    setProyecto({
      ...nuevoProyecto,
      institucion: "Ej. Institucion",
      fechaRegistro: new Date().toLocaleDateString(),
      estado: "Activo",
      fase: "Local",
    } as Proyecto);
    setFormularioVisible(false);
  };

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

    // TODO: cargar proyecto del backend si existe
    // fetch('/api/proyectos').then(...)
  }, []);

  return (
    <div className="min-h-screen flex font-sans">
      <aside className="w-60 bg-[#0A2E5C] text-white flex flex-col py-6 px-4">
        <div className="flex flex-col items-center mb-6">
          <img src="/logo.png" alt="Logo" className="w-14 mt-4 mb-2" />
          <h1 className="text-lg font-bold">ProjeXus</h1>
        </div>

        <nav className="flex flex-col space-y-2">
          <button onClick={() => handleNavigate("Inicio", "/dashboards/participante")} className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Inicio" ? "bg-[#4FA2D4]" : "hover:bg-[#1C3F6A]"}`}>
            <Home size={20} /> Inicio
          </button>
          <button onClick={() => handleNavigate("Equipo", "/dashboards/participante/equipo")} className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Equipo" ? "bg-[#4FA2D4]" : "hover:bg-[#1C3F6A]"}`}>
            <Users size={20} /> Equipo
          </button>
          <button onClick={() => handleNavigate("Proyecto", "/dashboards/participante/proyecto")} className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Proyecto" ? "bg-[#4FA2D4]" : "hover:bg-[#1C3F6A]"}`}>
            <FileText size={20} /> Proyecto
          </button>
          <button onClick={() => handleNavigate("Evaluaciones", "/dashboards/participante/evaluaciones")} className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Evaluaciones" ? "bg-[#4FA2D4]" : "hover:bg-[#1C3F6A]"}`}>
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

      <main className="flex-1 p-10">
        <div className="flex justify-end mb-6 relative" ref={profileRef}>
          <Bell size={24} className="text-[#4FA2D4] mr-4 cursor-pointer" />
          <button onClick={() => setShowProfileMenu(!showProfileMenu)} className="bg-[#4FA2D4] text-white p-2 rounded-full hover:bg-[#3b90c3]">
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
                <button onClick={() => router.push("/perfil")} className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100">
                  Mi perfil
                </button>
                <button onClick={logout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                  Cerrar sesión
                </button>
              </div>
            </div>
          )}
        </div>

        {!proyecto && !formularioVisible && (
          <div className="text-center mt-32">
            <p className="text-2xl font-semibold text-gray-700 mb-2">¡Ups! Parece que no tienes ningún proyecto creado aún.</p>
            <p className="text-lg text-gray-600 mb-6">¡Agrega uno ahora!</p>
            <button onClick={() => setFormularioVisible(true)} className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600">
              Agregar
            </button>
          </div>
        )}

        {formularioVisible && (
          <div className="max-w-4xl mx-auto mt-8">
            <h2 className="text-3xl font-bold text-[#2E2E2E] mb-6">Agregar proyecto</h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <input type="text" placeholder="Nombre" className="border px-3 py-2 rounded" onChange={(e) => setNuevoProyecto({ ...nuevoProyecto, nombre: e.target.value })} />
              <input type="text" placeholder="Categoría" className="border px-3 py-2 rounded" onChange={(e) => setNuevoProyecto({ ...nuevoProyecto, categoria: e.target.value })} />
              <input type="text" placeholder="Impacto" className="border px-3 py-2 rounded" onChange={(e) => setNuevoProyecto({ ...nuevoProyecto, impacto: e.target.value })} />
              <input type="text" placeholder="Palabras Clave" className="border px-3 py-2 rounded" onChange={(e) => setNuevoProyecto({ ...nuevoProyecto, palabrasClave: e.target.value })} />
              <textarea placeholder="Resumen" className="col-span-2 border px-3 py-2 rounded h-40" onChange={(e) => setNuevoProyecto({ ...nuevoProyecto, resumen: e.target.value })} />
              <input type="text" placeholder="Presupuesto" className="border px-3 py-2 rounded" onChange={(e) => setNuevoProyecto({ ...nuevoProyecto, presupuesto: e.target.value })} />
              <input type="text" placeholder="Convocatoria de participación" className="border px-3 py-2 rounded" onChange={(e) => setNuevoProyecto({ ...nuevoProyecto, convocatoria: e.target.value })} />
            </div>
            <button onClick={handleGuardar} className="mt-6 w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600">
              Agregar
            </button>
          </div>
        )}

        {proyecto && (
          <div className="grid grid-cols-2 gap-8 mt-12 text-sm">
            <div>
              <h2 className="text-3xl font-bold mb-6">{proyecto.nombre}</h2>
              <h3 className="font-semibold">Resumen del Proyecto</h3>
              <p className="text-gray-600 mt-1">{proyecto.resumen}</p>
              <h4 className="font-semibold mt-6">Palabras Clave</h4>
              <p className="text-gray-600 mt-1">{proyecto.palabrasClave}</p>
              <h4 className="font-semibold mt-6">Fase Actual</h4>
              <p className="text-gray-600 mt-1">{proyecto.fase}</p>
              <h4 className="font-semibold mt-6">Estado del Proyecto</h4>
              <p className="text-green-600 font-medium">{proyecto.estado} ●</p>
            </div>
            <div>
              <p><strong>Categoría:</strong> {proyecto.categoria}</p>
              <p><strong>Institución:</strong> {proyecto.institucion}</p>
              <p><strong>Fecha registro:</strong> {proyecto.fechaRegistro}</p>
              <p><strong>Presupuesto:</strong> {proyecto.presupuesto}</p>
              <p><strong>Impacto:</strong> {proyecto.impacto}</p>
              <p><strong>Convocatoria:</strong> {proyecto.convocatoria}</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
