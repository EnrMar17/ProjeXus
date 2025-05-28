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

interface UsuarioInfo {
    correo: string;
    rol: string;
    nombres: string;
    apellidoPaterno: string;
    apellidoMaterno: string;
}

export default function UsuariosPage() {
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
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const [showProfileModal, setShowProfileModal] = useState(false);
    const profileRef = useRef<HTMLDivElement>(null);
    const [user, setUser] = useState<UsuarioInfo | null>(null);
    const [activeTab, setActiveTab] = useState("Usuarios");
    const [perfilUsuario, setPerfilUsuario] = useState(null);
    const [mostrarEditarPerfil, setMostrarEditarPerfil] = useState(false);
    const [perfilEdit, setPerfilEdit] = useState(null);
    const [erroresPerfil, setErroresPerfil] = useState({});
    const [actualizandoPerfil, setActualizandoPerfil] = useState(false);

    // Al hacer click en 'Modificar perfil', llenas los campos
    const abrirModalEditarPerfil = () => {
        setPerfilEdit({...selectedUser}); // Copia los datos actuales
        setErroresPerfil({});
        setMostrarEditarPerfil(true);
    };

    const handleGuardarPerfil = async () => {
        const errores = {};

        if (!perfilEdit.nombres || perfilEdit.nombres.trim().length < 2)
            errores.nombres = "El nombre es obligatorio y debe tener al menos 2 caracteres.";
        if (!perfilEdit.apellidoPaterno || perfilEdit.apellidoPaterno.trim().length < 2)
            errores.apellidoPaterno = "El apellido paterno es obligatorio.";
        if (!perfilEdit.apellidoMaterno || perfilEdit.apellidoMaterno.trim().length < 2)
            errores.apellidoMaterno = "El apellido materno es obligatorio.";
        // 👇 El correo ya NO se valida
        if (!perfilEdit.telefono || perfilEdit.telefono.length < 7)
            errores.telefono = "El teléfono es obligatorio y debe tener al menos 7 dígitos.";
        if (!perfilEdit.sexo) errores.sexo = "El sexo es obligatorio.";
        if (!perfilEdit.pais) errores.pais = "El país es obligatorio.";
        if (!perfilEdit.estado) errores.estado = "El estado es obligatorio.";
        if (!perfilEdit.ciudad) errores.ciudad = "La ciudad es obligatoria.";
        if (!perfilEdit.direccion) errores.direccion = "La dirección es obligatoria.";
        if (!perfilEdit.codigoPostal || perfilEdit.codigoPostal.length < 3)
            errores.codigoPostal = "El código postal es obligatorio.";

        setErroresPerfil(errores);

        if (Object.keys(errores).length > 0) return;

        try {
            const res = await fetch(`http://localhost:8080/api/usuarios/actualizar-perfil/${perfilEdit.id}`, {
                method: "PUT",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(perfilEdit),
            });
            if (res.ok) {
                alert("✅ Perfil actualizado correctamente");
                setMostrarEditarPerfil(false);
                setSelectedUser(perfilEdit);
                await fetchUsuarios();
            } else {
                const msg = await res.text();
                alert("❌ " + msg);
            }
        } catch (err) {
            alert("❌ Error al actualizar perfil");
        }
    };

    // Validaciones simples (puedes agregar más si necesitas)
    const validarPerfil = (perfil) => {
        const errores = {};
        if (!perfil.nombres) errores.nombres = "Nombre requerido";
        if (!perfil.apellidoPaterno) errores.apellidoPaterno = "Apellido paterno requerido";
        if (!perfil.correo) errores.correo = "Correo requerido";
        if (!perfil.telefono) errores.telefono = "Teléfono requerido";
        if (!perfil.pais) errores.pais = "País requerido";
        if (!perfil.estado) errores.estado = "Estado requerido";
        if (!perfil.ciudad) errores.ciudad = "Ciudad requerido";
        if (!perfil.direccion) errores.direccion = "Dirección requerido";
        // Puedes validar más campos aquí
        return errores;
    };

    // Lógica para guardar
    const guardarCambiosPerfil = async () => {
        const errores = validarPerfil(perfilEdit);
        setErroresPerfil(errores);
        if (Object.keys(errores).length > 0) return;

        setActualizandoPerfil(true);
        try {
            const res = await fetch(`http://localhost:8080/api/usuarios/actualizar-perfil/${perfilEdit.id}`, {
                method: "PUT",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(perfilEdit),
            });
            if (res.ok) {
                alert("✅ Perfil actualizado correctamente");
                setMostrarEditarPerfil(false);
                setSelectedUser(perfilEdit);
                await fetchUsuarios(); // Actualiza la tabla
            } else {
                alert("❌ Error al actualizar perfil");
            }
        } catch (error) {
            alert("❌ Error de red al actualizar perfil");
        }
        setActualizandoPerfil(false);
    };

    const obtenerPerfilUsuario = async (correo) => {
        try {
            const res = await fetch(`http://localhost:8080/api/usuarios/perfil?correo=${correo}`);
            if (res.ok) {
                const data = await res.json();
                setPerfilUsuario(data);
            } else {
                setPerfilUsuario(null);
            }
        } catch (error) {
            setPerfilUsuario(null);
        }
    };

    const handleSeleccionarUsuario = async (user) => {
        setLoading(true);
        setSelectedUser(null); // Limpia mientras carga
        try {
            const res = await fetch(`http://localhost:8080/api/usuarios/perfil?correo=${user.correo}`);
            if (res.ok) {
                const data = await res.json();
                setSelectedUser(data); // Aquí actualizas selectedUser con el perfil DTO
            } else {
                setSelectedUser(null);
            }
        } catch (error) {
            setSelectedUser(null);
        } finally {
            setLoading(false);
        }
    };

    const fetchUsuarios = async () => {
        try {
            const res = await fetch("http://localhost:8080/api/usuarios/estudiantes");
            const data = await res.json();
            setUsuarios(data);
        } catch (err) {
            console.error("❌ Error al obtener usuarios:", err);
        } finally {
            setLoading(false);
        }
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

    useEffect(() => {
        fetchUsuarios();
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

            {mostrarEditarPerfil && perfilEdit && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-2xl p-6 w-full max-w-lg border border-gray-200">
                        <h3 className="text-xl font-bold text-[#175A8B] mb-4">Editar Perfil</h3>
                        <div className="flex flex-col gap-3">
                            <div>
                                <label className="font-semibold text-gray-700">Nombres</label>
                                <input
                                    type="text"
                                    className="w-full border px-3 py-2 rounded"
                                    value={perfilEdit.nombres}
                                    onChange={(e) => setPerfilEdit({...perfilEdit, nombres: e.target.value})}
                                />
                                {erroresPerfil.nombres && (
                                    <span className="text-red-600 text-xs">{erroresPerfil.nombres}</span>
                                )}
                            </div>
                            <div>
                                <label className="font-semibold text-gray-700">Apellido Paterno</label>
                                <input
                                    type="text"
                                    className="w-full border px-3 py-2 rounded"
                                    value={perfilEdit.apellidoPaterno}
                                    onChange={(e) => setPerfilEdit({...perfilEdit, apellidoPaterno: e.target.value})}
                                />
                                {erroresPerfil.apellidoPaterno && (
                                    <span className="text-red-600 text-xs">{erroresPerfil.apellidoPaterno}</span>
                                )}
                            </div>
                            <div>
                                <label className="font-semibold text-gray-700">Apellido Materno</label>
                                <input
                                    type="text"
                                    className="w-full border px-3 py-2 rounded"
                                    value={perfilEdit.apellidoMaterno}
                                    onChange={(e) => setPerfilEdit({...perfilEdit, apellidoMaterno: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="font-semibold text-gray-700">Correo</label>
                                <input
                                    type="email"
                                    className="w-full border px-3 py-2 rounded bg-gray-100 text-gray-500"
                                    value={perfilEdit.correo}
                                    disabled
                                />
                            </div>
                            <div>
                                <label className="font-semibold text-gray-700">Teléfono</label>
                                <input
                                    type="text"
                                    className="w-full border px-3 py-2 rounded"
                                    value={perfilEdit.telefono}
                                    onChange={(e) => setPerfilEdit({...perfilEdit, telefono: e.target.value})}
                                />
                                {erroresPerfil.telefono && (
                                    <span className="text-red-600 text-xs">{erroresPerfil.telefono}</span>
                                )}
                            </div>
                            <div>
                                <label className="font-semibold text-gray-700">País</label>
                                <input
                                    type="text"
                                    className="w-full border px-3 py-2 rounded"
                                    value={perfilEdit.pais}
                                    onChange={(e) => setPerfilEdit({...perfilEdit, pais: e.target.value})}
                                />
                                {erroresPerfil.pais && (
                                    <span className="text-red-600 text-xs">{erroresPerfil.pais}</span>
                                )}
                            </div>
                            <div>
                                <label className="font-semibold text-gray-700">Estado</label>
                                <input
                                    type="text"
                                    className="w-full border px-3 py-2 rounded"
                                    value={perfilEdit.estado}
                                    onChange={(e) => setPerfilEdit({...perfilEdit, estado: e.target.value})}
                                />
                                {erroresPerfil.estado && (
                                    <span className="text-red-600 text-xs">{erroresPerfil.estado}</span>
                                )}
                            </div>
                            <div>
                                <label className="font-semibold text-gray-700">Ciudad</label>
                                <input
                                    type="text"
                                    className="w-full border px-3 py-2 rounded"
                                    value={perfilEdit.ciudad}
                                    onChange={(e) => setPerfilEdit({...perfilEdit, ciudad: e.target.value})}
                                />
                                {erroresPerfil.ciudad && (
                                    <span className="text-red-600 text-xs">{erroresPerfil.ciudad}</span>
                                )}
                            </div>
                            <div>
                                <label className="font-semibold text-gray-700">Dirección</label>
                                <input
                                    type="text"
                                    className="w-full border px-3 py-2 rounded"
                                    value={perfilEdit.direccion}
                                    onChange={(e) => setPerfilEdit({...perfilEdit, direccion: e.target.value})}
                                />
                                {erroresPerfil.direccion && (
                                    <span className="text-red-600 text-xs">{erroresPerfil.direccion}</span>
                                )}
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 mt-6">
                            <button
                                className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                                onClick={() => setMostrarEditarPerfil(false)}
                                disabled={actualizandoPerfil}
                            >
                                Cancelar
                            </button>
                            <button
                                className="px-4 py-2 bg-[#4FA2D4] text-white rounded hover:bg-[#3b90c3]"
                                onClick={guardarCambiosPerfil}
                                disabled={actualizandoPerfil}
                            >
                                {actualizandoPerfil ? "Guardando..." : "Guardar cambios"}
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
                <h2 className="text-2xl font-semibold text-[#2E2E2E] mb-6">
                    Usuarios Registrados
                    <span className="ml-3 bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-bold">
                        {usuariosFiltrados.length} registrados
                    </span>
                </h2>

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
                                onChange={(e) => setFiltros({...filtros, edadMin: e.target.value})}
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Edad máxima:</label>
                            <input
                                type="number"
                                min="0"
                                className="border px-3 py-1 rounded w-full"
                                value={filtros.edadMax}
                                onChange={(e) => setFiltros({...filtros, edadMax: e.target.value})}
                            />
                        </div>
                        <div className="flex justify-end">
                            <button
                                onClick={() => setFiltros({edadMin: "", edadMax: ""})}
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
                    <div className="max-w-[1150px] w-full mx-auto overflow-x-auto">
                        <table className="w-full rounded-2xl overflow-hidden">
                            <thead>
                                <tr className="backdrop-blur bg-[#e5f2fa]/80 border-b border-[#c3e0f5]">
                                    <th className="px-4 py-3 text-[#135A8B] font-extrabold text-base text-left">
                                        Nombres
                                    </th>
                                    <th className="px-4 py-3 text-[#135A8B] font-extrabold text-base text-left">
                                        Apellidos
                                    </th>
                                    <th className="px-4 py-3 text-[#135A8B] font-extrabold text-base text-left">
                                        Correo
                                    </th>
                                    <th className="px-4 py-3 text-[#135A8B] font-extrabold text-base text-left">
                                        Teléfono
                                    </th>
                                    <th className="px-4 py-3 text-[#135A8B] font-extrabold text-base text-left">
                                        Edad
                                    </th>
                                    <th className="px-4 py-3 text-[#135A8B] font-extrabold text-base text-left">Rol</th>
                                </tr>
                            </thead>
                            <tbody>
                                {usuariosFiltrados.map((user, idx) => (
                                    <motion.tr
                                        key={user.id}
                                        layout
                                        initial={{scale: 1, background: "#fff"}}
                                        animate={
                                            selectedUser?.id === user.id
                                                ? {
                                                      scale: 1.01,
                                                      background: "#eaf6ff",
                                                      boxShadow: "0 4px 24px 0 #4fa2d41f",
                                                  }
                                                : {scale: 1, background: idx % 2 === 0 ? "#fafdff" : "#f2f7fa"}
                                        }
                                        whileHover={{
                                            scale: 1.02,
                                            background: "#f0faff",
                                            boxShadow: "0 2px 12px 0 #4fa2d42a",
                                        }}
                                        transition={{duration: 0.2}}
                                        className={`
            transition-all duration-200 cursor-pointer select-none 
            border-b border-[#e5eefa] last:border-none
            ${selectedUser?.id === user.id ? "border-l-4 border-[#4FA2D4]" : "border-l-4 border-transparent"}
          `}
                                        onClick={() => handleSeleccionarUsuario(user)}
                                    >
                                        <td className="px-4 py-3 font-semibold">{user.nombres}</td>
                                        <td className="px-4 py-3">{user.apellidos}</td>
                                        <td className="px-4 py-3">
                                            <span className="truncate block max-w-[160px]" title={user.correo}>
                                                {user.correo}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">{user.telefono}</td>
                                        <td className="px-4 py-3">{user.edad}</td>
                                        <td className="px-4 py-3">
                                            <motion.span
                                                layout
                                                className={`px-3 py-1 rounded-full text-xs font-bold bg-[#e3f0fc] text-[#176bab] shadow transition-all`}
                                                whileHover={{scale: 1.08, backgroundColor: "#d7f2e2", color: "#118a3e"}}
                                            >
                                                {user.rol}
                                            </motion.span>
                                        </td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Perfil lateral */}
                    <div className="w-1/3 bg-white shadow-md rounded-2xl p-8 flex flex-col items-center transition-all">
                        {selectedUser ? (
                            <>
                                {/* AVATAR */}
                                <div className="w-32 h-32 bg-gray-200 rounded-full mb-4 flex items-center justify-center border shadow-inner overflow-hidden">
                                    {selectedUser.imagenUrl ? (
                                        <img
                                            src={selectedUser.imagenUrl}
                                            alt="Avatar"
                                            className="w-full h-full object-cover rounded-full"
                                        />
                                    ) : (
                                        <UserCircle size={64} className="text-gray-300" />
                                    )}
                                </div>

                                {/* Nombre completo */}
                                <h3 className="text-2xl font-extrabold text-[#175A8B] mb-1 text-center">
                                    {selectedUser.nombres} {selectedUser.apellidoPaterno} {selectedUser.apellidoMaterno}
                                </h3>
                                <span className="text-base text-gray-500 mb-4 font-medium capitalize text-center">
                                    {selectedUser.rol}
                                </span>

                                {/* Datos personales */}
                                <div className="w-full text-left flex flex-col gap-1 mb-6">
                                    <div className="flex items-center gap-2 text-gray-700 text-sm">
                                        <User size={16} className="text-[#4FA2D4]" />
                                        <span>
                                            <b>Email:</b> {selectedUser.correo}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-700 text-sm">
                                        <span className="text-[#4FA2D4]">♂️♀️</span>
                                        <span>
                                            <b>Sexo:</b> {selectedUser.sexo}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-700 text-sm">
                                        <span className="text-[#4FA2D4]">🎂</span>
                                        <span>
                                            <b>Edad:</b> {selectedUser.edad}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-700 text-sm">
                                        <span className="text-[#4FA2D4]">📱</span>
                                        <span>
                                            <b>Teléfono:</b> {selectedUser.telefono}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-700 text-sm">
                                        <span className="text-[#4FA2D4]">🌎</span>
                                        <span>
                                            <b>País:</b> {selectedUser.pais}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-700 text-sm">
                                        <span className="text-[#4FA2D4]">🏞️</span>
                                        <span>
                                            <b>Estado:</b> {selectedUser.estado}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-700 text-sm">
                                        <span className="text-[#4FA2D4]">🏙️</span>
                                        <span>
                                            <b>Ciudad:</b> {selectedUser.ciudad}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-700 text-sm">
                                        <span className="text-[#4FA2D4]">📍</span>
                                        <span>
                                            <b>Dirección:</b> {selectedUser.direccion}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-700 text-sm">
                                        <span className="text-[#4FA2D4]">🏷️</span>
                                        <span>
                                            <b>Código Postal:</b> {selectedUser.codigoPostal}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex gap-4 mt-4">
                                    <div className="flex gap-3 mt-4">
                                        {/* Eliminar */}
                                        <button
                                            className="bg-red-600 text-white px-4 py-1 rounded-full font-bold flex items-center gap-1 text-sm hover:bg-red-700 transition cursor-pointer"
                                            onClick={async () => {
                                                // ...eliminar usuario
                                            }}
                                        >
                                            <Trash2 size={14} /> Eliminar
                                        </button>

                                        {/* Modificar contraseña */}
                                        <button
                                            onClick={() => {
                                                setMensaje("");
                                                setNuevaContrasena("");
                                                setConfirmarContrasena("");
                                                setMostrarModal(true);
                                            }}
                                            className="bg-[#4FA2D4] text-white px-4 py-1 rounded-full font-bold flex items-center gap-1 text-sm hover:bg-[#3379c3] transition cursor-pointer"
                                        >
                                            <Pencil size={14} /> Modificar contraseña
                                        </button>

                                        {/* Modificar perfil */}
                                        <button
                                            onClick={() => {
                                                setPerfilEdit({...selectedUser});
                                                setErroresPerfil({});
                                                setMostrarEditarPerfil(true);
                                            }}
                                            className="bg-green-600 text-white px-4 py-1 rounded-full font-bold flex items-center gap-1 text-sm hover:bg-green-700 transition cursor-pointer"
                                        >
                                            <UserCircle size={14} /> Modificar perfil
                                        </button>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="flex flex-col justify-center items-center h-full w-full py-20">
                                <UserCircle size={56} className="text-[#4FA2D4] mb-5" />
                                <p className="text-gray-500 text-center text-lg">
                                    Selecciona un usuario para ver los detalles
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
