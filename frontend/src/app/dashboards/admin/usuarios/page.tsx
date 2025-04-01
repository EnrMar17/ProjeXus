"use client";

import Image from "next/image";
import {useRouter} from "next/navigation";
import {useState, useEffect} from "react";
import {User, Pencil, Trash2, LogOut, BarChart2, ClipboardList, FileText, Users2} from "lucide-react";

function useUsuarios() {
    const [usuarios, setUsuarios] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("http://localhost:8080/api/usuarios/estudiantes")
        .then((res) => res.json())
        .then((data) => {
            setUsuarios(data);
            setLoading(false);
        })
        .catch((err) => {
            console.error("❌ Error al obtener usuarios:", err);
            setLoading(false);
        });
    }, []);

    return {usuarios, loading};
}

export default function UsuariosPage() {
    const router = useRouter();
    const {usuarios, loading} = useUsuarios();
    const [selectedUser, setSelectedUser] = useState(null);
    const [mostrarModal, setMostrarModal] = useState(false);
    const [nuevaContrasena, setNuevaContrasena] = useState("");
    const [confirmarContrasena, setConfirmarContrasena] = useState("");
    const [mensaje, setMensaje] = useState("");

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

            {/* Contenido */}
            <main className="flex-1 p-10 relative">
                {/* Cerrar sesión arriba a la derecha */}
                <div className="absolute top-8 right-10">
                    <button className="flex items-center gap-2 px-4 py-2 bg-[#4FA2D4] text-white rounded hover:bg-[#3b90c3]">
                        <LogOut size={18} /> Cerrar Sesión
                    </button>
                </div>

                <h2 className="text-2xl font-semibold text-[#2E2E2E] mb-6">Usuarios Registrados</h2>

                <div className="flex gap-8">
                    {/* Tabla */}
                    <div className="max-w-[900px] w-2/3">
                        {loading ? (
                            <p>Cargando usuarios...</p>
                        ) : (
                            <table className="table-fixed w-full border-collapse bg-white shadow-md rounded-lg overflow-hidden text-sm">
                                <thead className="bg-gray-100 text-left">
                                    <tr>
                                        <th className="px-4 py-2 w-[14%]">Nombres</th>
                                        <th className="px-4 py-2 w-[14%]">Apellidos</th>
                                        <th className="px-4 py-2 w-[28%]">Correo</th>
                                        <th className="px-4 py-2 w-[14%]">Teléfono</th>
                                        <th className="px-4 py-2 w-[10%]">Edad</th>
                                        <th className="px-4 py-2 w-[20%]">Rol</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {usuarios.map((user) => (
                                        <tr
                                            key={user.id}
                                            className={`border-t cursor-pointer h-12 ${
                                                selectedUser?.id === user.id ? "bg-[#e6f6ff]" : "hover:bg-gray-50"
                                            }`}
                                            onClick={() => setSelectedUser(user)}
                                        >
                                            <td className="px-4 py-2 truncate">{user.nombres}</td>
                                            <td className="px-4 py-2 truncate">{user.apellidos}</td>
                                            <td className="px-4 py-2 truncate">{user.correo}</td>
                                            <td className="px-4 py-2 truncate">{user.telefono}</td>
                                            <td className="px-4 py-2 truncate">{user.edad}</td>
                                            <td className="px-4 py-2 truncate">{user.rol}</td>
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
                                    {selectedUser.nombres} {selectedUser.apellidoPaterno}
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
                                    <button className="bg-red-600 text-white px-4 py-2 rounded flex items-center gap-1 hover:bg-red-700 transition">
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
                {mostrarModal && selectedUser && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4 py-6 overflow-y-auto transition-opacity duration-300">
                        <div className="bg-white rounded-xl p-6 shadow-lg w-full max-w-md animate-fadeIn">
                            <h3 className="text-lg font-bold mb-4 text-[#0A2E5C]">Cambiar contraseña</h3>

                            <input
                                type="password"
                                placeholder="Nueva contraseña"
                                className="w-full border px-3 py-2 mb-3 rounded"
                                value={nuevaContrasena}
                                onChange={(e) => setNuevaContrasena(e.target.value)}
                            />
                            <input
                                type="password"
                                placeholder="Confirmar contraseña"
                                className="w-full border px-3 py-2 mb-4 rounded"
                                value={confirmarContrasena}
                                onChange={(e) => setConfirmarContrasena(e.target.value)}
                            />

                            {mensaje && <p className="text-sm text-center mb-3 text-red-600">{mensaje}</p>}

                            <div className="flex justify-end gap-2">
                                <button
                                    onClick={() => setMostrarModal(false)}
                                    className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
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
                                            const response = await fetch(
                                                `http://localhost:8080/api/usuarios/actualizarContraseña/${selectedUser.correo}`,
                                                {
                                                    method: "PUT",
                                                    headers: {"Content-Type": "application/json"},
                                                    body: JSON.stringify({ nuevaContrasena })
                                                }
                                            );

                                            if (response.ok) {
                                                setMensaje("✅ Contraseña actualizada");
                                                setTimeout(() => setMostrarModal(false), 1500);
                                            } else {
                                                setMensaje("❌ Error al actualizar");
                                            }
                                        } catch (err) {
                                            setMensaje("❌ Error de conexión");
                                        }
                                    }}
                                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                                >
                                    Guardar
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
