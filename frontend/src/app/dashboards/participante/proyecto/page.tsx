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
  titulo: string;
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
  correo: string;
}

interface Convocatoria {
  id: number;
  nombre: string;
  modalidad: string;
  estado: string;
}

interface Institucion {
  id: number;
  nombre: string;
}

export default function ProyectoParticipante() {
  const router = useRouter();
  const [user, setUser] = useState<UsuarioInfo | null>(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [activeTab, setActiveTab] = useState("Proyecto");
  const [proyecto, setProyecto] = useState<Proyecto | null>(null);
  const [formularioVisible, setFormularioVisible] = useState(false);
  const [nuevoProyecto, setNuevoProyecto] = useState<Partial<Proyecto>>({});
  const [instituciones, setInstituciones] = useState<Institucion[]>([]);
  const [convocatorias, setConvocatorias] = useState<Convocatoria[]>([]);
  const [mostrarFormularioEliminar, setMostrarFormularioEliminar] = useState(false);
  const [proyectosUsuario, setProyectosUsuario] = useState<Proyecto[]>([]);
  const [proyectoAEliminar, setProyectoAEliminar] = useState<string>("");
  const profileRef = useRef<HTMLDivElement>(null);
  const [proyectoExpandidoId, setProyectoExpandidoId] = useState<number | null>(null);
  const convocatoriasUsadas = proyectosUsuario.map((p) => p.convocatoria);
  const convocatoriasDisponibles = convocatorias.filter(
    (conv) => !convocatoriasUsadas.includes(conv.nombre)
  );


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
    if (!user) return;
  
    const proyectoCompleto = {
      ...nuevoProyecto,
      institucion: nuevoProyecto.institucion || "Sin institución",
      fechaRegistro: new Date().toLocaleDateString(),
      estado: convocatorias.find(c => c.nombre === nuevoProyecto.convocatoria)?.estado || "Sin estado",
      fase: "Local",
      correo: user?.correo || ""
    };
    
    try {
      const response = await fetch("http://localhost:8080/api/proyectos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(proyectoCompleto),
      });
    
      if (!response.ok) {
        const errorText = await response.text();
        console.error("Error status:", response.status);
        console.error("Error message:", errorText);
        throw new Error("Error al guardar el proyecto");
      }
    
      const proyectoGuardado = await response.json();
      setProyecto(proyectoGuardado);
      setProyectosUsuario([...proyectosUsuario, proyectoGuardado]);
      setFormularioVisible(false);
    } catch (error) {
      console.error("Error guardando proyecto:", error);
    }
  }
  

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

        fetch("http://localhost:8080/api/proyectos?correo=" + decoded.sub)
          .then((res) => res.json())
          .then((data) => setProyectosUsuario(data))
          .catch((err) => console.error("Error al cargar proyectos del usuario", err));
      } catch (err) {
        console.error("Token inválido", err);
        logout();
      }
    } else {
      logout();
    }

    fetch("http://localhost:8080/api/convocatorias")
      .then((res) => res.json())
      .then((data) => setConvocatorias(data))
      .catch((err) => console.error("Error al cargar convocatorias", err));

    fetch("http://localhost:8080/api/instituciones")
      .then((res) => res.json())
      .then((data) => setInstituciones(data))
      .catch((err) => console.error("Error al cargar instituciones", err));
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
          <button onClick={() => handleNavigate("Convocatorias", "/dashboards/participante/convocatorias")} className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Convocatorias" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"}`}>
            <ClipboardList size={20} /> Convocatorias
          </button>
        </nav>
      </aside>

      <main className="flex-1 p-10">
      <div className="flex items-center justify-end gap-4 mb-6 relative" ref={profileRef}>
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

        {proyectosUsuario.length === 0 && !formularioVisible && (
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
              <input type="text" placeholder="Titulo" className="border px-3 py-2 rounded" onChange={(e) => setNuevoProyecto({ ...nuevoProyecto, titulo: e.target.value })} />
              <input type="text" placeholder="Categoría" className="border px-3 py-2 rounded" onChange={(e) => setNuevoProyecto({ ...nuevoProyecto, categoria: e.target.value })} />
              <input type="text" placeholder="Impacto" className="border px-3 py-2 rounded" onChange={(e) => setNuevoProyecto({ ...nuevoProyecto, impacto: e.target.value })} />
              <input type="text" placeholder="Palabras Clave" className="border px-3 py-2 rounded" onChange={(e) => setNuevoProyecto({ ...nuevoProyecto, palabrasClave: e.target.value })} />
              <textarea placeholder="Resumen" className="col-span-2 border px-3 py-2 rounded h-40" onChange={(e) => setNuevoProyecto({ ...nuevoProyecto, resumen: e.target.value })} />
              <input type="text" placeholder="Presupuesto" className="border px-3 py-2 rounded" onChange={(e) => setNuevoProyecto({ ...nuevoProyecto, presupuesto: e.target.value })} />
              <select
                className="border px-3 py-2 rounded"
                onChange={(e) => {
                  const selectedId = parseInt(e.target.value);
                  const selectedConv = convocatoriasDisponibles.find(c => c.id === selectedId);
                  setNuevoProyecto({
                    ...nuevoProyecto,
                    convocatoria: selectedConv?.nombre || "",
                    modalidad: selectedConv?.modalidad || ""
                  });
                }}
              >
                <option value="">Selecciona una convocatoria</option>
                {convocatoriasDisponibles.map((conv) => (
                  <option key={conv.id} value={conv.id}>{conv.nombre}</option>
                ))}
              </select>

              <input type="text" placeholder="Modalidad" className="border px-3 py-2 rounded" value={nuevoProyecto.modalidad || ""} readOnly />
              <select className="border px-3 py-2 rounded"
                value={nuevoProyecto.institucion || ""}
                onChange={(e) => setNuevoProyecto({ ...nuevoProyecto, institucion: e.target.value })}
              >
              <option value="">Selecciona una institución</option>
              {instituciones.map((inst) => (
                  <option key={inst.id} value={inst.nombre}>{inst.nombre}</option>
              ))}
              </select>

            </div>
            <button onClick={handleGuardar} className="mt-6 w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600">
              Agregar
            </button>
          </div>
        )}

        {proyectosUsuario.length > 0 && !formularioVisible && (
          <>
            {/* Tarjetas de proyectos */}
            <div className="grid grid-cols-1 gap-6 mt-12">
              {proyectosUsuario.map((p) => (
                <div
                  key={p.id}
                  className="bg-white rounded-xl shadow-md p-6 border border-gray-200"
                >
                  <div className="grid grid-cols-2 gap-6 text-sm">
                    <div>
                      <h2 className="text-2xl font-bold text-[#0A2E5C] mb-4">{p.titulo}</h2>
                      <h3 className="font-semibold">Resumen del Proyecto</h3>
                      <p className="text-gray-700 mt-1">{p.resumen}</p>

                      <h4 className="font-semibold mt-4">Palabras Clave</h4>
                      <p className="text-gray-700 mt-1">{p.palabrasClave}</p>

                      <h4 className="font-semibold mt-4">Fase Actual</h4>
                      <p className="text-gray-700 mt-1">{p.fase}</p>

                      <h4 className="font-semibold mt-4">Estado del Proyecto</h4>
                      <p className="text-green-600 font-medium">{p.estado} ●</p>
                    </div>

                    <div>
                      <p><strong>Categoría:</strong> {p.categoria}</p>
                      <p><strong>Institución:</strong> {p.institucion}</p>
                      <p><strong>Fecha registro:</strong> {p.fechaRegistro}</p>
                      <p><strong>Presupuesto:</strong> {p.presupuesto}</p>
                      <p><strong>Impacto:</strong> {p.impacto}</p>
                      <p><strong>Convocatoria:</strong> {p.convocatoria}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Botones generales fuera de la tarjeta */}
            <div className="flex gap-4 mt-6">
              <button
                onClick={() => setFormularioVisible(true)}
                className="bg-blue-500 text-white px-5 py-2 rounded hover:bg-blue-600"
              >
                Agregar
              </button>
              <button
                onClick={() => setMostrarFormularioEliminar((prev) => !prev)}
                className="bg-red-500 text-white px-5 py-2 rounded hover:bg-red-600"
              >
                Eliminar proyecto
              </button>

            </div>
          </>
        )}



        {mostrarFormularioEliminar && (
          <div className="mt-4">
            <label className="block mb-2 text-sm text-gray-700">Selecciona el proyecto a eliminar:</label>
            <select
              className="border px-3 py-2 rounded w-full max-w-sm"
              onChange={(e) => setProyectoAEliminar(e.target.value)}
              value={proyectoAEliminar}
            >
              <option value="">-- Selecciona --</option>
              {proyectosUsuario.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.titulo}
                </option>
              ))}
            </select>

            <button
              onClick={async () => {
                if (!proyectoAEliminar) return alert("Selecciona un proyecto primero");
                const confirmar = confirm("¿Estás seguro de que deseas eliminar este proyecto?");
                if (confirmar) {
                  try {
                    const res = await fetch(`http://localhost:8080/api/proyectos/${proyectoAEliminar}`, {
                      method: "DELETE",
                    });

                    if (!res.ok) throw new Error("Error al eliminar el proyecto");

                    alert("Proyecto eliminado exitosamente");
                    setProyectoAEliminar("");
                    setMostrarFormularioEliminar(false);

                    // Recargar proyectos actualizados
                    const proyectosRes = await fetch(`http://localhost:8080/api/proyectos?correo=${user?.correo}`);
                    const proyectosActualizados = await proyectosRes.json();
                    setProyectosUsuario(proyectosActualizados);
                  } catch (err) {
                    console.error("Error eliminando proyecto:", err);
                    alert("Hubo un error al eliminar el proyecto.");
                  }
                }
              }}
              className="mt-3 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
            >
              Confirmar eliminación
            </button>
          </div>
        )}

      </main>
    </div>
  );
}

