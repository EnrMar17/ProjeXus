"use client";

import Image from "next/image";
import {useRouter} from "next/navigation";
import {useRef} from "react";
import {useState, useEffect} from "react";
import {
    User,
    Pencil,
    Trash2,
    LogOut,
    BarChart2,
    ClipboardList,
    FileText,
    Users2,
    SlidersHorizontal,
    UserCircle,
} from "lucide-react";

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
    const profileRef = useRef(null);
    const [showUserMenu, setShowUserMenu] = useState(false);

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

    useEffect(() => {
        fetchUsuarios();
    }, []);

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
            <aside className="w-60 bg-[#0A2E5C] text-white flex flex-col py-6 px-4 justify-between">
                <div>
                    <div className="flex flex-col items-center mb-6">
                        <img src="/logo.png" alt="Logo" className="w-16 mt-2 mb-1" />
                        <h1 className="text-lg font-bold">ProjeXus</h1>
                    </div>
                    <nav className="flex flex-col space-y-2">
                        <button
                            onClick={() => router.push("/dashboards/admin")}
                            className="flex items-center gap-2 px-4 py-2 rounded hover:bg-[#1C3F6A] text-left"
                        >
                            <User size={18} /> Inicio
                        </button>
                        <button className="flex items-center gap-2 px-4 py-2 rounded hover:bg-[#1C3F6A] text-left">
                            <Users2 size={18} /> Jueces
                        </button>
                        <button className="flex items-center gap-2 px-4 py-2 rounded hover:bg-[#1C3F6A] text-left">
                            <FileText size={18} /> Proyectos
                        </button>
                        <button className="flex items-center gap-2 px-4 py-2 rounded hover:bg-[#1C3F6A] text-left">
                            <Users2 size={18} /> Equipos
                        </button>
                        <button className="flex items-center gap-2 px-4 py-2 rounded hover:bg-[#1C3F6A] text-left">
                            <ClipboardList size={18} /> Convocatorias
                        </button>
                        <button className="flex items-center gap-2 px-4 py-2 rounded hover:bg-[#1C3F6A] text-left">
                            <BarChart2 size={18} /> Estadísticas
                        </button>
                        <button
                            onClick={() => router.push("/dashboards/admin/usuarios")}
                            className="flex items-center gap-2 px-4 py-2 rounded bg-[#4FA2D4] text-white"
                        >
                            <User size={18} /> Usuarios
                        </button>
                    </nav>
                </div>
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
            <main className="flex-1 p-10 relative">
                {/* Botón Usuario */}
                <div className="absolute top-6 right-6 z-20" ref={profileRef}>
                    <button
                        onClick={() => setShowUserMenu(!showUserMenu)}
                        className="bg-[#4FA2D4] p-2 rounded-full hover:bg-[#3b90c3] transition text-white"
                    >
                        <UserCircle size={28} />
                    </button>
                    {showUserMenu && (
                        <div className="absolute right-0 mt-2 w-64 bg-white shadow-lg rounded-lg border z-20 p-4">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                                    <UserCircle size={24} className="text-gray-600" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-gray-800">Nombre del Usuario</p>
                                    <p className="text-xs text-gray-500">usuario@email.com</p>
                                </div>
                            </div>
                            <div className="border-t border-gray-200 pt-2">
                                <button
                                    onClick={() => router.push("/cambiar-contra")}
                                    className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                                >
                                    Cambiar contraseña
                                </button>
                                <button
                                    onClick={() => console.log("Cerrar sesión")}
                                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                                >
                                    Cerrar sesión
                                </button>
                            </div>
                        </div>
                    )}
                </div>
                <h2 className="text-2xl font-semibold text-[#2E2E2E] mb-6">Usuarios Registrados</h2>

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
                    <div className="max-w-[1000px] w-2/3">
                        {loading ? (
                            <p>Cargando usuarios...</p>
                        ) : (
                            <table className="w-full text-sm border-separate border-spacing-y-2">
                                <thead>
                                    <tr className="bg-[#E5F2FA] text-[#0A2E5C] font-semibold">
                                        <th className="px-4 py-2 rounded-l-md text-left">Nombres</th>
                                        <th className="px-4 py-2 text-left">Apellidos</th>
                                        <th className="px-4 py-2 text-left">Correo</th>
                                        <th className="px-4 py-2 text-left">Teléfono</th>
                                        <th className="px-4 py-2 text-left">Edad</th>
                                        <th className="px-4 py-2 text-left">Rol</th>
                                        <th className="px-4 py-2 rounded-r-md text-left">Equipo</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {usuariosFiltrados.map((user) => (
                                        <tr
                                            key={user.id}
                                            className={`bg-white shadow-sm hover:shadow-md cursor-pointer transition duration-200 ${
                                                selectedUser?.id === user.id ? "ring-2 ring-[#4FA2D4]" : ""
                                            }`}
                                            onClick={() => setSelectedUser(user)}
                                        >
                                            <td className="px-4 py-3 rounded-l-md">{user.nombres}</td>
                                            <td className="px-4 py-3">{user.apellidos}</td>
                                            <td className="px-4 py-3">{user.correo}</td>
                                            <td className="px-4 py-3">{user.telefono}</td>
                                            <td className="px-4 py-3">{user.edad}</td>
                                            <td className="px-4 py-3">{user.rol}</td>
                                            <td className="px-4 py-3 rounded-r-md">{user.equipo}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>

                    {/* Perfil lateral */}
                    <div className="w-1/3 bg-white shadow-md rounded-lg p-6 flex flex-col items-center justify-center text-center">
                        {selectedUser ? (
                            <>
                                <div className="w-28 h-28 bg-gray-200 rounded-full mb-4 flex items-center justify-center text-gray-500 border">
                                    Avatar
                                </div>
                                <h3 className="text-xl font-bold text-[#2E2E2E]">
                                    {selectedUser.nombres} {selectedUser.apellidos}
                                </h3>
                                <p className="text-sm text-gray-500 mb-4">{selectedUser.rol}</p>
                                <div className="text-left text-sm text-gray-700 w-full">
                                    <p>
                                        <strong>Email:</strong> {selectedUser.correo}
                                    </p>
                                    <p>
                                        <strong>Sexo:</strong> {selectedUser.sexo}
                                    </p>
                                    <p>
                                        <strong>Edad:</strong> {selectedUser.edad}
                                    </p>
                                    <p>
                                        <strong>Teléfono:</strong> {selectedUser.telefono}
                                    </p>
                                </div>
                                <div className="flex gap-4 mt-6">
                                    <button
                                        className="bg-red-600 text-white px-4 py-2 rounded flex items-center gap-1 hover:bg-red-700 transition"
                                        onClick={async () => {
                                            if (!selectedUser) return;
                                            const confirmar = confirm(
                                                `¿Estás seguro de eliminar a ${selectedUser.nombres}?`
                                            );
                                            if (!confirmar) return;

                                            try {
                                                const res = await fetch(
                                                    `http://localhost:8080/api/usuarios/eliminar/${selectedUser.id}`,
                                                    {
                                                        method: "DELETE",
                                                    }
                                                );

                                                if (res.ok) {
                                                    alert("✅ Usuario eliminado correctamente");
                                                    setSelectedUser(null);
                                                    await fetchUsuarios(); // Recargar lista
                                                } else {
                                                    alert("❌ Error al eliminar usuario");
                                                }
                                            } catch (err) {
                                                console.error("❌ Error de conexión al eliminar:", err);
                                            }
                                        }}
                                    >
                                        <Trash2 size={16} /> Eliminar
                                    </button>
                                    <button
                                        onClick={() => {
                                            setMensaje("");
                                            setNuevaContrasena("");
                                            setConfirmarContrasena("");
                                            setMostrarModal(true);
                                        }}
                                        className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-1 hover:bg-blue-700 transition"
                                    >
                                        <Pencil size={16} /> Modificar
                                    </button>
                                </div>
                            </>
                        ) : (
                            <p className="text-gray-500">Selecciona un usuario para ver los detalles</p>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
