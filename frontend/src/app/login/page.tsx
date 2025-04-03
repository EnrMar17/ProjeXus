"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";

export default function LoginPage() {
    const router = useRouter();
    const [correo, setCorreo] = useState("");
    const [contrasena, setContrasena] = useState("");
    const [error, setError] = useState("");

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        try {
            const response = await axios.post("http://localhost:8080/api/usuarios/login", {
                correo,
                contrasena,
            });

            const { verificacionDosPasos } = response.data;

            if (verificacionDosPasos) {
                localStorage.setItem("correoPendienteVerificacion", correo);
                router.push("/login/metodo-confirmacion");
            } else {
                const tokenResponse = await axios.post("http://localhost:8080/api/usuarios/verificar-codigo-directo", {
                    correo,
                    contrasena,
                });

                const token = tokenResponse.data;
                localStorage.setItem("token", token);

                const decoded: any = jwtDecode(token);
                const rol = decoded.rol;

                if (rol === "administrador") {
                    router.push("/dashboards/administrador");
                } else if (rol === "juez") {
                    router.push("/dashboards/juez");
                } else {
                    router.push("/dashboards/participante");
                }
            }
        } catch (err: any) {
            const mensaje = err.response?.data;

            if (mensaje === "Este usuario requiere verificación en dos pasos") {
                localStorage.setItem("correoPendienteVerificacion", correo);
                router.push("/login/metodo-confirmacion");
            } else {
                setError(mensaje || "Error al iniciar sesión");
            }
        }
    };

    const handleGoogleLogin = async () => {
        await signIn("google", {
            callbackUrl: "/registro/participante/",
        });
    };

    return (
        <div
            className="min-h-screen flex flex-col items-center justify-center bg-cover bg-center px-4"
            style={{ backgroundImage: "url(/waves2.png)" }}
        >
            <div className="mb-6 text-center">
                <img src="/logo.png" alt="Logo" className="w-28 mx-auto mb-4" />
                <h1 className="text-2xl md:text-3xl font-bold text-[#2E2E2E] leading-tight">
                    Bienvenido a ProjeXus
                    <br />
                    <span className="text-gray-700 font-semibold">Ingresa a tu cuenta</span>
                </h1>
            </div>

            <div className="bg-white rounded-md shadow-md border-2 border-[#4FA2D4] p-10 w-full max-w-md">
                <p className="text-center text-gray-600 mb-6 font-medium">Es un placer tenerte aquí</p>

                {error && <div className="text-red-600 text-sm text-center mb-4">{error}</div>}

                <form onSubmit={handleLogin} className="space-y-4">
                    <input
                        type="email"
                        placeholder="Correo electrónico"
                        className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]"
                        required
                        value={correo}
                        onChange={(e) => setCorreo(e.target.value)}
                    />
                    <input
                        type="password"
                        placeholder="Contraseña"
                        className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]"
                        required
                        value={contrasena}
                        onChange={(e) => setContrasena(e.target.value)}
                    />
                    <button
                        type="submit"
                        className="w-full bg-[#4FA2D4] hover:bg-[#3b90c3] text-white font-bold py-2 px-4 rounded-md transition duration-200"
                    >
                        Iniciar Sesión
                    </button>

                    <p className="text-sm text-center text-gray-600 mt-2">
                        ¿Olvidaste tu contraseña?{" "}
                        <Link href="/login/recuperar_contra" className="text-[#4FA2D4] font-medium hover:underline">
                            Recuperarla aquí
                        </Link>
                    </p>
                </form>

                <div className="mt-3">
                    <button
                        onClick={handleGoogleLogin}
                        className="w-full bg-white border border-gray-300 hover:border-gray-400 text-[#2E2E2E] font-semibold py-2 px-4 rounded-md flex items-center justify-center gap-2 transition duration-200 mt-1"
                    >
                        <img src="/google-icon.png" alt="Google" className="w-5 h-5" />
                        Iniciar sesión con Google
                    </button>
                </div>

                <p className="mt-6 text-sm text-center text-gray-600">
                    ¿No tienes cuenta?{" "}
                    <Link href="/registro" className="text-[#4FA2D4] font-medium hover:underline">
                        Regístrate
                    </Link>
                </p>
            </div>
        </div>
    );
}
