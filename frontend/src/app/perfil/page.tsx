"use client";

import {useEffect, useState, useRef} from "react";
import {useRouter} from "next/navigation";
import axios from "axios";
import {jwtDecode} from "jwt-decode";
import {UserCircle} from "lucide-react";
import {motion, AnimatePresence} from "framer-motion";

interface UsuarioInfo {
    id?: number;
    nombres: string;
    apellidoPaterno: string;
    apellidoMaterno: string;
    correo: string;
    telefono: string;
    sexo: string;
    rol: string;
    direccion: string;
    pais: string;
    estado: string;
    ciudad: string;
    codigoPostal: string;
    edad: number;
    verificacionDosPasos: boolean;
    imagenUrl?: string;
}

export default function PerfilPage() {
    const router = useRouter();
    const [user, setUser] = useState<UsuarioInfo | null>(null);
    const [mostrarCambio, setMostrarCambio] = useState(false);
    const [contrasenaActual, setContrasenaActual] = useState("");
    const [nuevaContrasena, setNuevaContrasena] = useState("");
    const [confirmarContrasena, setConfirmarContrasena] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [mostrarEditarPerfil, setMostrarEditarPerfil] = useState(false);
    const [perfilEdit, setPerfilEdit] = useState<UsuarioInfo | null>(null);
    const [erroresPerfil, setErroresPerfil] = useState<any>({});
    const [actualizandoPerfil, setActualizandoPerfil] = useState(false);
    const [imagenPreview, setImagenPreview] = useState<string | null>(null);
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const inputAvatarRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            router.push("/login");
            return;
        }

        try {
            const decoded: any = jwtDecode(token);
            const correo = decoded.sub || decoded.correo;

            axios
            .get(`http://localhost:8080/api/usuarios/perfil?correo=${correo}`)
            .then((res) => {
                setUser(res.data);
            })
            .catch(() => router.push("/login"));
        } catch (err) {
            router.push("/login");
        }
    }, [router]);

    const handleToggle2FA = async (checked: boolean) => {
        try {
            const correo = user?.correo;
            const activo = checked;
            await axios.put(`http://localhost:8080/api/usuarios/verificacion-dos-pasos/${correo}`, {activo});
            setUser((prev) => (prev ? {...prev, verificacionDosPasos: activo} : prev));
        } catch (err) {
            console.error("Error al cambiar verificación 2FA", err);
        }
    };

    // Cuando seleccionas un archivo, genera preview
    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setAvatarFile(file);

        const reader = new FileReader();
        reader.onload = (ev: any) => {
            setImagenPreview(ev.target.result);
        };
        reader.readAsDataURL(file);
    };

    // Para subir avatar a tu backend, asumiendo un endpoint de tipo multipart
    const subirAvatar = async (file: File) => {
        const formData = new FormData();
        formData.append("archivo", file);

        // Puedes cambiar el endpoint a donde lo mandes
        const res = await fetch(`http://localhost:8080/api/usuarios/subir-avatar/${perfilEdit?.id}`, {
            method: "POST",
            body: formData,
        });
        if (!res.ok) throw new Error("Error al subir avatar");
        const data = await res.json();
        return data.imagenUrl; // <-- así debe responder el backend: { imagenUrl: "https://..." }
    };

    const handleGuardarPerfil = async () => {
        // Validación
        const errores: any = {};
        if (!perfilEdit?.nombres || perfilEdit.nombres.trim().length < 2)
            errores.nombres = "El nombre es obligatorio y debe tener al menos 2 caracteres.";
        if (!perfilEdit?.apellidoPaterno || perfilEdit.apellidoPaterno.trim().length < 2)
            errores.apellidoPaterno = "El apellido paterno es obligatorio.";
        if (!perfilEdit?.apellidoMaterno || perfilEdit.apellidoMaterno.trim().length < 2)
            errores.apellidoMaterno = "El apellido materno es obligatorio.";
        if (!perfilEdit?.telefono || perfilEdit.telefono.length < 7)
            errores.telefono = "El teléfono es obligatorio y debe tener al menos 7 dígitos.";
        if (!perfilEdit?.pais) errores.pais = "El país es obligatorio.";
        if (!perfilEdit?.estado) errores.estado = "El estado es obligatorio.";
        if (!perfilEdit?.ciudad) errores.ciudad = "La ciudad es obligatoria.";
        if (!perfilEdit?.direccion) errores.direccion = "La dirección es obligatoria.";

        setErroresPerfil(errores);
        if (Object.keys(errores).length > 0) return;

        setActualizandoPerfil(true);
        try {
            const payload = {...perfilEdit};

            const res = await fetch(`http://localhost:8080/api/usuarios/actualizar-perfil/${perfilEdit?.id}`, {
                method: "PUT",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(payload),
            });
            if (res.ok) {
                alert("✅ Perfil actualizado correctamente");
                setMostrarEditarPerfil(false);
                setUser(payload); // Actualiza vista principal
                setImagenPreview(null);
                setAvatarFile(null);
            } else {
                const msg = await res.text();
                alert("❌ " + msg);
            }
        } catch (err) {
            alert("❌ Error al actualizar perfil");
        }
        setActualizandoPerfil(false);
    };

    if (!user) {
        return <div className="min-h-screen flex items-center justify-center text-gray-600">Cargando perfil...</div>;
    }

    return (
        <div className="min-h-screen bg-[#f4f7fa] flex flex-col items-center py-12 px-4 font-sans">
            <div className="w-full max-w-2xl flex justify-between mb-4">
                <button
                    onClick={() => {
                        const rol = user?.rol.toLowerCase();
                        router.push(`/dashboards/${rol}`);
                    }}
                    className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition"
                >
                    ← Regresar
                </button>

                <div className="space-x-4 flex items-center">
                    <label className="flex items-center cursor-pointer gap-2">
                        <span className="text-sm font-medium text-gray-700">2FA:</span>
                        <input
                            type="checkbox"
                            checked={user.verificacionDosPasos}
                            onChange={(e) => handleToggle2FA(e.target.checked)}
                            className="w-5 h-5 text-[#4FA2D4] bg-gray-100 border-gray-300 rounded focus:ring-[#4FA2D4]"
                        />
                        <span className="text-sm">{user.verificacionDosPasos ? "Activado" : "Desactivado"}</span>
                    </label>

                    <button
                        onClick={() => setMostrarCambio(!mostrarCambio)}
                        className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600"
                    >
                        Cambiar contraseña
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-2xl">
                <div className="flex flex-col items-center text-center">
                    <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center mb-4 overflow-hidden border shadow-inner">
                        {user.imagenUrl ? (
                            <img
                                src={user.imagenUrl}
                                alt="Avatar"
                                className="w-full h-full object-cover rounded-full"
                            />
                        ) : (
                            <UserCircle size={48} className="text-gray-500" />
                        )}
                    </div>
                    <h2 className="text-2xl font-bold text-[#2E2E2E]">
                        {user.nombres} {user.apellidoPaterno} {user.apellidoMaterno}
                    </h2>
                    <p className="text-gray-500">{user.correo}</p>
                </div>

                <button
                    onClick={() => {
                        setPerfilEdit({...user});
                        setImagenPreview(user.imagenUrl || null);
                        setAvatarFile(null);
                        setErroresPerfil({});
                        setMostrarEditarPerfil(true);
                    }}
                    className="bg-[#4FA2D4] text-white px-4 py-2 rounded-full font-bold flex items-center gap-1 mt-3 hover:bg-[#3b90c3] transition"
                >
                    Editar perfil
                </button>

                <div className="grid grid-cols-2 gap-4 mt-8 text-sm text-gray-700">
                    <p>
                        <strong>Rol:</strong> {user.rol}
                    </p>
                    <p>
                        <strong>Edad:</strong> {user.edad}
                    </p>
                    <p>
                        <strong>Sexo:</strong> {user.sexo}
                    </p>
                    <p>
                        <strong>Teléfono:</strong> {user.telefono}
                    </p>
                    <p>
                        <strong>Dirección:</strong> {user.direccion}
                    </p>
                    <p>
                        <strong>Ciudad:</strong> {user.ciudad}
                    </p>
                    <p>
                        <strong>Estado:</strong> {user.estado}
                    </p>
                    <p>
                        <strong>País:</strong> {user.pais}
                    </p>
                    <p>
                        <strong>Código Postal:</strong> {user.codigoPostal}
                    </p>
                </div>

                {mostrarCambio && (
                    <form
                        onSubmit={async (e) => {
                            e.preventDefault();

                            if (nuevaContrasena !== confirmarContrasena) {
                                setMensaje("❌ Las contraseñas no coinciden");
                                return;
                            }

                            try {
                                await axios.put("http://localhost:8080/api/usuarios/cambiar-contrasena", {
                                    correo: user?.correo,
                                    contrasenaActual,
                                    nuevaContrasena,
                                });

                                setMensaje("✅ Contraseña actualizada correctamente");
                                setContrasenaActual("");
                                setNuevaContrasena("");
                                setConfirmarContrasena("");
                                setMostrarCambio(false);
                            } catch (err: any) {
                                setMensaje(err.response?.data || "❌ Error al actualizar contraseña");
                            }
                        }}
                        className="mt-8 space-y-4"
                    >
                        <input
                            type="password"
                            placeholder="Contraseña actual"
                            className="w-full border px-3 py-2 rounded"
                            value={contrasenaActual}
                            onChange={(e) => setContrasenaActual(e.target.value)}
                            required
                        />
                        <input
                            type="password"
                            placeholder="Nueva contraseña"
                            className="w-full border px-3 py-2 rounded"
                            value={nuevaContrasena}
                            onChange={(e) => setNuevaContrasena(e.target.value)}
                            required
                        />
                        <input
                            type="password"
                            placeholder="Confirmar nueva contraseña"
                            className="w-full border px-3 py-2 rounded"
                            value={confirmarContrasena}
                            onChange={(e) => setConfirmarContrasena(e.target.value)}
                            required
                        />
                        <button
                            type="submit"
                            className="bg-[#4FA2D4] text-white font-bold py-2 px-4 rounded hover:bg-[#3b90c3]"
                        >
                            Guardar contraseña
                        </button>
                        {mensaje && <p className="text-sm mt-2 text-center">{mensaje}</p>}
                    </form>
                )}
            </div>

            {/* MODAL DE EDICIÓN DE PERFIL */}
            <AnimatePresence>
                {mostrarEditarPerfil && perfilEdit && (
                    <motion.div
                        key="modal"
                        initial={{opacity: 0, y: 80}}
                        animate={{opacity: 1, y: 0}}
                        exit={{opacity: 0, y: 80}}
                        transition={{type: "spring", duration: 0.5}}
                        className="fixed inset-0 flex items-center justify-center z-50 bg-black/50"
                    >
                        <motion.div
                            initial={{scale: 0.95}}
                            animate={{scale: 1}}
                            exit={{scale: 0.95}}
                            transition={{type: "spring", duration: 0.4}}
                            className="bg-white rounded-2xl shadow-2xl border p-0 w-full max-w-lg relative flex flex-col"
                            style={{maxHeight: "90vh"}}
                        >
                            <div className="overflow-y-auto p-8 pt-6 pb-4 flex-1">
                                <h3 className="text-xl font-bold text-[#175A8B] mb-4 text-center">Editar Perfil</h3>

                                <div className="flex flex-col items-center mb-5">
                                    <div className="w-28 h-28 rounded-full bg-gray-100 border flex items-center justify-center overflow-hidden shadow-inner">
                                        {perfilEdit?.imagenUrl ? (
                                            <img
                                                src={perfilEdit.imagenUrl}
                                                alt="Avatar"
                                                className="w-full h-full object-cover rounded-full"
                                            />
                                        ) : (
                                            <UserCircle size={54} className="text-gray-400" />
                                        )}
                                    </div>
                                </div>

                                <div className="flex flex-col gap-3">
                                    {/* Resto de inputs */}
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
                                            onChange={(e) =>
                                                setPerfilEdit({...perfilEdit, apellidoPaterno: e.target.value})
                                            }
                                        />
                                        {erroresPerfil.apellidoPaterno && (
                                            <span className="text-red-600 text-xs">
                                                {erroresPerfil.apellidoPaterno}
                                            </span>
                                        )}
                                    </div>
                                    <div>
                                        <label className="font-semibold text-gray-700">Apellido Materno</label>
                                        <input
                                            type="text"
                                            className="w-full border px-3 py-2 rounded"
                                            value={perfilEdit.apellidoMaterno}
                                            onChange={(e) =>
                                                setPerfilEdit({...perfilEdit, apellidoMaterno: e.target.value})
                                            }
                                        />
                                    </div>
                                    <div>
                                        <label className="font-semibold text-gray-700">Correo</label>
                                        <input
                                            type="email"
                                            className="w-full border px-3 py-2 rounded bg-gray-100 text-gray-500"
                                            value={perfilEdit.correo}
                                            disabled // no editable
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
                            </div>
                            <div className="flex justify-end gap-2 p-6 pt-2 border-t bg-[#f9fbfc] rounded-b-2xl">
                                <button
                                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                                    onClick={() => setMostrarEditarPerfil(false)}
                                    disabled={actualizandoPerfil}
                                >
                                    Cancelar
                                </button>
                                <button
                                    className="px-4 py-2 bg-[#4FA2D4] text-white rounded hover:bg-[#3b90c3]"
                                    onClick={handleGuardarPerfil}
                                    disabled={actualizandoPerfil}
                                >
                                    {actualizandoPerfil ? "Guardando..." : "Guardar cambios"}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
