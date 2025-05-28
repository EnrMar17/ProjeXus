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
import jsPDF from "jspdf";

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
    const [filtros, setFiltros] = useState({edadMin: "", edadMax: ""});
    const [showPopup, setShowPopup] = useState(false);
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const profileRef = useRef<HTMLDivElement>(null);
    const [user, setUser] = useState<UsuarioInfo | null>(null);
    const [activeTab, setActiveTab] = useState("Proyectos");
    const [proyectos, setProyectos] = useState<Proyecto[]>([]);
    const [selectedProject, setSelectedProject] = useState<Proyecto | null>(null);
    const [convocatorias, setConvocatorias] = useState<Convocatoria[]>([]);
    const [selectedConvocatoria, setSelectedConvocatoria] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const projectsPerPage = 20;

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

    const handleDescargarPDF = (proyecto) => {
        const doc = new jsPDF();

        // Encabezado con fondo de color
        doc.setFillColor(79, 162, 212); // Color azul (#4FA2D4)
        doc.rect(0, 0, 210, 25, "F");
        doc.setFontSize(20);
        doc.setTextColor(255, 255, 255);
        doc.text("Reporte de Proyecto", 10, 17);

        // Título del proyecto
        doc.setFontSize(16);
        doc.setTextColor(34, 34, 59);
        doc.text(`Proyecto: ${proyecto.titulo || ""}`, 10, 35);

        // Línea divisoria
        doc.setDrawColor(200, 200, 200);
        doc.line(10, 38, 200, 38);

        // Datos generales con negrita para etiquetas
        doc.setFontSize(12);
        let y = 45;
        const label = (txt) => {
            doc.setFont(undefined, "bold");
            doc.text(txt, 10, y);
            doc.setFont(undefined, "normal");
        };

        label("ID:");
        doc.text(`${proyecto.id || ""}`, 50, y);
        y += 8;
        label("Convocatoria:");
        doc.text(`${proyecto.convocatoria?.nombre || ""}`, 50, y);
        y += 8;
        label("Correo:");
        doc.text(`${proyecto.correo || ""}`, 50, y);
        y += 8;
        label("Fase:");
        doc.text(`${proyecto.fase?.nombre || "Sin fase"}`, 50, y);
        y += 8;
        label("Estado:");
        doc.text(`${proyecto.estado || "En revisión"}`, 50, y);
        y += 8;
        label("Institución:");
        doc.text(`${proyecto.institucion || ""}`, 50, y);
        y += 8;
        label("Fecha registro:");
        doc.text(`${proyecto.fechaRegistro || proyecto.fecha_registro || ""}`, 50, y);
        y += 12;

        // Línea divisoria
        doc.setDrawColor(200, 200, 200);
        doc.line(10, y - 5, 200, y - 5);

        // Secciones de texto largo
        const longField = (title, value) => {
            doc.setFont(undefined, "bold");
            doc.text(title, 10, y);
            doc.setFont(undefined, "normal");
            y += 6;
            let lines = doc.splitTextToSize(value || "No especificado", 180);
            doc.text(lines, 10, y);
            y += lines.length * 5 + 4;
        };

        doc.setFontSize(12);
        longField("Resumen:", proyecto.resumen);
        longField("Palabras clave:", proyecto.palabras_clave);
        longField("Metodología:", proyecto.metodologia);
        longField("Impacto:", proyecto.impacto);
        longField("Impacto social:", proyecto.impacto_social);
        longField("Área de conocimiento:", proyecto.area_conocimiento);

        // (Opcional) Agrega una línea final
        doc.setDrawColor(79, 162, 212);
        doc.line(10, y + 5, 200, y + 5);

        // Guarda el PDF
        doc.save(`Proyecto_${proyecto.titulo || proyecto.id}.pdf`);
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

    // Aplica primero el filtro por búsqueda y convocatoria:
    const filteredProjects = proyectos.filter(
        (proy) =>
            (selectedConvocatoria ? String(proy.convocatoria?.id) === String(selectedConvocatoria) : true) &&
            (search
                ? proy.titulo.toLowerCase().includes(search.toLowerCase()) ||
                  proy.correo?.toLowerCase().includes(search.toLowerCase())
                : true)
    );

    // Paginación:
    const totalPages = Math.ceil(filteredProjects.length / projectsPerPage);
    const paginatedProjects = filteredProjects.slice(
        (currentPage - 1) * projectsPerPage,
        currentPage * projectsPerPage
    );

    const handleEliminarProyecto = async (id) => {
        if (window.confirm("¿Seguro que quieres eliminar este proyecto?")) {
            try {
                const res = await fetch(`http://localhost:8080/api/proyectos/${id}`, {
                    method: "DELETE",
                });
                if (res.ok) {
                    setProyectos((prev) => prev.filter((p) => p.id !== id));
                    // Si el proyecto eliminado estaba seleccionado, deselecciónalo
                    if (selectedProject?.id === id) setSelectedProject(null);
                } else {
                    alert("Error al eliminar el proyecto.");
                }
            } catch (err) {
                alert("Error de red al eliminar.");
            }
        }
    };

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
                <div className="mb-4 flex items-center gap-4">
                    <h2 className="text-2xl font-semibold text-[#2E2E2E]">Proyectos Registrados</h2>
                    <span className="bg-[#e6f4fa] text-[#4FA2D4] px-4 py-1 rounded-full font-semibold text-sm shadow">
                        {proyectos.length} registrados
                    </span>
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

                    <select
                        className="border px-4 py-2 rounded shadow-sm"
                        value={selectedConvocatoria}
                        onChange={(e) => setSelectedConvocatoria(e.target.value)}
                    >
                        <option value="">Todas las convocatorias</option>
                        {convocatorias.map((conv) => (
                            <option key={conv.id} value={conv.id}>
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
                        {/* Filtrado + paginación */}
                        {loading ? (
                            <p>Cargando proyectos...</p>
                        ) : (
                            <>
                                {paginatedProjects.map((proy) => (
                                    <motion.div
                                        key={proy.id}
                                        onClick={() => setSelectedProject(proy)}
                                        whileHover={{scale: 1.03, boxShadow: "0 4px 24px 0 rgba(79,162,212,0.09)"}}
                                        className={`
    bg-white rounded-2xl border-2 transition-all duration-200 cursor-pointer p-5
    ${selectedProject?.id === proy.id ? "border-[#4FA2D4] bg-[#f2faff]" : "border-gray-200"}
  `}
                                    >
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <span className="text-xl font-bold text-[#0A2E5C]">{proy.titulo}</span>
                                                <div className="text-sm text-gray-500">
                                                    <span className="font-semibold">Categoría:</span> {proy.categoria}
                                                    <span className="ml-4 font-semibold">Convocatoria:</span>{" "}
                                                    {proy.convocatoria?.nombre}
                                                    <div>
                                                        <span className="font-semibold">Institución:</span>{" "}
                                                        {proy.institucion}
                                                    </div>
                                                </div>
                                                <div className="text-xs text-gray-400 truncate max-w-[420px]">
                                                    {proy.resumen}
                                                </div>
                                            </div>
                                            <div className="flex flex-row items-center gap-2 min-w-[115px]">
                                                {/* Badge de estado */}
                                                <span
                                                    className={`
          px-3 py-1 text-xs rounded-full font-semibold
          ${
              proy.estado === "Aceptado"
                  ? "bg-green-100 text-green-600"
                  : proy.estado === "Rechazado"
                  ? "bg-red-100 text-red-600"
                  : "bg-yellow-100 text-yellow-700"
          }
        `}
                                                >
                                                    {proy.estado || "En revisión"}
                                                </span>
                                                {/* Botón eliminar */}
                                                <button
                                                    title="Eliminar proyecto"
                                                    className="text-red-500 hover:text-red-700 transition cursor-pointer transform hover:scale-110"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleEliminarProyecto(proy.id);
                                                    }}
                                                >
                                                    <Trash2 size={20} />
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}

                                {/* PAGINADOR ABAJO */}
                                {totalPages > 1 && (
                                    <div className="flex justify-center items-center gap-2 mt-4">
                                        <button
                                            disabled={currentPage === 1}
                                            className={`px-3 py-1 rounded ${
                                                currentPage === 1
                                                    ? "bg-gray-200 text-gray-400"
                                                    : "bg-[#4FA2D4] text-white hover:bg-[#3791bd]"
                                            }`}
                                            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                                        >
                                            Anterior
                                        </button>
                                        {Array.from({length: totalPages}, (_, idx) => (
                                            <button
                                                key={idx}
                                                className={`px-3 py-1 rounded ${
                                                    currentPage === idx + 1
                                                        ? "bg-[#4FA2D4] text-white"
                                                        : "bg-gray-200 text-gray-700 hover:bg-[#b9e2fa]"
                                                }`}
                                                onClick={() => setCurrentPage(idx + 1)}
                                            >
                                                {idx + 1}
                                            </button>
                                        ))}
                                        <button
                                            disabled={currentPage === totalPages}
                                            className={`px-3 py-1 rounded ${
                                                currentPage === totalPages
                                                    ? "bg-gray-200 text-gray-400"
                                                    : "bg-[#4FA2D4] text-white hover:bg-[#3791bd]"
                                            }`}
                                            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                                        >
                                            Siguiente
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                    {/* Perfil lateral */}
                    <div className="w-1/3 bg-white shadow-md rounded-lg p-6 text-sm overflow-y-auto max-h-[70vh]">
                        {selectedProject ? (
                            <>
                                <div className="flex flex-col items-center mb-4">
                                    <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-2">
                                        <FileText size={36} className="text-[#4FA2D4]" />
                                    </div>
                                    <h2 className="text-xl font-bold text-[#0A2E5C] text-center">
                                        {selectedProject.titulo}
                                    </h2>
                                    <span className="text-xs text-gray-400">{selectedProject.area_conocimiento}</span>
                                </div>
                                <div className="grid grid-cols-2 gap-x-6 gap-y-2 mb-3">
                                    <div>
                                        <b>Convocatoria:</b> {selectedProject.convocatoria?.nombre}
                                    </div>
                                    <div>
                                        <b>Correo:</b>{" "}
                                        <span
                                            className="text-blue-700 underline cursor-pointer"
                                            onClick={() => navigator.clipboard.writeText(selectedProject.correo)}
                                        >
                                            {selectedProject.correo}
                                        </span>
                                    </div>
                                    <div>
                                        <b>Fase:</b> {selectedProject.fase?.nombre || "Sin fase"}
                                    </div>
                                    <div>
                                        <b>Estado:</b>{" "}
                                        <span className="font-semibold">{selectedProject.estado || "En revisión"}</span>
                                    </div>
                                    <div>
                                        <b>Institución:</b> {selectedProject.institucion}
                                    </div>
                                    <div>
                                        <b>Fecha registro:</b>{" "}
                                        {selectedProject.fechaRegistro ||
                                            selectedProject.fecha_registro ||
                                            "No registrada"}
                                    </div>
                                </div>
                                <div className="mb-3">
                                    <b>Resumen:</b>
                                    <p className="text-gray-700 text-justify">{selectedProject.resumen}</p>
                                </div>
                                <div className="mb-2">
                                    <b>Palabras clave:</b>{" "}
                                    <span>{selectedProject.palabras_clave || "No especificadas"}</span>
                                </div>
                                <div className="mb-2">
                                    <b>Metodología:</b> <span>{selectedProject.metodologia || "No especificada"}</span>
                                </div>
                                <div className="mb-2">
                                    <b>Impacto:</b> <span>{selectedProject.impacto || "No especificado"}</span>
                                </div>
                                <div className="mb-2">
                                    <b>Impacto social:</b>{" "}
                                    <span>{selectedProject.impacto_social || "No especificado"}</span>
                                </div>
                                {/* Acciones rápidas */}
                                <div className="flex gap-4 mt-6">
                                    <button
                                        className="bg-[#4FA2D4] text-white rounded-md px-4 py-2 text-sm font-semibold shadow hover:bg-[#338cc1] transition cursor-pointer"
                                        onClick={() => handleDescargarPDF(selectedProject)}
                                        title="Descargar PDF del proyecto"
                                    >
                                        Descargar PDF
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="text-gray-500 text-center">Selecciona un proyecto para ver detalles</div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
