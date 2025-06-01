"use client";

import Image from "next/image";
import {useRouter} from "next/navigation";
import {useRef} from "react";
import {jwtDecode} from "jwt-decode";
import {useState, useEffect} from "react";
import {
    User,
    Home,
    Pencil,
    Trash2,
    LogOut,
    BarChart2,
    ClipboardList,
    FileText,
    Users2,
    Settings,
    SlidersHorizontal,
    UserCircle,
} from "lucide-react";
import {motion} from "framer-motion";

interface Equipo {
    id: number;
    nombre: string;
    fecha_creacion: string;
    lider_id: number;
    institucion_id: number;
}

interface Integrante {
    id: number;
    nombre: string;
    email: string;
    rol: string;
    imagenUrl?: string;
}

export default function EquiposPage() {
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
    const [filtros, setFiltros] = useState({edadMin: "", edadMax: ""});
    const [showPopup, setShowPopup] = useState(false);
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const profileRef = useRef<HTMLDivElement>(null);
    const [user, setUser] = useState<UsuarioInfo | null>(null);
    const [activeTab, setActiveTab] = useState("Equipos");
    const [equipos, setEquipos] = useState<Equipo[]>([]);
    const [selectedEquipo, setSelectedEquipo] = useState<Equipo | null>(null);
    const [editandoNombre, setEditandoNombre] = useState(false);
    const [nuevoNombre, setNuevoNombre] = useState("");
    const [mensajeEdicion, setMensajeEdicion] = useState("");
    const [proyectosEquipo, setProyectosEquipo] = useState([]);
    const [paginaActual, setPaginaActual] = useState(1);
    const equiposPorPagina = 6;
    const indiceUltimo = paginaActual * equiposPorPagina;
    const indicePrimero = indiceUltimo - equiposPorPagina;
    const equiposFiltrados = equipos.filter((eq) => eq.nombre.toLowerCase().includes(search.toLowerCase()));
    const equiposPaginados = equiposFiltrados.slice(indicePrimero, indiceUltimo);
    const totalPaginas = Math.ceil(equiposFiltrados.length / equiposPorPagina);
    const [integrantesEquipo, setIntegrantesEquipo] = useState<Integrante[]>([]);
    const [integrantesCount, setIntegrantesCount] = useState<{[key: number]: number}>({});
    const [proyectosEquipos, setProyectosEquipos] = useState<{[key: number]: any}>({});

    const handlePagina = (nuevaPagina) => {
        if (nuevaPagina >= 1 && nuevaPagina <= totalPaginas) setPaginaActual(nuevaPagina);
    };

    const formatearFecha = (fecha: string) => {
        const fechaObj = new Date(fecha);
        return fechaObj.toLocaleDateString();
    };

    const fetchIntegrantesPorEquipo = async (equipoId: number) => {
        setIntegrantesEquipo([]); // Limpiar antes de cargar nuevos
        try {
            const response = await fetch(`http://localhost:8080/api/equipos/${equipoId}/integrantes-lista`);
            const data = await response.json();
            setIntegrantesEquipo(Array.isArray(data) ? data : []);
        } catch (error) {
            setIntegrantesEquipo([]);
        }
    };

    const fetchEquipos = async () => {
        try {
            const resEquipos = await fetch("http://localhost:8080/api/equipos");
            const dataEquipos = await resEquipos.json();
            setEquipos(dataEquipos);

            // Para integrantes
            const counts: {[key: number]: number} = {};
            // Para proyectos
            const proyectos: {[key: number]: any} = {};

            await Promise.all(
                dataEquipos.map(async (eq: Equipo) => {
                    // Integrantes
                    const resInt = await fetch(`http://localhost:8080/api/equipos/${eq.id}/integrantes`);
                    const dataInt = await resInt.json();
                    counts[eq.id] = Array.isArray(dataInt) ? dataInt.length : 0;

                    // Proyecto relacionado (ajusta endpoint si tuyo es diferente)
                    const resProy = await fetch(`http://localhost:8080/api/equipos/${eq.id}/proyectos-lista`);
                    if (resProy.ok) {
                        const dataProy = await resProy.json();
                        proyectos[eq.id] = dataProy;
                    } else {
                        proyectos[eq.id] = null;
                    }
                })
            );
            setIntegrantesCount(counts);
            setProyectosEquipos(proyectos);
        } catch (err) {
            console.error("Error al cargar equipos, integrantes o proyectos", err);
        } finally {
            setLoading(false);
        }
    };

    const desactivarEquipo = async (equipoId: number) => {
        try {
            const response = await fetch(`http://localhost:8080/api/equipos/${equipoId}/desactivar`, {
                method: "PUT",
            });

            if (response.ok) {
                alert("✅ Equipo desactivado correctamente");
                // Refrescar lista de equipos
                fetchEquipos();
                setSelectedEquipo(null); // Limpiar selección
            } else {
                const errorText = await response.text();
                alert("❌ Error al desactivar equipo: " + errorText);
            }
        } catch (error) {
            console.error("Error al desactivar equipo", error);
            alert("❌ Error del servidor");
        }
    };

    const editarNombreEquipo = async (equipoId: number, nuevoNombre: string) => {
        try {
            const response = await fetch(`http://localhost:8080/api/equipos/${equipoId}/editar-nombre`, {
                method: "PUT",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({nombre: nuevoNombre}),
            });

            if (response.ok) {
                alert("✅ Nombre del equipo actualizado");

                // Actualiza el nombre en la lista sin recargar todo
                setEquipos((prev) => prev.map((eq) => (eq.id === equipoId ? {...eq, nombre: nuevoNombre} : eq)));

                // Actualiza el equipo seleccionado si está abierto en el perfil lateral
                if (selectedEquipo && selectedEquipo.id === equipoId) {
                    setSelectedEquipo({...selectedEquipo, nombre: nuevoNombre});
                }
            } else {
                const errorText = await response.text();
                alert("❌ Error al editar nombre: " + errorText);
            }
        } catch (error) {
            console.error("Error al editar nombre del equipo", error);
            alert("❌ Error del servidor");
        }
    };

    useEffect(() => {
        fetchEquipos();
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
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Inicio" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <Home size={18} /> Inicio
                    </button>

                    <button
                        onClick={() => handleNavigate("Jueces", "/dashboards/administrador/jueces")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Jueces" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <Users2 size={18} /> Jueces
                    </button>

                    <button
                        onClick={() => handleNavigate("Proyectos", "/dashboards/administrador/proyectos")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Proyectos" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <FileText size={18} /> Proyectos
                    </button>

                    <button
                        onClick={() => handleNavigate("Equipos", "/dashboards/administrador/equipos")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Equipos" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <Users2 size={18} /> Equipos
                    </button>

                    <button
                        onClick={() => handleNavigate("Convocatorias", "/dashboards/administrador/convocatorias")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Convocatorias" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <Settings size={18} /> Convocatorias
                    </button>

                    <button
                        onClick={() => handleNavigate("Estadisticas", "/dashboards/administrador/estadisticas")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Estadisticas" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <BarChart2 size={18} /> Estadísticas
                    </button>

                    <button
                        onClick={() => handleNavigate("Usuarios", "/dashboards/administrador/usuarios")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Usuarios" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <UserCircle size={18} /> Usuarios
                    </button>
                    <button
                        onClick={() => handleNavigate("Usuarios", "/dashboards/administrador/instituciones")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Instituciones" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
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
                                                headers: {"Content-Type": "application/json"},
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

                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-semibold text-[#2E2E2E]">
                        Equipos Registrados
                        <span className="ml-3 bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-bold">
                            {equiposFiltrados.length} registrados
                        </span>
                    </h2>
                </div>

                {/* Filtros */}
                <div className="flex items-center gap-4 mb-6">
                    <input
                        type="text"
                        placeholder="Buscar por nombre o correo"
                        className="border px-4 py-2 rounded w-80 shadow-sm"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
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
                    <div className="max-w-[1000px] w-2/3 flex flex-col">
                        {loading ? (
                            <p>Cargando equipos...</p>
                        ) : equiposPaginados.length === 0 ? (
                            <p className="text-gray-400 py-20 text-center">No hay equipos registrados</p>
                        ) : (
                            equiposPaginados.map((eq) => (
                                <motion.div
                                    key={eq.id}
                                    onClick={() => {
                                        setSelectedEquipo(eq);
                                        setIntegrantesEquipo([]); // Limpiar antes de pedir nuevos
                                        fetchIntegrantesPorEquipo(eq.id);
                                        // ya no llamas fetchProyectosPorEquipo
                                    }}
                                    whileHover={{
                                        scale: 1.03,
                                        boxShadow: "0 4px 24px 0 rgba(79,162,212,0.12)",
                                    }}
                                    className={`
          bg-white rounded-2xl border transition-all duration-200 cursor-pointer p-5 relative
          flex flex-col gap-2 mb-2
          ${selectedEquipo?.id === eq.id ? "border-[#4FA2D4] bg-[#f2faff]" : "border-gray-200"}
        `}
                                    style={{minHeight: "90px"}}
                                >
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-xl font-bold text-[#0A2E5C]">{eq.nombre}</span>
                                        <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs font-bold ml-2">
                                            {integrantesCount[eq.id] || 0} integrantes{" "}
                                        </span>
                                    </div>
                                    <div className="text-sm text-gray-500 flex flex-wrap gap-x-6">
                                        <span>
                                            <span className="font-semibold">Líder:</span> {eq.liderNombre}
                                        </span>
                                        <span>
                                            <span className="font-semibold">Institución:</span> {eq.institucionNombre}
                                        </span>
                                        <span>
                                            <span className="font-semibold">Creado:</span>{" "}
                                            {formatearFecha(eq.fechaCreacion)}
                                        </span>
                                    </div>
                                </motion.div>
                            ))
                        )}
                        {/* Paginación */}
                        {totalPaginas > 1 && (
                            <div className="flex justify-end gap-2 mt-6">
                                <button
                                    className="px-3 py-1 rounded bg-gray-200 text-gray-700 hover:bg-[#4FA2D4] hover:text-white transition"
                                    onClick={() => handlePagina(paginaActual - 1)}
                                    disabled={paginaActual === 1}
                                >
                                    Anterior
                                </button>
                                {[...Array(totalPaginas)].map((_, idx) => (
                                    <button
                                        key={idx}
                                        className={`px-3 py-1 rounded transition ${
                                            paginaActual === idx + 1
                                                ? "bg-[#4FA2D4] text-white"
                                                : "bg-gray-100 text-gray-700 hover:bg-[#eaf7ff]"
                                        }`}
                                        onClick={() => handlePagina(idx + 1)}
                                    >
                                        {idx + 1}
                                    </button>
                                ))}
                                <button
                                    className="px-3 py-1 rounded bg-gray-200 text-gray-700 hover:bg-[#4FA2D4] hover:text-white transition"
                                    onClick={() => handlePagina(paginaActual + 1)}
                                    disabled={paginaActual === totalPaginas}
                                >
                                    Siguiente
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Perfil lateral */}
                    <div className="w-1/3 bg-white shadow-md rounded-2xl p-8 text-base flex flex-col items-center">
                        {selectedEquipo ? (
                            <>
                                <div className="flex flex-col items-center mb-5">
                                    <div className="w-28 h-28 bg-gray-100 rounded-full flex items-center justify-center mb-3 shadow-inner">
                                        <Users2 size={48} className="text-[#4FA2D4]" />
                                    </div>
                                    <h2 className="text-2xl font-extrabold text-[#175A8B] text-center mb-2">
                                        {selectedEquipo.nombre}
                                    </h2>
                                    {!editandoNombre && (
                                        <button
                                            className="flex items-center gap-1 bg-[#4FA2D4] text-white px-3 py-1 rounded-full mt-2 hover:bg-[#2a7bbb] transition cursor-pointer"
                                            onClick={() => {
                                                setNuevoNombre(selectedEquipo.nombre);
                                                setEditandoNombre(true);
                                            }}
                                        >
                                            <Pencil size={16} /> Editar
                                        </button>
                                    )}
                                    {editandoNombre && (
                                        <div className="w-full mt-2 flex flex-col items-center">
                                            <input
                                                type="text"
                                                value={nuevoNombre}
                                                onChange={(e) => setNuevoNombre(e.target.value)}
                                                className="border px-2 py-1 rounded w-full mb-2"
                                            />
                                            {mensajeEdicion && (
                                                <p className="text-sm text-red-600 mb-2">{mensajeEdicion}</p>
                                            )}
                                            <div className="flex gap-2">
                                                <button
                                                    className="bg-green-600 text-white px-4 py-1 rounded hover:bg-green-700"
                                                    onClick={() => {
                                                        if (!nuevoNombre.trim()) {
                                                            setMensajeEdicion("❌ El nombre no puede estar vacío.");
                                                            return;
                                                        }
                                                        if (nuevoNombre.trim() === selectedEquipo.nombre) {
                                                            setMensajeEdicion("❌ El nombre es igual al actual.");
                                                            return;
                                                        }
                                                        editarNombreEquipo(selectedEquipo.id, nuevoNombre);
                                                        setEditandoNombre(false);
                                                        setMensajeEdicion(""); // Limpiar mensaje
                                                    }}
                                                >
                                                    Guardar
                                                </button>
                                                <button
                                                    className="bg-gray-400 text-white px-4 py-1 rounded hover:bg-gray-500"
                                                    onClick={() => {
                                                        setEditandoNombre(false);
                                                        setMensajeEdicion(""); // Limpiar mensaje
                                                    }}
                                                >
                                                    Cancelar
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="w-full mb-2">
                                    <div className="mb-1">
                                        <span className="font-bold text-[#0A2E5C]">Fecha de Creación:</span>{" "}
                                        <span className="text-[#333]">
                                            {formatearFecha(selectedEquipo.fechaCreacion)}
                                        </span>
                                    </div>
                                    <div className="mb-1">
                                        <span className="font-bold text-[#0A2E5C]">Líder:</span>{" "}
                                        <span className="text-[#333]">{selectedEquipo.liderNombre}</span>
                                    </div>
                                    <div>
                                        <span className="font-bold text-[#0A2E5C]">Institución:</span>{" "}
                                        <span className="text-[#333]">{selectedEquipo.institucionNombre}</span>
                                    </div>
                                </div>

                                <div className="w-full mt-4">
                                    <p className="font-bold text-[#0A2E5C] mb-1">Integrantes:</p>
                                    <ul className="list-disc list-inside text-sm text-gray-800 pl-4">
                                        {integrantesEquipo.length === 0 ? (
                                            <li className="text-gray-400">No hay integrantes registrados</li>
                                        ) : (
                                            integrantesEquipo.map((int) => (
                                                <li key={int.id} className="mb-1 flex items-center gap-2">
                                                    {int.imagenUrl && (
                                                        <img
                                                            src={int.imagenUrl}
                                                            alt="Foto"
                                                            className="w-7 h-7 rounded-full"
                                                        />
                                                    )}
                                                    <span className="font-semibold">{int.nombre}</span>
                                                    {int.rol === "LIDER" && (
                                                        <span className="ml-1 text-yellow-500" title="Líder del equipo">
                                                            👑
                                                        </span>
                                                    )}
                                                    <div className="text-gray-500 text-xs ml-1">{int.email}</div>
                                                </li>
                                            ))
                                        )}
                                    </ul>
                                </div>

                                <div className="w-full mt-6 mb-4">
                                    <p className="font-bold text-[#0A2E5C] mb-1">Proyecto del equipo:</p>
                                    {!selectedEquipo || !proyectosEquipos[selectedEquipo.id] ? (
                                        <p className="text-gray-500 text-sm">No hay proyecto registrado.</p>
                                    ) : (
                                        <div className="bg-[#F2FAFF] p-3 rounded-lg shadow-sm">
                                            <span className="font-semibold text-[#175A8B]">
                                                {proyectosEquipos[selectedEquipo.id].titulo}{" "}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <button
                                    className="mt-2 bg-red-600 text-white px-6 py-2 rounded-full font-bold text-base hover:bg-red-700 transition cursor-pointer"
                                    onClick={() => desactivarEquipo(selectedEquipo.id)}
                                >
                                    Desactivar equipo
                                </button>
                            </>
                        ) : (
                            <div className="flex flex-col justify-center items-center h-full w-full py-20">
                                <Users2 size={56} className="text-[#4FA2D4] mb-5" />
                                <p className="text-gray-500 text-center text-lg">
                                    Selecciona un equipo para ver detalles
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
