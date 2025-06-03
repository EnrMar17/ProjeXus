"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { jwtDecode } from "jwt-decode";
import { useState, useEffect } from "react";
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
    Bell,
    BarChart3,
    Users,
    LineChart,
    School,
    Gavel,
    FilePlus,
} from "lucide-react";

interface DocumentoInvestigadorDTO {
    id: number;
    tipo: string;
    nombreOriginal: string;
    url: string;
    categoria: string;
    fechaSubida: string;
}

interface Investigador {
    usuarioId: number;
    nombreCompleto: string;
    correo: string;
    institucionAdscripcion: string;
    estatusValidacion: boolean;
    fechaRegistro: string;
    documentos: DocumentoInvestigadorDTO[];
    fechaValidacion: string;
    gradoAcademico: string;
    especialidad: string;
    nivelAcademico: string;
    claveIdentificacion: string;
}

export default function JuecesPage() {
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
    const [activeTab, setActiveTab] = useState("Jueces");
    const [jueces, setJueces] = useState<Investigador[]>([]);
    const [selectedJudge, setSelectedJudge] = useState<Investigador | null>(null);
    const [tab, setTab] = useState<"pendientes" | "padron">("pendientes");
    const [padron, setPadron] = useState<Investigador[]>([]);

    const fetchPadron = async () => {
        setLoading(true);
        try {
            const res = await fetch("http://localhost:8080/api/admin/investigador/padron");
            const data = await res.json();
            setPadron(data);
        } catch (err) {
            console.error("Error al cargar padrón", err);
        } finally {
            setLoading(false);
        }
    };

    const fetchJueces = async () => {
        try {
            const res = await fetch("http://localhost:8080/api/admin/investigador/pendientes");
            const data = await res.json();
            setJueces(data);
        } catch (err) {
            console.error("Error al cargar jueces", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJueces();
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
        if (tab === "pendientes") fetchJueces();
        if (tab === "padron") fetchPadron();
    }, [tab]);

    useEffect(() => {
        setSelectedJudge(null);
    }, [tab]);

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

    const juecesFiltrados = jueces
        .filter((juez) => {
            const matchBusqueda =
                juez.nombreCompleto.toLowerCase().includes(search.toLowerCase()) ||
                juez.correo.toLowerCase().includes(search.toLowerCase());
            return matchBusqueda;
        })
        .sort((a, b) =>
            ordenAsc ? a.nombreCompleto.localeCompare(b.nombreCompleto) : b.nombreCompleto.localeCompare(a.nombreCompleto)
        );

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
                        className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${activeTab === "Inicio" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                            }`}
                    >
                        <Home size={18} /> Inicio
                    </button>

                    <button
                        onClick={() => handleNavigate("Convocatorias", "/dashboards/administrador/convocatorias")}
                        className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${activeTab === "Convocatorias" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                            }`}
                    >
                        <FilePlus size={18} /> Convocatorias
                    </button>

                    <button
                        onClick={() => handleNavigate("Proyectos", "/dashboards/administrador/proyectos")}
                        className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${activeTab === "Proyectos" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                            }`}
                    >
                        <FileText size={18} /> Proyectos
                    </button>

                    <button
                        onClick={() => handleNavigate("Equipos", "/dashboards/administrador/equipos")}
                        className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${activeTab === "Equipos" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                            }`}
                    >
                        <Users2 size={18} /> Equipos
                    </button>

                    <button
                        onClick={() => handleNavigate("Jueces", "/dashboards/administrador/jueces")}
                        className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${activeTab === "Jueces" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                            }`}
                    >
                        <Gavel size={18} /> Jueces
                    </button>

                    <button
                        onClick={() => handleNavigate("Usuarios", "/dashboards/administrador/usuarios")}
                        className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${activeTab === "Usuarios" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                            }`}
                    >
                        <UserCircle size={18} /> Usuarios
                    </button>
                    <button
                        onClick={() => handleNavigate("Usuarios", "/dashboards/administrador/instituciones")}
                        className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${activeTab === "Instituciones" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                            }`}
                    >
                        <School size={18} /> Instituciones
                    </button>
                    <button
                        onClick={() => handleNavigate("Estadisticas", "/dashboards/administrador/estadisticas")}
                        className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${activeTab === "Estadisticas" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                            }`}
                    >
                        <BarChart3 size={18} /> Estadísticas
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
                <h2 className="text-2xl font-semibold text-[#2E2E2E] mb-6">Jueces Registrados</h2>

                <div className="flex gap-2 mb-6">
                    <button
                        onClick={() => setTab("pendientes")}
                        className={`px-4 py-2 rounded ${tab === "pendientes" ? "bg-[#4FA2D4] text-white" : "bg-gray-200 text-gray-700"
                            }`}
                    >
                        Pendientes de Validación
                    </button>
                    <button
                        onClick={() => setTab("padron")}
                        className={`px-4 py-2 rounded ${tab === "padron" ? "bg-[#4FA2D4] text-white" : "bg-gray-200 text-gray-700"
                            }`}
                    >
                        Padrón de Investigadores
                    </button>

                    {tab === "padron" && (
                        <button
                            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 ml-4"
                            onClick={() => {
                                window.open("http://localhost:8080/api/admin/investigador/padron/pdf", "_blank");
                            }}
                        >
                            Descargar PDF del Padrón
                        </button>
                    )}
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

                {showPopup && (
                    <div className="bg-white p-5 shadow-lg rounded-md w-72 mb-6 border border-gray-200">
                        <h3 className="text-md font-semibold text-[#0A2E5C] mb-4">Filtros</h3>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Edad mínima:</label>
                            <input
                                type="number"
                                min="0"
                                className="border px-3 py-1 rounded w-full"
                                value={filtros.edadMin}
                                onChange={(e) => setFiltros({ ...filtros, edadMin: e.target.value })}
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Edad máxima:</label>
                            <input
                                type="number"
                                min="0"
                                className="border px-3 py-1 rounded w-full"
                                value={filtros.edadMax}
                                onChange={(e) => setFiltros({ ...filtros, edadMax: e.target.value })}
                            />
                        </div>
                        <div className="flex justify-end">
                            <button
                                onClick={() => setFiltros({ edadMin: "", edadMax: "" })}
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
                            <p>Cargando investigadores...</p>
                        ) : (
                            <table className="w-full text-sm border-separate border-spacing-y-2">
                                <thead>
                                    <tr className="bg-[#E5F2FA] text-[#0A2E5C] font-semibold">
                                        <th className="px-4 py-2 text-left">Nombre</th>
                                        <th className="px-4 py-2 text-left">Institución</th>
                                        <th className="px-4 py-2 text-left">Especialidad</th>
                                        <th className="px-4 py-2 text-left">Nivel Académico</th>
                                        <th className="px-4 py-2 text-left">Clave de Identificación</th>
                                        <th className="px-4 py-2 text-left">Validado</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(tab === "pendientes" ? juecesFiltrados : padron).map((juez) => (
                                        <tr
                                            key={juez.usuarioId}
                                            onClick={() => setSelectedJudge(juez)}
                                            className={`bg-white shadow-sm hover:shadow-md cursor-pointer transition duration-200 ${selectedJudge?.usuarioId === juez.usuarioId
                                                    ? "ring-2 ring-[#4FA2D4]"
                                                    : ""
                                                }`}
                                        >
                                            <td className="px-4 py-3">{juez.nombreCompleto}</td>
                                            <td className="px-4 py-3">{juez.institucionAdscripcion}</td>
                                            <td className="px-4 py-3">{juez.especialidad}</td>
                                            <td className="px-4 py-3">{juez.nivelAcademico}</td>
                                            <td className="px-4 py-3">{juez.claveIdentificacion || "-"}</td>
                                            <td className="px-4 py-3">{juez.estatusValidacion ? "✅ Sí" : "❌ No"}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>

                    {/* Perfil lateral */}
                    <div className="w-1/3 bg-white shadow-md rounded-lg p-6 text-sm">
                        {selectedJudge ? (
                            <>
                                <div className="flex justify-center mb-4">
                                    <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center">
                                        <UserCircle size={40} className="text-gray-500" />
                                    </div>
                                </div>
                                <div className="mt-3">
                                    <p className="text-2xl font-extrabold text-[#4FA2D4] text-center tracking-wider">
                                        {selectedJudge.claveIdentificacion || "No registrada"}
                                    </p>
                                </div>
                                <p>
                                    <strong>Nombre:</strong> {selectedJudge.nombreCompleto || selectedJudge.nombres}
                                </p>
                                <p>
                                    <strong>Correo:</strong> {selectedJudge.correo}
                                </p>
                                <p>
                                    <strong>Institución:</strong> {selectedJudge.institucionAdscripcion}
                                </p>
                                <p>
                                    <strong>Grado Académico:</strong> {selectedJudge.nivelAcademico}
                                </p>
                                <p>
                                    <strong>Especialidad:</strong> {selectedJudge.especialidad}
                                </p>
                                <p>
                                    <strong>Validado:</strong> {selectedJudge.estatusValidacion ? "Sí" : "No"}
                                </p>
                                <p>
                                    <strong>Fecha Validación:</strong>{" "}
                                    {selectedJudge.fechaValidacion
                                        ? new Date(selectedJudge.fechaValidacion).toLocaleDateString()
                                        : "No definida"}
                                </p>

                                {/* Documentos */}
                                <div className="mt-4">
                                    <h4 className="font-bold mb-2">Identificación Oficial</h4>
                                    {selectedJudge.documentos.filter((doc) => doc.categoria === "identidad").length >
                                        0 ? (
                                        selectedJudge.documentos
                                            .filter((doc) => doc.categoria === "identidad")
                                            .map((doc) => (
                                                <div key={doc.id} className="mb-3">
                                                    <a
                                                        href={doc.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-[#0A2E5C] underline font-medium"
                                                    >
                                                        {doc.nombreOriginal}
                                                    </a>
                                                    {doc.url && doc.url.endsWith(".pdf") && (
                                                        <iframe
                                                            src={doc.url}
                                                            width="100%"
                                                            height="120px"
                                                            className="rounded mt-1 border"
                                                        />
                                                    )}
                                                    <p className="text-xs text-gray-500">
                                                        {doc.tipo} |{" "}
                                                        {doc.fechaSubida ? new Date(doc.fechaSubida).toLocaleString() : ""}
                                                    </p>
                                                </div>
                                            ))
                                    ) : (
                                        <p className="text-gray-500">No hay documento de identificación</p>
                                    )}
                                </div>

                                {/* Documentos Académicos */}
                                <div className="mt-6">
                                    <h4 className="font-bold mb-2">Documentos Académicos</h4>
                                    {selectedJudge.documentos.filter((doc) => doc.categoria !== "identidad").length >
                                        0 ? (
                                        selectedJudge.documentos
                                            .filter((doc) => doc.categoria !== "identidad")
                                            .map((doc) => (
                                                <div key={doc.id} className="mb-3">
                                                    <a
                                                        href={doc.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-[#0A2E5C] underline font-medium"
                                                    >
                                                        {doc.nombreOriginal}
                                                    </a>
                                                    {doc.url && doc.url.endsWith(".pdf") && (
                                                        <iframe
                                                            src={doc.url}
                                                            width="100%"
                                                            height="120px"
                                                            className="rounded mt-1 border"
                                                        />
                                                    )}
                                                    <p className="text-xs text-gray-500">
                                                        {doc.tipo} | {doc.categoria} |{" "}
                                                        {doc.fechaSubida ? new Date(doc.fechaSubida).toLocaleString() : ""}
                                                    </p>
                                                </div>
                                            ))
                                    ) : (
                                        <p className="text-gray-500">No hay documentos académicos</p>
                                    )}
                                </div>

                                {/* Botón para dar de baja solo si está en el padrón y validado */}
                                {tab === "padron" && selectedJudge && selectedJudge.estatusValidacion && (
                                    <div className="flex gap-2 mt-4">
                                        <button
                                            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                                            onClick={async () => {
                                                const motivo = window.prompt(
                                                    "¿Por qué darás de baja a este investigador?"
                                                );
                                                if (!motivo) return;
                                                await fetch("http://localhost:8080/api/admin/investigador/validar", {
                                                    method: "POST",
                                                    headers: { "Content-Type": "application/json" },
                                                    body: JSON.stringify({
                                                        usuarioId: selectedJudge.usuarioId,
                                                        aprobado: false,
                                                        motivoRechazo: motivo,
                                                    }),
                                                });
                                                await fetchPadron(); // Recarga la lista del padrón
                                                setSelectedJudge(null);
                                            }}
                                        >
                                            Dar de baja
                                        </button>
                                    </div>
                                )}

                                {/* Botones de validar/rechazar */}
                                {tab === "pendientes" && selectedJudge && !selectedJudge.estatusValidacion && (
                                    <div className="flex gap-2 mt-4">
                                        <button
                                            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                                            onClick={async () => {
                                                if (!window.confirm("¿Seguro que deseas ACEPTAR a este juez?")) return;
                                                await fetch("http://localhost:8080/api/admin/investigador/validar", {
                                                    method: "POST",
                                                    headers: { "Content-Type": "application/json" },
                                                    body: JSON.stringify({
                                                        usuarioId: selectedJudge.usuarioId,
                                                        aprobado: true,
                                                        motivoRechazo: "",
                                                    }),
                                                });
                                                await fetchJueces();
                                                setSelectedJudge(null);
                                            }}
                                        >
                                            Aceptar
                                        </button>
                                        <button
                                            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                                            onClick={async () => {
                                                const motivo = window.prompt("¿Por qué rechazas a este juez?");
                                                if (!motivo) return;
                                                await fetch("http://localhost:8080/api/admin/investigador/validar", {
                                                    method: "POST",
                                                    headers: { "Content-Type": "application/json" },
                                                    body: JSON.stringify({
                                                        usuarioId: selectedJudge.usuarioId,
                                                        aprobado: false,
                                                        motivoRechazo: motivo,
                                                    }),
                                                });
                                                await fetchJueces();
                                                setSelectedJudge(null);
                                            }}
                                        >
                                            Rechazar
                                        </button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <p className="text-gray-500 text-center">Selecciona un juez para ver detalles</p>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
