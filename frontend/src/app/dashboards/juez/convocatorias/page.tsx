"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import {
    User,
    Pencil,
    Trash2,
    LogOut,
    Bell,
    BarChart2,
    ClipboardList,
    Settings,
    Home,
    Users,
    FileText,
    Users2,
    SlidersHorizontal,
    UserCircle,
} from "lucide-react";

interface Convocatoria {
    id: number;
    nombre: string;
    emisor: string;
    fechaInicio: string;
    fechaFin: string;
    descripcion?: string;
    modalidad?: string;
    anioEdicion?: number;
    estado?: string;
    institucionOrganizadora?: string;
    correoContacto?: string;
    telefonoContacto?: string;
    maximoJueces?: number;
}


export default function ConcocatoriasPage() {
    const router = useRouter();

    const [convocatorias, setConvocatorias] = useState<Convocatoria[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedConvocatoria, setSelectedConvocatoria] = useState<Convocatoria | null>(null);
    const [mostrarModal, setMostrarModal] = useState(false);
    const [nuevaContrasena, setNuevaContrasena] = useState("");
    const [confirmarContrasena, setConfirmarContrasena] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [search, setSearch] = useState("");
    const [ordenAsc, setOrdenAsc] = useState(true);
    const [juezInscrito, setJuezInscrito] = useState(false);
    const [filtros, setFiltros] = useState({
        modalidad: "",
        estado: "",
        anioEdicion: "",
    });
    const [showPopup, setShowPopup] = useState(false);
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const profileRef = useRef<HTMLDivElement>(null);
    const [user, setUser] = useState<UsuarioInfo | null>(null);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [activeTab, setActiveTab] = useState("Convocatorias");
    const [mostrarModalAgregar, setMostrarModalAgregar] = useState(false);
    const [nuevaConvocatoria, setNuevaConvocatoria] = useState<Partial<Convocatoria>>({});
    const [mensajeError, setMensajeError] = useState("");
    const [modoEdicion, setModoEdicion] = useState(false);
    const [juezYaRegistrado, setJuezYaRegistrado] = useState(false);




    const logout = () => {
        localStorage.removeItem("token");
        router.push("/login");
    };

    const fetchConvocatorias = async () => {
        try {
            const res = await fetch("http://localhost:8080/api/convocatorias");
            const data = await res.json();
            setConvocatorias(data);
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
    const verificarInscripcionJuez = async (convocatoriaId: number) => {
        try {
            const res = await fetch(`http://localhost:8080/api/convocatorias/${convocatoriaId}/verificar-inscripcion-juez`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
            });

            if (res.ok) {
                const data = await res.json();
                setJuezInscrito(data.inscrito); // true o false
            } else {
                setJuezInscrito(false);
            }
        } catch (error) {
            console.error("Error al verificar inscripción del juez:", error);
            setJuezInscrito(false);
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
            const matchEstado = filtros.estado
                ? conv.estado?.toLowerCase().includes(filtros.estado.toLowerCase())
                : true;
            const matchAnio = filtros.anioEdicion
                ? conv.anioEdicion === parseInt(filtros.anioEdicion)
                : true;
            return matchBusqueda && matchModalidad && matchEstado && matchAnio;
        })
        .sort((a, b) => ordenAsc ? a.nombre.localeCompare(b.nombre) : b.nombre.localeCompare(a.nombre));

    return (
        <div className="min-h-screen flex bg-[#fdfbfb] font-sans">
            {/* Sidebar */}
            <aside className="fixed top-0 left-0 w-60 h-screen bg-[#0A2E5C] text-white flex flex-col py-6 px-4 z-50">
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
                        onClick={() => handleNavigate("Convocatorias", "/dashboards/juez/evaluaciones")}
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

            {/* Contenido */}
            <main className="flex-1 p-10 relative ml-60">
                {/* Botón Usuario */}
                <div className="flex justify-end mb-4 relative" ref={profileRef}>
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
                                onChange={(e) => setFiltros({ ...filtros, modalidad: e.target.value })}
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Estado:</label>
                            <input
                                type="text"
                                className="border px-3 py-1 rounded w-full"
                                value={filtros.estado}
                                onChange={(e) => setFiltros({ ...filtros, estado: e.target.value })}
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Año de edición:</label>
                            <input
                                type="number"
                                className="border px-3 py-1 rounded w-full"
                                value={filtros.anioEdicion}
                                onChange={(e) => setFiltros({ ...filtros, anioEdicion: e.target.value })}
                            />
                        </div>
                        <div className="flex justify-end">
                            <button
                                onClick={() => setFiltros({ modalidad: "", estado: "", anioEdicion: "" })}
                                className="text-sm text-[#4FA2D4] hover:underline"
                            >
                                Limpiar filtros
                            </button>
                        </div>
                    </div>
                )}

                {/* Vista de convocatorias con panel lateral */}
                <div className="flex flex-col lg:flex-row gap-6">
                    {/* Tarjetas */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 flex-1">
                        {loading ? (
                            <p>Cargando convocatorias...</p>
                        ) : (
                            convocatorias.map((convocatoria) => (
                                <div
                                    key={convocatoria.id}
                                    className="bg-white rounded-xl shadow-md border p-5 hover:shadow-lg transition cursor-pointer"
                                    onClick={() => {
                                        setSelectedConvocatoria(convocatoria);
                                        verificarInscripcionJuez(convocatoria.id);
                                    }}
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="text-lg font-bold text-[#0A2E5C]">{convocatoria.nombre}</h3>
                                        <span className="text-sm text-gray-400">ID: {convocatoria.id}</span>
                                    </div>
                                    <p className="text-sm text-gray-600 mb-1">
                                        <span className="font-medium text-[#1C3F6A]">Emisor:</span> {convocatoria.emisor}
                                    </p>
                                    <p className="text-sm text-gray-600">
                                        <span className="font-medium text-[#1C3F6A]">Fechas:</span>{" "}
                                        {convocatoria.fechaInicio || "—"} – {convocatoria.fechaFin || "—"}
                                    </p>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Panel lateral de detalles */}
                    {selectedConvocatoria && (
                        <div className="w-full lg:max-w-sm bg-white rounded-2xl shadow-lg p-6 border border-gray-200 self-start sticky top-20">
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-xl font-bold text-[#0A2E5C]">📋 Detalles de la Convocatoria</h3>
                                <span className="text-sm text-gray-400">ID: {selectedConvocatoria.id}</span>
                            </div>
                            <div className="space-y-2 text-sm text-gray-700">
                                <p><strong>📌 Nombre:</strong> {selectedConvocatoria.nombre}</p>
                                <p><strong>🏢 Emisor:</strong> {selectedConvocatoria.emisor}</p>
                                <p><strong>📆 Fechas:</strong> {selectedConvocatoria.fechaInicio} – {selectedConvocatoria.fechaFin}</p>
                                {selectedConvocatoria.anioEdicion && <p><strong>📅 Año de edición:</strong> {selectedConvocatoria.anioEdicion}</p>}
                                {selectedConvocatoria.estado && (
                                    <p><strong>📣 Estado:</strong> <span className={`font-semibold ${selectedConvocatoria.estado === "Abierta" ? "text-green-600" : "text-gray-500"}`}>{selectedConvocatoria.estado}</span></p>
                                )}
                                {selectedConvocatoria.modalidad && <p><strong>🎯 Modalidad:</strong> {selectedConvocatoria.modalidad}</p>}
                                {selectedConvocatoria.institucionOrganizadora && <p><strong>🏛️ Institución:</strong> {selectedConvocatoria.institucionOrganizadora}</p>}
                                {selectedConvocatoria.descripcion && (
                                    <div>
                                        <strong>📝 Descripción:</strong>
                                        <p className="text-gray-600 mt-1">{selectedConvocatoria.descripcion}</p>
                                    </div>
                                )}
                                {(selectedConvocatoria.correoContacto || selectedConvocatoria.telefonoContacto) && (
                                    <div>
                                        <h4 className="font-semibold text-[#0A2E5C] mt-3">📞 Contacto</h4>
                                        {selectedConvocatoria.correoContacto && <p><strong>Correo:</strong> {selectedConvocatoria.correoContacto}</p>}
                                        {selectedConvocatoria.telefonoContacto && <p><strong>Teléfono:</strong> {selectedConvocatoria.telefonoContacto}</p>}
                                    </div>
                                )}
                                {selectedConvocatoria.maximoJueces !== undefined && (
                                    <div>
                                        <h4 className="font-semibold text-[#0A2E5C] mt-3">🧑‍⚖️ Registro de Jueces</h4>
                                        {selectedConvocatoria.maximoJueces > 0 ? (
                                            <p className="text-green-600 font-medium">
                                                Aún puedes registrarte como juez (disponibles: {selectedConvocatoria.maximoJueces})
                                            </p>
                                        ) : (
                                            <p className="text-red-600 font-medium">
                                                Registro cerrado — ya no hay cupo disponible
                                            </p>
                                        )}
                                    </div>
                                )}
                                {selectedConvocatoria.estado === "Abierta" && !juezYaRegistrado && (
                                    <div className="mt-4 flex justify-center">
                                        <button
                                            disabled={selectedConvocatoria.maximoJueces === 0}
                                            className={`px-4 py-2 rounded text-white transition ${selectedConvocatoria.maximoJueces === 0
                                                    ? "bg-gray-400 cursor-not-allowed"
                                                    : "bg-blue-600 hover:bg-blue-700"
                                                }`}
                                            onClick={async () => {
                                                if (selectedConvocatoria.maximoJueces === 0) return;
                                                try {
                                                    const res = await fetch(
                                                        `http://localhost:8080/api/convocatorias/${selectedConvocatoria.id}/registrar-juez`,
                                                        {
                                                            method: "POST",
                                                            headers: {
                                                                "Content-Type": "application/json",
                                                                Authorization: `Bearer ${localStorage.getItem("token")}`,
                                                            },
                                                        }
                                                    );
                                                    if (res.ok) {
                                                        alert("✅ Registro exitoso a la convocatoria");
                                                        setJuezYaRegistrado(true);
                                                        await fetchConvocatorias();
                                                    } else {
                                                        const msg = await res.text();
                                                        alert("❌ Error: " + msg);
                                                    }
                                                } catch (err) {
                                                    alert("❌ Error de red");
                                                }
                                            }}
                                        >
                                            Registrarme como juez
                                        </button>
                                    </div>
                                )}

                                {juezYaRegistrado && (
                                    <p className="mt-4 text-green-700 font-semibold text-center">
                                        ✅ Ya estás registrado como juez en esta convocatoria.
                                    </p>
                                )}
                            </div>
                        </div>
                    )}
                </div>

            </main>
        </div>
    );
}
