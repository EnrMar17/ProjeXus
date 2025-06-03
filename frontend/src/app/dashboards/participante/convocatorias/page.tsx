"use client";
import ModalInfo from "@/components/ui/ModalInfo";
import Image from "next/image";
import {useRouter} from "next/navigation";
import {useRef} from "react";
import {useState, useEffect} from "react";
import {jwtDecode} from "jwt-decode";
import {
    Bell,
    ClipboardList,
    FileText,
    Home,
    Settings,
    UserCircle,
    Users,
    Users2,
    SlidersHorizontal,
    FilePlus,
    CheckCircle,
} from "lucide-react";
import {motion, AnimatePresence} from "framer-motion";

interface UsuarioInfo {
    correo: string;
    rol: string;
    nombres: string;
    apellidoPaterno: string;
    apellidoMaterno: string;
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
    fechaCierreOficial?: string;
    archivoPdfUrl?: string;
    fechaAperturaRegistro?: string;
    fechaCierreRegistro?: string;
}

export default function ConcocatoriasPage() {
    const router = useRouter();
    const mostrarModalInfo = (titulo: string, descripcion = "") => {
        setModalInfo({mostrar: true, titulo, descripcion});
    };
    const [modalInfo, setModalInfo] = useState({
        mostrar: false,
        titulo: "",
        descripcion: "",
    });
    const calcularEstadoConvocatoria = (conv: Convocatoria): string => {
        if (!conv.fechaPublicacion || !conv.fechaCierreOficial) return "Sin estado";
        const hoy = new Date();
        const inicio = new Date(conv.fechaPublicacion);
        const cierre = new Date(conv.fechaCierreOficial);
        return hoy >= inicio && hoy <= cierre ? "Abierta" : "Cerrada";
    };

    const [convocatorias, setConvocatorias] = useState<Convocatoria[]>([]);
    const [loading, setLoading] = useState(true);
    const [expanded, setExpanded] = useState<number | null>(null);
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
    const [inscritos, setInscritos] = useState<{[key: number]: number}>({});
    const [convocatoriasInscrito, setConvocatoriasInscrito] = useState<number[]>([]);
    const yaEstaInscrito = (id: number) => convocatoriasInscrito.includes(id);
    const [convocatoriasConProyecto, setConvocatoriasConProyecto] = useState<number[]>([]);
    const yaTieneProyectoEnConvocatoria = (convId: number) => convocatoriasConProyecto.includes(convId);

    const logout = () => {
        localStorage.removeItem("token");
        router.push("/login");
    };

    const fetchMisProyectos = async () => {
        const token = localStorage.getItem("token");
        if (!token) return [];
        try {
            const res = await fetch("http://localhost:8080/api/proyectos/mis-proyectos", {
                headers: {Authorization: `Bearer ${token}`},
            });
            if (!res.ok) throw new Error("Error al obtener proyectos");
            return await res.json();
        } catch (err) {
            console.error(err);
            return [];
        }
    };

    useEffect(() => {
        const fetchAll = async () => {
            await fetchConvocatorias();
            await fetchConvocatoriasInscrito();
            // 👇 AQUÍ VIENE LO NUEVO
            const proyectos = await fetchMisProyectos();
            setConvocatoriasConProyecto(proyectos.map((p) => p.convocatoriaId));
        };
        fetchAll();
    }, []);

    const fetchConvocatorias = async () => {
        try {
            const res = await fetch("http://localhost:8080/api/convocatorias");
            const data = await res.json();

            const abiertas = data
            .map((conv: Convocatoria) => ({
                ...conv,
                estado: calcularEstadoConvocatoria(conv),
            }))
            .filter((conv: Convocatoria) => conv.estado === "Abierta");

            setConvocatorias(abiertas);

            // 👇 Cargar inscritos EN PARALELO
            const promises = abiertas.map(
                (conv) =>
                    fetch(`http://localhost:8080/api/convocatorias/${conv.id}/inscritos/count`)
                    .then((res) => res.json())
                    .then((data) => ({id: conv.id, count: data.count}))
                    .catch(() => ({id: conv.id, count: 0})) // En caso de error
            );

            const resultados = await Promise.all(promises);

            const inscritosObj: {[key: number]: number} = {};
            resultados.forEach(({id, count}) => {
                inscritosObj[id] = count;
            });

            setInscritos(inscritosObj);

            if (abiertas.length > 0) setExpanded(abiertas[0].id);
        } catch (err) {
            console.error("❌ Error al obtener convocatorias o inscritos:", err);
        } finally {
            setLoading(false);
        }
    };

    const fetchConvocatoriasInscrito = async () => {
        const token = localStorage.getItem("token");
        if (!token) return;

        try {
            const res = await fetch("http://localhost:8080/api/convocatorias/mis-inscripciones", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!res.ok) throw new Error("Error al obtener inscripciones");
            const data = await res.json();
            setConvocatoriasInscrito(data.map((conv: Convocatoria) => conv.id));
        } catch (error) {
            console.error("❌ Error al obtener inscripciones:", error);
        }
    };

    const estaEnPeriodoInscripcion = (conv: Convocatoria): boolean => {
        if (!conv.fechaAperturaRegistro || !conv.fechaCierreRegistro) return false;
        const hoy = new Date();
        const inicio = new Date(conv.fechaAperturaRegistro);
        const cierre = new Date(conv.fechaCierreRegistro);
        return hoy >= inicio && hoy <= cierre;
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

    useEffect(() => {
        const init = async () => {
            await fetchConvocatorias();
            await fetchConvocatoriasInscrito();
        };
        init();
    }, []);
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

    const handleNavigate = (tab: string, path: string) => {
        setActiveTab(tab);
        router.push(path);
    };

    const inscribirse = async (id: number) => {
        const token = localStorage.getItem("token");
        if (!token) {
            mostrarModalInfo("Acceso denegado", "Debes iniciar sesión para inscribirte.");
            return;
        }

        try {
            const res = await fetch(`http://localhost:8080/api/convocatorias/${id}/inscripcion`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!res.ok) throw new Error(await res.text());

            const data = await res.json();
            mostrarModalInfo("Inscripción exitosa", "Te has inscrito correctamente.");
            setInscritos((prev) => ({...prev, [id]: data.totalInscritos}));
            setConvocatoriasInscrito((prev) => [...prev, id]);
        } catch (error: any) {
            mostrarModalInfo("❌ Error al inscribirse", error?.message || "Ocurrió un error inesperado.");
        }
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
            <aside className="fixed top-0 left-0 w-60 h-screen bg-[#0A2E5C] text-white flex flex-col py-6 px-4 z-50">
                <div className="flex flex-col items-center mb-6">
                    <img src="/logo.png" alt="Logo" className="w-14 mt-4 mb-2" />
                    <h1 className="text-lg font-bold">ProjeXus</h1>
                </div>
                <nav className="flex flex-col space-y-2">
                    <button
                        onClick={() => handleNavigate("Inicio", "/dashboards/participante")}
                        className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
                            activeTab === "Inicio" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <Home size={20} /> Inicio
                    </button>
                    <button
                        onClick={() => handleNavigate("Convocatorias", "/dashboards/participante/convocatorias")}
                        className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
                            activeTab === "Convocatorias" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <FilePlus size={20} /> Convocatorias
                    </button>
                    <button
                        onClick={() => handleNavigate("Proyecto", "/dashboards/participante/proyecto")}
                        className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
                            activeTab === "Proyecto" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <FileText size={20} /> Proyecto
                    </button>
                    <button
                        onClick={() => handleNavigate("Equipo", "/dashboards/participante/equipo")}
                        className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
                            activeTab === "Equipo" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <Users size={20} /> Equipo
                    </button>

                    <button
                        onClick={() => handleNavigate("Evaluaciones", "/dashboards/participante/evaluaciones")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Evaluaciones" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <CheckCircle size={20} /> Evaluaciones
                    </button>
                </nav>
            </aside>
            <main className="flex-1 p-10 relative ml-60">
                <div className="flex justify-end items-center gap-4 mb-4" ref={profileRef}>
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
                <div className="mb-4">
                    <h2 className="text-2xl font-semibold text-[#2E2E2E] mb-2">Convocatorias</h2>
                    <div className="flex gap-2 mb-4">
                        <input
                            type="text"
                            placeholder="Buscar por nombre o emisor"
                            className="border px-4 py-2 rounded w-80 shadow-sm"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <button
                            className="bg-gray-200 text-gray-700 px-3 py-2 rounded hover:bg-gray-300"
                            onClick={() => setOrdenAsc(!ordenAsc)}
                        >
                            ↕ Ordenar
                        </button>
                        <button
                            className="bg-gray-200 text-gray-700 px-3 py-2 rounded hover:bg-gray-300"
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
                </div>
                <div className="grid grid-cols-1 gap-6 w-full">
                    {loading ? (
                        <p className="text-center text-gray-500 mt-10">Cargando convocatorias...</p>
                    ) : (
                        <AnimatePresence initial={false}>
                            {convocatoriasFiltradas.map((convocatoria) => {
                                const estado = calcularEstadoConvocatoria(convocatoria);
                                const isOpen = expanded === convocatoria.id;

                                return (
                                    <motion.div
                                        key={convocatoria.id}
                                        initial={{opacity: 0, y: 10}}
                                        animate={{opacity: 1, y: 0}}
                                        exit={{opacity: 0, y: 10}}
                                        layout
                                        className={`bg-white rounded-lg shadow-sm border-l-4 mb-4 transition-all duration-300 ${
                                            isOpen
                                                ? "border-[#175A8B] bg-[#f9fbfc]"
                                                : "border-transparent hover:border-[#4FA2D4]"
                                        }`}
                                    >
                                        {/* ENCABEZADO */}
                                        <div
                                            className="flex justify-between p-4 cursor-pointer gap-4 items-start"
                                            onClick={() => setExpanded(isOpen ? null : convocatoria.id)}
                                        >
                                            {/* Imagen */}
                                            {convocatoria.imagenUrl ? (
                                                <img
                                                    src={convocatoria.imagenUrl}
                                                    alt={convocatoria.nombre}
                                                    className={`${
                                                        isOpen ? "w-28 h-28" : "w-20 h-20"
                                                    } rounded-md object-cover border shadow-sm transition-all`}
                                                />
                                            ) : (
                                                <div className="w-20 h-20 rounded-md bg-gray-100 flex items-center justify-center text-gray-400 text-sm">
                                                    Sin imagen
                                                </div>
                                            )}

                                            {/* Información básica */}
                                            <div className="flex-1">
                                                <h3 className="text-lg font-bold text-[#175A8B]">
                                                    {convocatoria.nombre}
                                                </h3>
                                                <p className="text-sm text-gray-600">{convocatoria.emisor}</p>
                                                <p className="text-xs text-gray-500 mt-1">
                                                    📅 Vigencia: {convocatoria.fechaPublicacion} —{" "}
                                                    {convocatoria.fechaCierreOficial}
                                                </p>
                                            </div>

                                            {/* Estado y cierre de inscripción */}
                                            <div className="text-right">
                                                <span
                                                    className={`text-xs font-semibold px-3 py-1 rounded-full ${
                                                        estado === "Abierta"
                                                            ? "bg-green-100 text-green-800"
                                                            : "bg-red-100 text-red-600"
                                                    }`}
                                                >
                                                    {estado}
                                                </span>
                                                <p className="text-xs mt-2 text-gray-500">
                                                    🕒 Inscripción hasta:{" "}
                                                    <strong className="text-[#0A2E5C]">
                                                        {convocatoria.fechaCierreRegistro}
                                                    </strong>
                                                </p>
                                            </div>
                                        </div>

                                        {/* DETALLES EXPANDIDOS */}
                                        <AnimatePresence>
                                            {isOpen && (
                                                <motion.div
                                                    initial={{opacity: 0, height: 0}}
                                                    animate={{opacity: 1, height: "auto"}}
                                                    exit={{opacity: 0, height: 0}}
                                                    transition={{duration: 0.3}}
                                                    className="px-6 pb-6 text-sm text-gray-700 grid grid-cols-1 sm:grid-cols-2 gap-4 border-t pt-4 overflow-hidden"
                                                >
                                                    <div className="col-span-2">
                                                        <strong>¿De qué trata?</strong>
                                                        <p className="text-sm text-gray-700 mt-1">
                                                            {convocatoria.descripcion}
                                                        </p>
                                                    </div>

                                                    {convocatoria.modalidad && (
                                                        <p>
                                                            <strong>Modalidad:</strong> {convocatoria.modalidad}
                                                        </p>
                                                    )}
                                                    {convocatoria.anioEdicion && (
                                                        <p>
                                                            <strong>Año de edición:</strong> {convocatoria.anioEdicion}
                                                        </p>
                                                    )}

                                                    {yaEstaInscrito(convocatoria.id) ? (
                                                        <div className="col-span-2 mt-2 text-green-600">
                                                            ✅ Ya estás inscrito.
                                                            {yaTieneProyectoEnConvocatoria(convocatoria.id) && (
                                                                <span className="block mt-2 text-gray-500">
                                                                    Ya tienes un proyecto registrado en esta
                                                                    convocatoria.
                                                                </span>
                                                            )}
                                                        </div>
                                                    ) : estaEnPeriodoInscripcion(convocatoria) ? (
                                                        <div className="col-span-2">
                                                            <button
                                                                onClick={() => inscribirse(convocatoria.id)}
                                                                className="bg-[#4FA2D4] hover:bg-[#3b90c3] text-white px-4 py-2 rounded mt-2"
                                                            >
                                                                Inscribirme
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <p className="col-span-2 text-red-500">
                                                            🔒 Inscripciones del {convocatoria.fechaAperturaRegistro} al{" "}
                                                            {convocatoria.fechaCierreRegistro}
                                                        </p>
                                                    )}

                                                    {convocatoria.archivoPdfUrl && (
                                                        <div className="col-span-2 mt-4">
                                                            <h4 className="font-semibold text-[#0A2E5C] mb-2">
                                                                Documento de la convocatoria
                                                            </h4>
                                                            <iframe
                                                                src={convocatoria.archivoPdfUrl}
                                                                title="PDF de convocatoria"
                                                                width="100%"
                                                                height="400px"
                                                                className="border rounded"
                                                            />
                                                            <a
                                                                href={convocatoria.archivoPdfUrl}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="text-blue-500 underline mt-2 block"
                                                            >
                                                                Descargar PDF
                                                            </a>
                                                        </div>
                                                    )}
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    )}
                </div>
                <ModalInfo
                    mostrar={modalInfo.mostrar}
                    titulo={modalInfo.titulo}
                    descripcion={modalInfo.descripcion}
                    onCerrar={() => setModalInfo({...modalInfo, mostrar: false})}
                />
            </main>
        </div>
    );
}
