"use client";

import Image from "next/image";
import {useRouter} from "next/navigation";
import {useRef} from "react";
import {useState, useEffect} from "react";
import {jwtDecode} from "jwt-decode";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

import {
    User,
    Pencil,
    Trash2,
    LogOut,
    Bell,
    BarChart2,
    ClipboardList,
    Home,
    Users,
    Settings,
    FileText,
    Users2,
    SlidersHorizontal,
    UserCircle,
} from "lucide-react";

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
}

export default function ConcocatoriasPage() {
    const router = useRouter();
    const calcularEstadoConvocatoria = (conv: Convocatoria): string => {
        if (!conv.fechaPublicacion || !conv.fechaCierreOficial) return "Sin estado";

        const hoy = new Date();
        const inicio = new Date(conv.fechaPublicacion);
        const cierre = new Date(conv.fechaCierreOficial);

        if (hoy >= inicio && hoy <= cierre) {
            return "Abierta";
        } else {
            return "Cerrada";
        }
    };

    const [convocatorias, setConvocatorias] = useState<Convocatoria[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedConvocatoria, setSelectedConvocatoria] = useState<Convocatoria | null>(null);
    const [search, setSearch] = useState("");
    const [ordenAsc, setOrdenAsc] = useState(true);
    const [filtros, setFiltros] = useState({
        modalidad: "",
        estado: "",
        anioEdicion: "",
    });
    const [showPopup, setShowPopup] = useState(false);
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const profileRef = useRef<HTMLDivElement>(null);
    const [user, setUser] = useState<UsuarioInfo | null>(null);
    const [activeTab, setActiveTab] = useState("Convocatorias");
    const [mostrarModalAgregar, setMostrarModalAgregar] = useState(false);
    const [nuevaConvocatoria, setNuevaConvocatoria] = useState<Partial<Convocatoria>>({});
    const [mensajeError, setMensajeError] = useState("");
    const [modoEdicion, setModoEdicion] = useState(false);
    const [fechaPublicacion, setFechaPublicacion] = useState<Date | null>(null);
    const [fechaAperturaRegistro, setFechaAperturaRegistro] = useState<Date | null>(null);
    const [fechaCierreRegistro, setFechaCierreRegistro] = useState<Date | null>(null);
    const [fechaInicioFase, setFechaInicioFase] = useState<Date | null>(null);
    const [fechaCierreFase, setFechaCierreFase] = useState<Date | null>(null);
    const [fechaInicioEvaluacion, setFechaInicioEvaluacion] = useState<Date | null>(null);
    const [fechaCierreEvaluacion, setFechaCierreEvaluacion] = useState<Date | null>(null);
    const [fechaPublicacionResultados, setFechaPublicacionResultados] = useState<Date | null>(null);
    const [fechaCierreOficial, setFechaCierreOficial] = useState<Date | null>(null);
    const [archivoPDF, setArchivoPDF] = useState<File | null>(null);
    const [vistaPreviaPDF, setVistaPreviaPDF] = useState<string | null>(null);
    const [inscritosPorConvocatoria, setInscritosPorConvocatoria] = useState<{[key: number]: number}>({});
    const [usuariosInscritos, setUsuariosInscritos] = useState<any[]>([]);
    const [mostrarUsuarios, setMostrarUsuarios] = useState(false);

    const validarFechas = () => {
        if (fechaPublicacion && fechaCierreOficial && fechaCierreOficial < fechaPublicacion) {
            setMensajeError("❌ La fecha de fin no puede ser anterior a la fecha de inicio.");
            return false;
        }
        return true;
    };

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
    

    const fetchConvocatorias = async () => {
        try {
            const res = await fetch("http://localhost:8080/api/convocatorias");
            const data = await res.json();

            const dataConEstado = data.map((conv: Convocatoria) => ({
                ...conv,
                estado: calcularEstadoConvocatoria(conv),
            }));
            setConvocatorias(dataConEstado);

            const conteos: {[key: number]: number} = {};

            await Promise.all(
                dataConEstado.map(async (conv) => {
                    try {
                        const res = await fetch(`http://localhost:8080/api/convocatorias/${conv.id}/inscritos/count`);
                        const json = await res.json();
                        conteos[conv.id] = json.count;
                    } catch (e) {
                        conteos[conv.id] = 0;
                    }
                })
            );

            setInscritosPorConvocatoria(conteos);
        } catch (err) {
            console.error("❌ Error al obtener convocatorias:", err);
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchConvocatorias();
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
    const convocatoriasFiltradas = convocatorias
    .filter((conv) => {
        const matchBusqueda =
            conv.nombre.toLowerCase().includes(search.toLowerCase()) ||
            conv.emisor.toLowerCase().includes(search.toLowerCase());

        const matchModalidad = filtros.modalidad
            ? conv.modalidad?.toLowerCase().includes(filtros.modalidad.toLowerCase())
            : true;

        const matchEstado = filtros.estado ? conv.estado?.toLowerCase().includes(filtros.estado.toLowerCase()) : true;

        const matchAnio = filtros.anioEdicion ? conv.anioEdicion === parseInt(filtros.anioEdicion) : true;
        return matchBusqueda && matchModalidad && matchEstado && matchAnio;
    })
    .sort((a, b) => (ordenAsc ? a.nombre.localeCompare(b.nombre) : b.nombre.localeCompare(a.nombre)));

    return (
        <div className="min-h-screen flex bg-[#fdfbfb] font-sans">
            {/* Sidebar */}
            <aside className="w-60 bg-[#0A2E5C] text-white flex flex-col py-6 px-4">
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

            {/* Contenido */}
            <main className="flex-1 p-10 relative">
                {/* Botón Usuario */}
                <div className="flex justify-end mb-4 relative" ref={profileRef}>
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
                <h2 className="text-2xl font-semibold text-[#2E2E2E] mb-6">Convocatorias Registradas</h2>

                {/* Filtros */}
                <div className="flex items-center gap-4 mb-6">
                    <input
                        type="text"
                        placeholder="Buscar por nombre o emisor"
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

                {showPopup && (
                    <div className="bg-white p-5 shadow-lg rounded-md w-72 mb-6 border border-gray-200">
                        <h3 className="text-md font-semibold text-[#0A2E5C] mb-4">Filtros</h3>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Modalidad:</label>
                            <input
                                type="text"
                                className="border px-3 py-1 rounded w-full"
                                value={filtros.modalidad}
                                onChange={(e) => setFiltros({...filtros, modalidad: e.target.value})}
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Estado:</label>
                            <input
                                type="text"
                                className="border px-3 py-1 rounded w-full"
                                value={filtros.estado}
                                onChange={(e) => setFiltros({...filtros, estado: e.target.value})}
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Año de edición:</label>
                            <input
                                type="number"
                                className="border px-3 py-1 rounded w-full"
                                value={filtros.anioEdicion}
                                onChange={(e) => setFiltros({...filtros, anioEdicion: e.target.value})}
                            />
                        </div>
                        <div className="flex justify-end">
                            <button
                                onClick={() => setFiltros({modalidad: "", estado: "", anioEdicion: ""})}
                                className="text-sm text-[#4FA2D4] hover:underline"
                            >
                                Limpiar filtros
                            </button>
                        </div>
                    </div>
                )}

                {/* Tabla + Perfil */}
                <div className="flex gap-8">
                    {/* Tabla */}
                    <div className="max-w-[1000px] w-2/3">
                        {loading ? (
                            <p>Cargando usuarios...</p>
                        ) : (
                            <table className="min-w-full border-separate border-spacing-y-2 text-left">
                                <thead>
                                    <tr className="text-[#2E2E2E] font-semibold text-sm">
                                        <th className="px-4 py-2">Nombre</th>
                                        <th className="px-4 py-2">ID de Convocatoria</th>
                                        <th className="px-4 py-2">Emisor</th>
                                        <th className="px-4 py-2">Fechas</th>
                                        <th className="px-4 py-2">Inscritos</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {convocatoriasFiltradas.map((convocatoria) => (
                                        <tr
                                            key={convocatoria.id}
                                            className="bg-[#e6f1fc] hover:bg-[#d2e8fb] cursor-pointer"
                                            onClick={async () => {
                                                setSelectedConvocatoria(convocatoria);
                                                setMostrarUsuarios(false);

                                                try {
                                                    const res = await fetch(
                                                        `http://localhost:8080/api/convocatorias/${convocatoria.id}/inscritos`,
                                                        {
                                                            headers: {
                                                                Authorization: `Bearer ${localStorage.getItem(
                                                                    "token"
                                                                )}`,
                                                            },
                                                        }
                                                    );
                                                    const data = await res.json();
                                                    setUsuariosInscritos(data);
                                                } catch (e) {
                                                    console.error("❌ Error al obtener usuarios inscritos");
                                                    setUsuariosInscritos([]);
                                                }
                                            }}
                                        >
                                            <td className="px-4 py-2">{convocatoria.nombre}</td>
                                            <td className="px-4 py-2">{convocatoria.id}</td>
                                            <td className="px-4 py-2">{convocatoria.emisor}</td>
                                            <td className="px-4 py-2">
                                                {convocatoria.fechaPublicacion} – {convocatoria.fechaCierreOficial}
                                            </td>
                                            <td className="px-4 py-2">
                                                {inscritosPorConvocatoria[convocatoria.id] ?? "Cargando..."}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>

                    {/* Perfil lateral */}
                    {selectedConvocatoria && (
                        <div className="mt-10 bg-white rounded-lg shadow-md p-6 w-full max-w-3xl mx-auto border border-gray-200">
                            <h3 className="text-xl font-semibold text-[#0A2E5C] mb-4">Detalles de la Convocatoria</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-700">
                                <div>
                                    <strong>Nombre:</strong> {selectedConvocatoria.nombre}
                                </div>
                                <div>
                                    <strong>ID:</strong> {selectedConvocatoria.id}
                                </div>
                                <div>
                                    <strong>Emisor:</strong> {selectedConvocatoria.emisor}
                                </div>
                                <div>
                                    <strong>Fechas:</strong> {selectedConvocatoria.fechaPublicacion} –{" "}
                                    {selectedConvocatoria.fechaCierreOficial}
                                </div>
                                {selectedConvocatoria.anioEdicion && (
                                    <div>
                                        <strong>Año de edición:</strong> {selectedConvocatoria.anioEdicion}
                                    </div>
                                )}
                                <div>
                                    <strong>Estado:</strong> {calcularEstadoConvocatoria(selectedConvocatoria)}
                                </div>
                                <div className="col-span-2 mt-2">
                                    <strong>Total inscritos:</strong>{" "}
                                    {inscritosPorConvocatoria[selectedConvocatoria.id] ?? "Cargando..."}
                                </div>

                                {mostrarUsuarios && usuariosInscritos.length > 0 && (
                                    <div className="col-span-2 mt-2">
                                        <h4 className="font-semibold text-[#0A2E5C] mb-2">Usuarios Inscritos</h4>
                                        <ul className="text-sm list-disc list-inside text-gray-700 space-y-1 max-h-60 overflow-y-auto">
                                            {usuariosInscritos.map((u, index) => (
                                                <li key={index}>
                                                    {u.nombres} {u.apellidoPaterno} {u.apellidoMaterno} – {u.correo}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                                {selectedConvocatoria.institucionOrganizadora && (
                                    <div>
                                        <strong>Institución organizadora:</strong>{" "}
                                        {selectedConvocatoria.institucionOrganizadora}
                                    </div>
                                )}
                                {selectedConvocatoria.modalidad && (
                                    <div>
                                        <strong>Modalidad:</strong> {selectedConvocatoria.modalidad}
                                    </div>
                                )}
                                {selectedConvocatoria.descripcion && (
                                    <div className="col-span-2">
                                        <strong>Descripción:</strong> {selectedConvocatoria.descripcion}
                                    </div>
                                )}
                                {(selectedConvocatoria.correoContacto || selectedConvocatoria.telefonoContacto) && (
                                    <div className="col-span-2 mt-4">
                                        <h4 className="font-semibold text-[#0A2E5C] mb-2">Contacto</h4>
                                        {selectedConvocatoria.correoContacto && (
                                            <p>
                                                <strong>Correo:</strong> {selectedConvocatoria.correoContacto}
                                            </p>
                                        )}
                                        {selectedConvocatoria.telefonoContacto && (
                                            <p>
                                                <strong>Teléfono:</strong> {selectedConvocatoria.telefonoContacto}
                                            </p>
                                        )}
                                    </div>
                                )}

                                {(selectedConvocatoria.fechaPublicacion ||
                                    selectedConvocatoria.fechaAperturaRegistro ||
                                    selectedConvocatoria.fechaCierreRegistro ||
                                    selectedConvocatoria.fechaInicioFase ||
                                    selectedConvocatoria.fechaCierreFase ||
                                    selectedConvocatoria.fechaInicioEvaluacion ||
                                    selectedConvocatoria.fechaCierreEvaluacion ||
                                    selectedConvocatoria.fechaPublicacionResultados ||
                                    selectedConvocatoria.fechaCierreOficial) && (
                                    <div className="col-span-2 mt-4">
                                        <h4 className="font-semibold text-[#0A2E5C] mb-2">Fechas Adicionales</h4>
                                        <ul className="text-sm space-y-1 text-gray-700">
                                            {selectedConvocatoria.fechaPublicacion && (
                                                <li>
                                                    <strong>Publicación:</strong>{" "}
                                                    {selectedConvocatoria.fechaPublicacion}
                                                </li>
                                            )}
                                            {selectedConvocatoria.fechaAperturaRegistro && (
                                                <li>
                                                    <strong>Apertura del Registro:</strong>{" "}
                                                    {selectedConvocatoria.fechaAperturaRegistro}
                                                </li>
                                            )}
                                            {selectedConvocatoria.fechaCierreRegistro && (
                                                <li>
                                                    <strong>Cierre del Registro:</strong>{" "}
                                                    {selectedConvocatoria.fechaCierreRegistro}
                                                </li>
                                            )}
                                            {selectedConvocatoria.fechaInicioFase && (
                                                <li>
                                                    <strong>Inicio de Fase:</strong>{" "}
                                                    {selectedConvocatoria.fechaInicioFase}
                                                </li>
                                            )}
                                            {selectedConvocatoria.fechaCierreFase && (
                                                <li>
                                                    <strong>Cierre de Fase:</strong>{" "}
                                                    {selectedConvocatoria.fechaCierreFase}
                                                </li>
                                            )}
                                            {selectedConvocatoria.fechaInicioEvaluacion && (
                                                <li>
                                                    <strong>Inicio de Evaluación:</strong>{" "}
                                                    {selectedConvocatoria.fechaInicioEvaluacion}
                                                </li>
                                            )}
                                            {selectedConvocatoria.fechaCierreEvaluacion && (
                                                <li>
                                                    <strong>Cierre de Evaluación:</strong>{" "}
                                                    {selectedConvocatoria.fechaCierreEvaluacion}
                                                </li>
                                            )}
                                            {selectedConvocatoria.fechaPublicacionResultados && (
                                                <li>
                                                    <strong>Publicación de Resultados:</strong>{" "}
                                                    {selectedConvocatoria.fechaPublicacionResultados}
                                                </li>
                                            )}
                                            {selectedConvocatoria.fechaCierreOficial && (
                                                <li>
                                                    <strong>Cierre Oficial:</strong>{" "}
                                                    {selectedConvocatoria.fechaCierreOficial}
                                                </li>
                                            )}
                                            {selectedConvocatoria.archivoPdfUrl && (
                                                <div className="col-span-2 mt-4">
                                                    <h4 className="font-semibold text-[#0A2E5C] mb-2">Archivo PDF</h4>
                                                    <iframe
                                                        src={selectedConvocatoria.archivoPdfUrl}
                                                        title="PDF de convocatoria"
                                                        width="100%"
                                                        height="400px"
                                                        className="border rounded"
                                                    />
                                                    <a
                                                        href={selectedConvocatoria.archivoPdfUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-blue-500 underline mt-2 block"
                                                    >
                                                        Descargar PDF
                                                    </a>
                                                </div>
                                            )}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                    {mostrarModalAgregar && (
                        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
                            <div className="bg-white rounded-lg shadow-2xl p-6 w-full max-w-3xl border border-gray-200 overflow-y-auto max-h-[90vh]">
                                <h3 className="text-lg font-semibold text-[#0A2E5C] mb-4">
                                    {modoEdicion ? "Modificar Convocatoria" : "Agregar Convocatoria"}
                                </h3>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <input
                                        type="text"
                                        placeholder="Nombre"
                                        className="w-full border px-3 py-2 rounded col-span-2"
                                        value={nuevaConvocatoria.nombre || ""}
                                        onChange={(e) =>
                                            setNuevaConvocatoria({...nuevaConvocatoria, nombre: e.target.value})
                                        }
                                    />
                                    <input
                                        type="text"
                                        placeholder="Emisor"
                                        className="w-full border px-3 py-2 rounded col-span-2"
                                        value={nuevaConvocatoria.emisor || ""}
                                        onChange={(e) =>
                                            setNuevaConvocatoria({...nuevaConvocatoria, emisor: e.target.value})
                                        }
                                    />
                                    <input
                                        type="text"
                                        placeholder="Modalidad"
                                        className="w-full border px-3 py-2 rounded col-span-2"
                                        value={nuevaConvocatoria.modalidad || ""}
                                        onChange={(e) =>
                                            setNuevaConvocatoria({...nuevaConvocatoria, modalidad: e.target.value})
                                        }
                                    />
                                    <input
                                        type="text"
                                        placeholder="Estado"
                                        className="w-full border px-3 py-2 rounded col-span-2"
                                        value={nuevaConvocatoria.estado || ""}
                                        onChange={(e) =>
                                            setNuevaConvocatoria({...nuevaConvocatoria, estado: e.target.value})
                                        }
                                    />
                                    <input
                                        type="number"
                                        placeholder="Año de edición"
                                        className="w-full border px-3 py-2 rounded col-span-2"
                                        value={nuevaConvocatoria.anioEdicion || ""}
                                        onChange={(e) =>
                                            setNuevaConvocatoria({
                                                ...nuevaConvocatoria,
                                                anioEdicion: parseInt(e.target.value),
                                            })
                                        }
                                    />
                                    <textarea
                                        placeholder="Descripción"
                                        className="w-full border px-3 py-2 rounded col-span-2"
                                        value={nuevaConvocatoria.descripcion || ""}
                                        onChange={(e) =>
                                            setNuevaConvocatoria({...nuevaConvocatoria, descripcion: e.target.value})
                                        }
                                    />
                                    <input
                                        type="email"
                                        placeholder="Correo de contacto"
                                        className="w-full border px-3 py-2 rounded col-span-2"
                                        value={nuevaConvocatoria.correoContacto || ""}
                                        onChange={(e) =>
                                            setNuevaConvocatoria({...nuevaConvocatoria, correoContacto: e.target.value})
                                        }
                                    />
                                    <input
                                        type="text"
                                        placeholder="Teléfono de contacto"
                                        className="w-full border px-3 py-2 rounded col-span-2"
                                        value={nuevaConvocatoria.telefonoContacto || ""}
                                        onChange={(e) =>
                                            setNuevaConvocatoria({
                                                ...nuevaConvocatoria,
                                                telefonoContacto: e.target.value,
                                            })
                                        }
                                    />
                                </div>
                                <h4 className="text-sm font-semibold text-[#0A2E5C] col-span-2 mt-4">
                                    Fechas Adicionales
                                </h4>

                                <div className="grid grid-cols-2 gap-4 col-span-2 mt-2">
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">Fecha de Publicación</label>
                                        <DatePicker
                                            selected={fechaPublicacion}
                                            onChange={setFechaPublicacion}
                                            className="w-full border px-3 py-2 rounded"
                                            dateFormat="dd/MM/yyyy"
                                            placeholderText="dd/mm/aaaa"
                                            minDate={fechaPublicacion || new Date()}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">
                                            Fecha de Apertura del Registro
                                        </label>
                                        <DatePicker
                                            selected={fechaAperturaRegistro}
                                            onChange={setFechaAperturaRegistro}
                                            className="w-full border px-3 py-2 rounded"
                                            dateFormat="dd/MM/yyyy"
                                            placeholderText="dd/mm/aaaa"
                                            minDate={fechaPublicacion || new Date()}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">
                                            Fecha de Cierre del Registro
                                        </label>
                                        <DatePicker
                                            selected={fechaCierreRegistro}
                                            onChange={setFechaCierreRegistro}
                                            className="w-full border px-3 py-2 rounded"
                                            dateFormat="dd/MM/yyyy"
                                            placeholderText="dd/mm/aaaa"
                                            minDate={fechaAperturaRegistro || new Date()}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">
                                            Fecha de Inicio de Fase
                                        </label>
                                        <DatePicker
                                            selected={fechaInicioFase}
                                            onChange={setFechaInicioFase}
                                            className="w-full border px-3 py-2 rounded"
                                            dateFormat="dd/MM/yyyy"
                                            placeholderText="dd/mm/aaaa"
                                            minDate={fechaPublicacion || new Date()}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">
                                            Fecha de Cierre de Fase
                                        </label>
                                        <DatePicker
                                            selected={fechaCierreFase}
                                            onChange={setFechaCierreFase}
                                            className="w-full border px-3 py-2 rounded"
                                            dateFormat="dd/MM/yyyy"
                                            placeholderText="dd/mm/aaaa"
                                            minDate={fechaInicioFase || new Date()}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">
                                            Fecha de Inicio de Evaluación
                                        </label>
                                        <DatePicker
                                            selected={fechaInicioEvaluacion}
                                            onChange={setFechaInicioEvaluacion}
                                            className="w-full border px-3 py-2 rounded"
                                            dateFormat="dd/MM/yyyy"
                                            placeholderText="dd/mm/aaaa"
                                            minDate={fechaPublicacion || new Date()}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">
                                            Fecha de Cierre de Evaluación
                                        </label>
                                        <DatePicker
                                            selected={fechaCierreEvaluacion}
                                            onChange={setFechaCierreEvaluacion}
                                            className="w-full border px-3 py-2 rounded"
                                            dateFormat="dd/MM/yyyy"
                                            placeholderText="dd/mm/aaaa"
                                            minDate={fechaInicioEvaluacion || new Date()}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">
                                            Fecha de Publicación de Resultados
                                        </label>
                                        <DatePicker
                                            selected={fechaPublicacionResultados}
                                            onChange={setFechaPublicacionResultados}
                                            className="w-full border px-3 py-2 rounded"
                                            dateFormat="dd/MM/yyyy"
                                            placeholderText="dd/mm/aaaa"
                                            minDate={fechaPublicacion || new Date()}
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-xs text-gray-500 mb-1">
                                            Fecha de Cierre Oficial
                                        </label>
                                        <DatePicker
                                            selected={fechaCierreOficial}
                                            onChange={setFechaCierreOficial}
                                            className="w-full border px-3 py-2 rounded w-full"
                                            dateFormat="dd/MM/yyyy"
                                            placeholderText="dd/mm/aaaa"
                                            minDate={fechaPublicacion || new Date()}
                                        />
                                    </div>
                                </div>
                                <div className="col-span-2 mt-4">
                                    <label className="block text-sm text-gray-600 font-medium mb-1">
                                        Archivo PDF de la Convocatoria
                                    </label>
                                    <input
                                        type="file"
                                        accept="application/pdf"
                                        className="w-full border px-3 py-2 rounded"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                                setArchivoPDF(file);
                                                setVistaPreviaPDF(URL.createObjectURL(file));
                                            }
                                        }}
                                    />
                                    {vistaPreviaPDF && (
                                        <div className="mt-2">
                                            <embed
                                                src={vistaPreviaPDF}
                                                type="application/pdf"
                                                width="100%"
                                                height="400px"
                                                className="rounded border"
                                            />
                                        </div>
                                    )}
                                </div>

                                {mensajeError && <p className="text-red-600 text-sm mt-2">{mensajeError}</p>}
                                <div className="flex justify-end gap-2 mt-6">
                                    <button
                                        onClick={() => {
                                            setMostrarModalAgregar(false);
                                            setModoEdicion(false);
                                        }}
                                        className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        className="px-4 py-2 bg-[#4FA2D4] text-white rounded hover:bg-[#3b90c3]"
                                        onClick={async () => {
                                            if (!nuevaConvocatoria.nombre || !nuevaConvocatoria.emisor) {
                                                setMensajeError("❌ Nombre y Emisor son obligatorios");
                                                return;
                                            }

                                            if (!fechaPublicacion || !fechaCierreOficial) {
                                                setMensajeError("❌ Las fechas son obligatorias");
                                                return;
                                            }

                                            if (!validarFechas()) return;

                                            try {
                                                const formData = new FormData();

                                                const bodyToSend = {
                                                    ...nuevaConvocatoria,
                                                    fechaPublicacion: fechaPublicacion?.toISOString().split("T")[0],
                                                    fechaAperturaRegistro: fechaAperturaRegistro
                                                    ?.toISOString()
                                                    .split("T")[0],
                                                    fechaCierreRegistro: fechaCierreRegistro
                                                    ?.toISOString()
                                                    .split("T")[0],
                                                    fechaInicioFase: fechaInicioFase?.toISOString().split("T")[0],
                                                    fechaCierreFase: fechaCierreFase?.toISOString().split("T")[0],
                                                    fechaInicioEvaluacion: fechaInicioEvaluacion
                                                    ?.toISOString()
                                                    .split("T")[0],
                                                    fechaCierreEvaluacion: fechaCierreEvaluacion
                                                    ?.toISOString()
                                                    .split("T")[0],
                                                    fechaPublicacionResultados: fechaPublicacionResultados
                                                    ?.toISOString()
                                                    .split("T")[0],
                                                    fechaCierreOficial: fechaCierreOficial?.toISOString().split("T")[0],
                                                };

                                                formData.append(
                                                    "datos",
                                                    new Blob([JSON.stringify(bodyToSend)], {
                                                        type: "application/json",
                                                    })
                                                );

                                                if (archivoPDF) {
                                                    formData.append("archivo", archivoPDF);
                                                }

                                                const url = modoEdicion
                                                    ? `http://localhost:8080/api/convocatorias/${nuevaConvocatoria.id}`
                                                    : "http://localhost:8080/api/convocatorias";

                                                const method = modoEdicion ? "PUT" : "POST";

                                                const res = await fetch(url, {
                                                    method,
                                                    body: formData,
                                                });

                                                if (res.ok) {
                                                    setMostrarModalAgregar(false);
                                                    setModoEdicion(false);
                                                    setSelectedConvocatoria(null);
                                                    setArchivoPDF(null);
                                                    setMensajeError("");
                                                    await fetchConvocatorias();
                                                    alert(
                                                        modoEdicion
                                                            ? "✅ Convocatoria actualizada"
                                                            : "✅ Convocatoria creada"
                                                    );
                                                } else {
                                                    const text = await res.text();
                                                    setMensajeError("❌ " + text);
                                                }
                                            } catch (err) {
                                                setMensajeError("❌ Error de red");
                                            }
                                        }}
                                    >
                                        {modoEdicion ? "Guardar cambios" : "Crear"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                <div className="flex gap-4 mt-4">
                    <button
                        className="w-32 bg-blue-400 hover:bg-blue-500 text-white px-6 py-2 rounded"
                        onClick={() => {
                            setNuevaConvocatoria({});
                            setMensajeError("");
                            setModoEdicion(false);
                            setMostrarModalAgregar(true);
                            setFechaPublicacion(null);
                            setFechaAperturaRegistro(null);
                            setFechaCierreRegistro(null);
                            setFechaInicioFase(null);
                            setFechaCierreFase(null);
                            setFechaInicioEvaluacion(null);
                            setFechaCierreEvaluacion(null);
                            setFechaPublicacionResultados(null);
                            setFechaCierreOficial(null);
                            setVistaPreviaPDF(null);
                            setArchivoPDF(null);
                        }}
                    >
                        Agregar
                    </button>
                    <button
                        className="w-32 bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded"
                        onClick={async () => {
                            if (!selectedConvocatoria) {
                                alert("Selecciona una convocatoria primero");
                                return;
                            }

                            const confirmar = confirm(`¿Eliminar "${selectedConvocatoria.nombre}"?`);
                            if (!confirmar) return;

                            try {
                                const res = await fetch(
                                    `http://localhost:8080/api/convocatorias/${selectedConvocatoria.id}`,
                                    {method: "DELETE"}
                                );
                                if (res.ok) {
                                    setSelectedConvocatoria(null);
                                    await fetchConvocatorias();
                                } else {
                                    alert("❌ Error al eliminar");
                                }
                            } catch (err) {
                                console.error("❌ Error de red al eliminar", err);
                            }
                        }}
                    >
                        Eliminar
                    </button>
                    <button
                        className="w-32 bg-blue-400 hover:bg-blue-500 text-white px-6 py-2 rounded"
                        onClick={() => {
                            if (!selectedConvocatoria) {
                                alert("Selecciona una convocatoria para modificar");
                                return;
                            }

                            setModoEdicion(true);
                            setNuevaConvocatoria({
                                ...selectedConvocatoria,
                                archivoPdfUrl: selectedConvocatoria.archivoPdfUrl, // opcional para vista previa
                            });
                            if (selectedConvocatoria.archivoPdfUrl) {
                                setVistaPreviaPDF(selectedConvocatoria.archivoPdfUrl);
                            }

                            setArchivoPDF(null); // limpia archivo anterior
                            setMensajeError("");
                            setMostrarModalAgregar(true);

                            // Fechas principales
                            //setFechaInicio(new Date(selectedConvocatoria.fechaInicio));
                            //setFechaFin(new Date(selectedConvocatoria.fechaFin));

                            // Fechas adicionales (verificadas con condicional)
                            if (selectedConvocatoria.fechaPublicacion)
                                setFechaPublicacion(new Date(selectedConvocatoria.fechaPublicacion));
                            if (selectedConvocatoria.fechaAperturaRegistro)
                                setFechaAperturaRegistro(new Date(selectedConvocatoria.fechaAperturaRegistro));
                            if (selectedConvocatoria.fechaCierreRegistro)
                                setFechaCierreRegistro(new Date(selectedConvocatoria.fechaCierreRegistro));
                            if (selectedConvocatoria.fechaInicioFase)
                                setFechaInicioFase(new Date(selectedConvocatoria.fechaInicioFase));
                            if (selectedConvocatoria.fechaCierreFase)
                                setFechaCierreFase(new Date(selectedConvocatoria.fechaCierreFase));
                            if (selectedConvocatoria.fechaInicioEvaluacion)
                                setFechaInicioEvaluacion(new Date(selectedConvocatoria.fechaInicioEvaluacion));
                            if (selectedConvocatoria.fechaCierreEvaluacion)
                                setFechaCierreEvaluacion(new Date(selectedConvocatoria.fechaCierreEvaluacion));
                            if (selectedConvocatoria.fechaPublicacionResultados)
                                setFechaPublicacionResultados(
                                    new Date(selectedConvocatoria.fechaPublicacionResultados)
                                );
                            if (selectedConvocatoria.fechaCierreOficial)
                                setFechaCierreOficial(new Date(selectedConvocatoria.fechaCierreOficial));
                        }}
                    >
                        Modificar
                    </button>
                </div>
            </main>
        </div>
    );
}
