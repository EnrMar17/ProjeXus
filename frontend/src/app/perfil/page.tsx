"use client";

import {useEffect, useState} from "react";
import {useRouter} from "next/navigation";
import axios from "axios";
import {jwtDecode} from "jwt-decode";
import {UserCircle} from "lucide-react";

interface UsuarioInfo {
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
}

export default function PerfilPage() {
    const router = useRouter();
    const [user, setUser] = useState<UsuarioInfo | null>(null);
    const [mostrarCambio, setMostrarCambio] = useState(false);
    const [contrasenaActual, setContrasenaActual] = useState("");
    const [nuevaContrasena, setNuevaContrasena] = useState("");
    const [confirmarContrasena, setConfirmarContrasena] = useState("");
    const [mensaje, setMensaje] = useState("");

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

            await axios.put(`http://localhost:8080/api/usuarios/verificacion-dos-pasos/${correo}`, {
                activo,
            });

            setUser((prev) => (prev ? {...prev, verificacionDosPasos: activo} : prev));
        } catch (err) {
            console.error("Error al cambiar verificación 2FA", err);
        }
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
                    <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center mb-4">
                        <UserCircle size={48} className="text-gray-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-[#2E2E2E]">
                        {user.nombres} {user.apellidoPaterno} {user.apellidoMaterno}
                    </h2>
                    <p className="text-gray-500">{user.correo}</p>
                </div>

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
        </div>
    );
}
