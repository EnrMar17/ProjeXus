"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Home, ClipboardList, FileText, UserCircle, Bell, Settings } from "lucide-react";
import { jwtDecode } from "jwt-decode";

interface UsuarioInfo {
  correo: string;
  rol: string;
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
}

interface Proyecto {
  id: number;
  nombre: string;
  equipoId: number;
  lider: string;
  integrantes: number;
  categoria: string;
  resumen?: string;
  palabrasClave?: string;
  fase?: string;
  estado?: string;
  institucion?: string;
  fechaRegistro?: string;
  presupuesto?: string;
  impacto?: string;
  convocatoria?: string;
}

export default function ProyectosJuez() {
  const router = useRouter();
  const profileRef = useRef<HTMLDivElement>(null);

  const [proyectos, setProyectos] = useState<Proyecto[]>([]);
  const [proyectoSeleccionado, setProyectoSeleccionado] = useState<Proyecto | null>(null);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [comentario, setComentario] = useState("");
  const [user, setUser] = useState<UsuarioInfo | null>(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [activeTab, setActiveTab] = useState("Proyectos");

  const handleNavigate = (tab: string, path: string) => {
    setActiveTab(tab);
    router.push(path);
  };

  const logout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  const fetchProyectos = async () => {
    try {
      const res = await fetch("http://localhost:8080/api/proyectos");
      const data = await res.json();
      setProyectos(data);
    } catch (err) {
      console.error("Error al obtener proyectos:", err);
    }
  };

  useEffect(() => {
    fetchProyectos();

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
            className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Inicio" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
              }`}
          >
            <Home size={18} /> Inicio
          </button>

          <button
            onClick={() => handleNavigate("Proyectos", "/dashboards/juez/proyectos")}
            className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Proyectos" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
              }`}
          >
            <FileText size={18} /> Proyectos
          </button>

          <button
            onClick={() => handleNavigate("Evaluaciones", "/dashboards/juez/evaluaciones")}
            className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Evaluaciones" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
              }`}
          >
            <ClipboardList size={18} /> Evaluaciones
          </button>

          <button
            onClick={() => handleNavigate("Convocatorias", "/dashboards/juez/convocatorias")}
            className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Convocatorias" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
              }`}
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

        <h2 className="text-2xl font-bold text-[#2E2E2E] mb-6">Proyectos Asignados</h2>
        <div className="overflow-x-auto shadow-md rounded-lg">
          <table className="min-w-full border-separate border-spacing-y-2 text-left">
            <thead>
              <tr className="text-gray-700 font-semibold">
                <th className="px-4 py-2">Nombre</th>
                <th className="px-4 py-2">ID de Equipo</th>
                <th className="px-4 py-2">Líder de Equipo</th>
                <th className="px-4 py-2">No. Integrantes</th>
                <th className="px-4 py-2">Categoría</th>
                <th className="px-4 py-2">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {proyectos.map((p) => (
                <tr key={p.id} className="bg-[#e6f1fc] hover:bg-[#d2e8fb] transition">
                  <td className="px-4 py-2">{p.nombre}</td>
                  <td className="px-4 py-2">{p.equipoId}</td>
                  <td className="px-4 py-2">{p.lider}</td>
                  <td className="px-4 py-2">{p.integrantes}</td>
                  <td className="px-4 py-2">{p.categoria}</td>
                  <td className="px-4 py-2">
                    <button
                      className="bg-[#4FA2D4] hover:bg-[#3b90c3] text-white px-4 py-1 rounded"
                      onClick={() => {
                        setProyectoSeleccionado(p);
                        setMostrarModal(true);
                      }}
                    >
                      Ver
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {mostrarModal && proyectoSeleccionado && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-5xl relative">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">
                {proyectoSeleccionado.nombre}
              </h2>

              <div className="grid grid-cols-2 gap-6 text-sm text-gray-700">
                <div>
                  <h3 className="font-semibold">Resumen del Proyecto</h3>
                  <p className="text-gray-600 mt-1">{proyectoSeleccionado.resumen || "Sin resumen disponible"}</p>

                  <h4 className="font-semibold mt-6">Palabras Clave</h4>
                  <p className="text-gray-600 mt-1">{proyectoSeleccionado.palabrasClave || "—"}</p>

                  <h4 className="font-semibold mt-6">Fase Actual</h4>
                  <p className="text-gray-600 mt-1">{proyectoSeleccionado.fase || "—"}</p>

                  <h4 className="font-semibold mt-6">Estado del Proyecto</h4>
                  <p className="text-green-600 font-medium">{proyectoSeleccionado.estado || "Activo"} ●</p>
                </div>

                <div>
                  <p><strong>Categoría:</strong> {proyectoSeleccionado.categoria}</p>
                  <p><strong>Institución:</strong> {proyectoSeleccionado.institucion}</p>
                  <p><strong>Fecha registro:</strong> {proyectoSeleccionado.fechaRegistro}</p>
                  <p><strong>Presupuesto:</strong> {proyectoSeleccionado.presupuesto}</p>
                  <p><strong>Impacto:</strong> {proyectoSeleccionado.impacto}</p>
                  <p><strong>Convocatoria:</strong> {proyectoSeleccionado.convocatoria}</p>
                </div>
              </div>

              <div className="mt-8">
                <label className="block font-semibold mb-2">Comentario</label>
                <textarea
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                  placeholder="Escribe tu comentario aquí..."
                  className="w-full border rounded-md px-4 py-2 text-sm"
                  rows={4}
                />
              </div>

              <div className="mt-6 flex justify-end gap-2">
                <button
                  className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded"
                  onClick={() => {
                    setMostrarModal(false);
                    setComentario("");
                    setProyectoSeleccionado(null);
                  }}
                >
                  Cerrar
                </button>
                <button
                  className="bg-[#4FA2D4] hover:bg-[#3b90c3] text-white px-4 py-2 rounded"
                  onClick={() => {
                    console.log("Comentario enviado:", comentario);
                    setMostrarModal(false);
                    setComentario("");
                  }}
                >
                  Enviar comentario
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
