"use client";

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
} from "lucide-react";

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
    const [filtros, setFiltros] = useState({modalidad: "", estado: "", anioEdicion: ""});
    const [showPopup, setShowPopup] = useState(true);
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const profileRef = useRef<HTMLDivElement>(null);
    const [user, setUser] = useState<UsuarioInfo | null>(null);
    const [activeTab, setActiveTab] = useState("Convocatorias");
    const [inscritos, setInscritos] = useState<{[key: number]: number}>({});
    const [convocatoriasInscrito, setConvocatoriasInscrito] = useState<number[]>([]);
    const yaEstaInscrito = (id: number) => convocatoriasInscrito.includes(id);

    const logout = () => {
        localStorage.removeItem("token");
        router.push("/login");
    };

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
        if (!token) return alert("Debes iniciar sesión");

        try {
            const res = await fetch(`http://localhost:8080/api/convocatorias/${id}/inscripcion`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!res.ok) throw new Error(await res.text());

            const data = await res.json();
            alert("✅ Inscripción exitosa");
            setInscritos((prev) => ({...prev, [id]: data.totalInscritos}));
            setConvocatoriasInscrito((prev) => [...prev, id]);
        } catch (error) {
            alert("❌ Error al inscribirse: " + error);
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
                        <Settings size={20} /> Convocatorias
                    </button>
                </nav>
            </aside>
            <main className="flex-1 p-10">
                <div className="flex justify-end items-center gap-4 mb-4" ref={profileRef}>
                    <Bell size={24} className="text-[#4FA2D4] cursor-pointer" />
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
                    <h2 className="text-2xl font-semibold text-[#2E2E2E] mb-2">Convocatorias Registradas</h2>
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
                        <p>Cargando convocatorias...</p>
                    ) : (
                        convocatoriasFiltradas.map((convocatoria) => {
                            const estado = calcularEstadoConvocatoria(convocatoria);
                            const isOpen = expanded === convocatoria.id;
                            return (
                                <div
                                    key={convocatoria.id}
                                    className="bg-white rounded-lg shadow-md border border-gray-200"
                                >
                                    <div
                                        className="flex items-center justify-between p-4 cursor-pointer"
                                        onClick={() => setExpanded(isOpen ? null : convocatoria.id)}
                                    >
                                        <h3 className="text-lg font-semibold text-[#0A2E5C]">{convocatoria.nombre}</h3>
                                        <div className="flex items-center gap-3">
                                            <span
                                                className={`w-3 h-3 rounded-full ${
                                                    estado === "Abierta" ? "bg-green-500" : "bg-red-500"
                                                }`}
                                                title={estado}
                                            ></span>
                                            <span className="text-sm text-gray-600">{estado}</span>
                                        </div>
                                    </div>
                                    {isOpen && (
                                        <div className="px-6 pb-6 text-sm text-gray-700 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div>
                                                <strong>Emisor:</strong> {convocatoria.emisor}
                                            </div>
                                            <div>
                                                <strong>Fechas:</strong> {convocatoria.fechaPublicacion} –{" "}
                                                {convocatoria.fechaCierreOficial}
                                            </div>
                                            {convocatoria.anioEdicion && (
                                                <div>
                                                    <strong>Año de edición:</strong> {convocatoria.anioEdicion}
                                                </div>
                                            )}
                                            {convocatoria.modalidad && (
                                                <div>
                                                    <strong>Modalidad:</strong> {convocatoria.modalidad}
                                                </div>
                                            )}
                                            {convocatoria.institucionOrganizadora && (
                                                <div>
                                                    <strong>Institución organizadora:</strong>{" "}
                                                    {convocatoria.institucionOrganizadora}
                                                </div>
                                            )}
                                            {convocatoria.descripcion && (
                                                <div className="col-span-2">
                                                    <strong>Descripción:</strong> {convocatoria.descripcion}
                                                </div>
                                            )}
                                            {(convocatoria.correoContacto || convocatoria.telefonoContacto) && (
                                                <div className="col-span-2">
                                                    <h4 className="font-semibold text-[#0A2E5C] mt-2">Contacto</h4>
                                                    {convocatoria.correoContacto && (
                                                        <p>
                                                            <strong>Correo:</strong> {convocatoria.correoContacto}
                                                        </p>
                                                    )}
                                                    {convocatoria.telefonoContacto && (
                                                        <p>
                                                            <strong>Teléfono:</strong> {convocatoria.telefonoContacto}
                                                        </p>
                                                    )}
                                                </div>
                                            )}
                                            <div className="col-span-2 mt-2">
                                                <strong>Inscritos:</strong>{" "}
                                                {inscritos[convocatoria.id] ?? "Cargando..."}
                                            </div>

                                            {yaEstaInscrito(convocatoria.id) ? (
                                                <div className="col-span-2 text-green-600 font-medium mt-2">
                                                    ✅ Ya estás inscrito en esta convocatoria
                                                    <button
                                                        onClick={() => {
                                                            // Guarda la convocatoria en localStorage
                                                            localStorage.setItem(
                                                                "convocatoriaSeleccionada",
                                                                JSON.stringify(convocatoria)
                                                            );
                                                            // Redirige al registro de proyecto
                                                            router.push("/dashboards/participante/proyecto");
                                                        }}
                                                        className="block mt-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
                                                    >
                                                        Registrar proyecto en esta convocatoria
                                                    </button>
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
                                                <div className="col-span-2 text-red-600 text-sm mt-2">
                                                    🔒 Inscripciones disponibles del{" "}
                                                    <strong>{convocatoria.fechaAperturaRegistro}</strong> al{" "}
                                                    <strong>{convocatoria.fechaCierreRegistro}</strong>.
                                                </div>
                                            )}

                                            {convocatoria.archivoPdfUrl && (
                                                <div className="col-span-2 mt-4">
                                                    <h4 className="font-semibold text-[#0A2E5C] mb-2">Archivo PDF</h4>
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
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>
            </main>
        </div>
    );
}
