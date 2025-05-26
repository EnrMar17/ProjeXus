"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { jwtDecode } from "jwt-decode";
import { useState, useEffect } from "react";
import {
    User, Home,
    Pencil,
    Trash2,
    LogOut,
    BarChart2,
    ClipboardList,
    FileText,
    Users2, Settings,
    SlidersHorizontal,
    UserCircle,
} from "lucide-react";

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
    fase: {
        id: number;
        nombre: string;
    };
    correo: string;
}

interface Convocatoria {
    id: number;
    nombre: string;
    emisor: string;
    descripcion?: string;
    modalidad?: string;
    anioEdicion?: number;
    estado?: string;
    institucionOrganizadora?: string;
    correoContacto?: string;
    telefonoContacto?: string;
    fechaPublicacion?: string;
    fechaAperturaRegistro?: string;
    fechaCierreRegistro?: string;
    fechaInicioFase?: string;
    fechaCierreFase?: string;
    fechaInicioEvaluacion?: string;
    fechaCierreEvaluacion?: string;
    fechaPublicacionResultados?: string;
    fechaCierreOficial?: string;
    archivo?: File;
    faseNombre?: string;
    faseTipoId?: number;
}
interface Institucion {
    id: number;
    nombre: string;
}

export default function ProyectosPage() {
    const router = useRouter();

    const [usuarios, setUsuarios] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedUser, setSelectedUser] = useState(null);
    const [mostrarModal, setMostrarModal] = useState(false);
    const [nuevaContrasena, setNuevaContrasena] = useState("");
    const [confirmarContrasena, setConfirmarContrasena] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [search, setSearch] = useState("");
    const [ordenAsc, setOrdenAsc] = useState(true);
    const [filtros, setFiltros] = useState({ edadMin: "", edadMax: "" });
    const [showPopup, setShowPopup] = useState(false);
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const profileRef = useRef<HTMLDivElement>(null);
    const [user, setUser] = useState<UsuarioInfo | null>(null);
    const [activeTab, setActiveTab] = useState("Proyectos");
    const [proyectos, setProyectos] = useState<Proyecto[]>([]);
    const [selectedProject, setSelectedProject] = useState<Proyecto | null>(null);
    const [convocatorias, setConvocatorias] = useState<Convocatoria[]>([]);
    const [selectedConvocatoria, setSelectedConvocatoria] = useState("");


    const fetchProyectos = async () => {
        try {
            const res = await fetch("http://localhost:8080/api/proyectos");
            const data = await res.json();
            console.log("Proyectos recibidos:", data);
            setProyectos(data);
        } catch (err) {
            console.error("Error al cargar proyectos", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProyectos();
        fetchConvocatorias();
    }, []);

    const logout = () => {
        localStorage.removeItem("token");
        router.push("/login");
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
                });
            } catch (err) {
                console.error("Token inválido", err);
                logout();
            }
        } else {
            logout();
        }
    }, []);

    const calcularEstadoConvocatoria = (conv: Convocatoria): string => {
        if (!conv.fechaPublicacion || !conv.fechaCierreOficial) return "Sin estado";
        const hoy = new Date();
        const inicio = new Date(conv.fechaPublicacion);
        const cierre = new Date(conv.fechaCierreOficial);
        return hoy >= inicio && hoy <= cierre ? "Abierta" : "Cerrada";
    };

    const fetchConvocatorias = async () => {
        try {
            const res = await fetch("http://localhost:8080/api/convocatorias");
            const data = await res.json();
            const dataConEstado = data.map((conv: Convocatoria) => ({
                ...conv,
                estado: calcularEstadoConvocatoria(conv),
            }));
            setConvocatorias(dataConEstado);
        } catch (err) {
            console.error("❌ Error al obtener convocatorias:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleNavigate = (tab: string, path: string) => {
        setActiveTab(tab);
        router.push(path);
    };

    const usuariosFiltrados = usuarios
        .filter((user) => {
            const matchBusqueda =
                user.nombres.toLowerCase().includes(search.toLowerCase()) ||
                user.correo.toLowerCase().includes(search.toLowerCase());
            const matchEdadMin = filtros.edadMin ? user.edad >= parseInt(filtros.edadMin) : true;
            const matchEdadMax = filtros.edadMax ? user.edad <= parseInt(filtros.edadMax) : true;
            return matchBusqueda && matchEdadMin && matchEdadMax;
        })
        .sort((a, b) => (ordenAsc ? a.nombres.localeCompare(b.nombres) : b.nombres.localeCompare(a.nombres)));

    return (
        <div className="min-h-screen flex bg-[#fdfbfb] font-sans">
            {/* Sidebar */}
            <aside className="fixed top-0 left-0 w-60 h-screen bg-[#0A2E5C] text-white flex flex-col py-6 px-4 z-50">
                <div className="flex flex-col items-center mb-6">
                    <img src="/logo.png" alt="Logo" className="w-16 mt-2 mb-1" />
                    <h1 className="text-lg font-bold">ProjeXus</h1>
                </div>
                <nav className="flex flex-col space-y-2">
                    <button
                        onClick={() => handleNavigate("Inicio", "/dashboards/administrador")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Inicio" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                            }`}
                    >
                        <Home size={18} /> Inicio
                    </button>

                    <button
                        onClick={() => handleNavigate("Jueces", "/dashboards/administrador/jueces")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Jueces" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                            }`}
                    >
                        <Users2 size={18} /> Jueces
                    </button>

                    <button
                        onClick={() => handleNavigate("Proyectos", "/dashboards/administrador/proyectos")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Proyectos" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                            }`}
                    >
                        <FileText size={18} /> Proyectos
                    </button>

                    <button
                        onClick={() => handleNavigate("Equipos", "/dashboards/administrador/equipos")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Equipos" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                            }`}
                    >
                        <Users2 size={18} /> Equipos
                    </button>

                    <button
                        onClick={() => handleNavigate("Convocatorias", "/dashboards/administrador/convocatorias")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Convocatorias" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                            }`}
                    >
                        <Settings size={18} /> Convocatorias
                    </button>

                    <button
                        onClick={() => handleNavigate("Estadisticas", "/dashboards/administrador/estadisticas")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Estadisticas" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                            }`}
                    >
                        <BarChart2 size={18} /> Estadísticas
                    </button>

                    <button
                        onClick={() => handleNavigate("Usuarios", "/dashboards/administrador/usuarios")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Usuarios" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                            }`}
                    >
                        <UserCircle size={18} /> Usuarios
                    </button>
                    <button
                        onClick={() => handleNavigate("Usuarios", "/dashboards/administrador/instituciones")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Instituciones" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                            }`}
                    >
                        <UserCircle size={18} /> Instituciones
                    </button>
                </nav>
            </aside>

            {mostrarModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-2xl p-6 w-full max-w-md border border-gray-200">
                        <h3 className="text-lg font-semibold text-[#0A2E5C] mb-4">Modificar contraseña</h3>

                        <input
                            type="password"
                            placeholder="Nueva contraseña"
                            className="w-full border px-3 py-2 mb-3 rounded"
                            value={nuevaContrasena}
                            onChange={(e) => setNuevaContrasena(e.target.value)}
                        />
                        <input
                            type="password"
                            placeholder="Confirmar nueva contraseña"
                            className="w-full border px-3 py-2 mb-3 rounded"
                            value={confirmarContrasena}
                            onChange={(e) => setConfirmarContrasena(e.target.value)}
                        />
                        {mensaje && <p className="text-sm text-center mb-2 text-red-600">{mensaje}</p>}

                        <div className="flex justify-end gap-2 mt-4">
                            <button
                                onClick={() => setMostrarModal(false)}
                                className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={async () => {
                                    if (nuevaContrasena !== confirmarContrasena) {
                                        setMensaje("❌ Las contraseñas no coinciden");
                                        return;
                                    }

                                    try {
                                        const res = await fetch(
                                            `http://localhost:8080/api/usuarios/actualizarContraseña/${selectedUser.correo}`,
                                            {
                                                method: "PUT",
                                                headers: { "Content-Type": "application/json" },
                                                body: JSON.stringify({
                                                    nuevaContrasena: nuevaContrasena,
                                                }),
                                            }
                                        );

                                        if (res.ok) {
                                            setMensaje("✅ Contraseña actualizada correctamente");
                                            setMostrarModal(false);
                                        } else {
                                            const errorText = await res.text();
                                            setMensaje("❌ " + errorText);
                                        }
                                    } catch (err) {
                                        console.error("Error al actualizar contraseña", err);
                                        setMensaje("❌ Error de red");
                                    }
                                }}
                                className="px-4 py-2 bg-[#4FA2D4] text-white rounded hover:bg-[#3b90c3]"
                            >
                                Guardar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Contenido */}
            <main className="flex-1 p-10 relative ml-60">
                {/* Botón Usuario */}
                <div className="absolute top-6 right-6 z-20" ref={profileRef}>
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
                <h2 className="text-2xl font-semibold text-[#2E2E2E] mb-6">Proyectos Registrados</h2>

                {/* Filtros */}
                <div className="flex items-center gap-4 mb-6">
                    <input
                        type="text"
                        placeholder="Buscar por nombre o correo"
                        className="border px-4 py-2 rounded w-80 shadow-sm"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <select
                        className="border px-4 py-2 rounded shadow-sm"
                        value={selectedConvocatoria}
                        onChange={(e) => setSelectedConvocatoria(e.target.value)}
                    >
                        <option value="">Todas las convocatorias</option>
                        {convocatorias.map((conv) => (
                            <option key={conv.id} value={conv.nombre}>
                                {conv.nombre}
                            </option>
                        ))}
                    </select>

                    <button
                        className="flex items-center gap-2 bg-gray-200 text-gray-700 px-3 py-2 rounded hover:bg-gray-300"
                        onClick={() => setOrdenAsc(!ordenAsc)}
                    >
                        ↕ Ordenar
                    </button>
                    <button
                        className="flex items-center gap-2 bg-gray-200 text-gray-700 px-3 py-2 rounded hover:bg-gray-300"
                        onClick={() => setShowPopup(!showPopup)}
                    >
                        <SlidersHorizontal size={16} /> Filtros
                    </button>
                </div>


                {/* Tabla + Perfil */}
                <div className="flex gap-8">
                    {/* Tabla */}
                    <div className="max-w-[1000px] w-2/3 space-y-4">
                        {loading ? (
                            <p>Cargando proyectos...</p>
                        ) : (
                            proyectos
                                .filter((proy) =>
                                    selectedConvocatoria ? proy.convocatoria === selectedConvocatoria : true
                                )
                                .map((proy) => (
                                    <div
                                        key={proy.id}
                                        onClick={() => setSelectedProject(proy)}
                                        className={`bg-white border rounded-lg shadow-sm p-4 cursor-pointer transition duration-200 hover:shadow-md 
          ${selectedProject?.id === proy.id ? "ring-2 ring-[#4FA2D4]" : ""}`}
                                    >
                                        <h2 className="text-xl font-bold text-[#0A2E5C] mb-2">{proy.titulo}</h2>
                                        <div className="grid grid-cols-2 gap-y-1 text-sm text-gray-700">
                                            <p><span className="font-semibold text-[#0A2E5C]">Categoría:</span> {proy.categoria}</p>
                                            <p><span className="font-semibold text-[#0A2E5C]">Área:</span> {proy.area_conocimiento}</p>
                                            <p><span className="font-semibold text-[#0A2E5C]">Estado:</span> {proy.estado_proyecto}</p>
                                            <p><span className="font-semibold text-[#0A2E5C]">Institución:</span> {proy.institucion}</p>
                                            <p><span className="font-semibold text-[#0A2E5C]">Convocatoria:</span> {proy.convocatoria}</p>
                                        </div>
                                    </div>
                                ))
                        )}
                    </div>


                    {/* Perfil lateral */}
                    <div className="w-1/3 bg-white shadow-md rounded-lg p-6 text-sm">
                        {selectedProject ? (
                            <>
                                <div className="flex justify-center mb-4">
                                    <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center">
                                        <FileText size={36} className="text-gray-500" />
                                    </div>
                                </div>
                                <h2 className="text-xl font-bold text-[#0A2E5C] mb-2">{selectedProject.titulo}</h2>
                                <p><strong>ID:</strong> {selectedProject.id}</p>
                                <p><strong>Equipo:</strong> {selectedProject.equipo_id || "Sin equipo"}</p>
                                <p><strong>Correo:</strong> {selectedProject.correo}</p>
                                <p><strong>Convocatoria:</strong> {selectedProject.convocatoria}</p>
                                <p><strong>Fase:</strong> {selectedProject.fase?.nombre || "Sin fase registrada"}</p>
                                <p><strong>Estado:</strong> {selectedProject.estado}</p>
                                <p><strong>Resumen:</strong> {selectedProject.resumen}</p>
                                <p><strong>Palabras clave:</strong> {selectedProject.palabras_clave || "No especificado"}</p>
                                <p><strong>Metodología:</strong> {selectedProject.metodologia || "No especificada"}</p>
                                <p><strong>Impacto:</strong> {selectedProject.impacto || "No especificado"}</p>
                                <p><strong>Impacto social:</strong> {selectedProject.impacto_social || "No especificado"}</p>
                                <p><strong>Área de conocimiento:</strong> {selectedProject.area_conocimiento || "No especificada"}</p>
                                <p><strong>Institución:</strong> {selectedProject.institucion}</p>
                                <p><strong>Fecha de registro:</strong> {selectedProject.fecha_registro || "No registrada"}</p>
                            </>
                        ) : (
                            <p className="text-gray-500 text-center">Selecciona un proyecto para ver detalles</p>
                        )}
                    </div>

                </div>
            </main>
        </div>
    );
}
