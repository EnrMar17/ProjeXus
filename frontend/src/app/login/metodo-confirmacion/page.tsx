"use client";

import { API_URL } from "@/lib/api";
import {useState, useEffect} from "react";
import {useRouter} from "next/navigation";
import axios from "axios";
import {jwtDecode} from "jwt-decode";

export default function VerificarCodigoPage() {
    const router = useRouter();
    const [codigo, setCodigo] = useState("");
    const [correo, setCorreo] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        const correoGuardado = localStorage.getItem("correoPendienteVerificacion");
        if (correoGuardado) {
            setCorreo(correoGuardado);
        } else {
            router.push("/login");
        }
    }, [router]);

    const handleVerificar = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const response = await axios.post(`${API_URL}/api/usuarios/verificar-codigo`, {
                correo,
                codigo,
            });

            const token = response.data;

            // ✅ Guardar el token
            localStorage.setItem("token", token);

            // 🔍 Decodificar el token para obtener el rol
            const decoded: any = jwtDecode(token);
            const rol = decoded.rol;

            // 🚀 Redirigir según el rol
            if (rol === "administrador") {
                router.push("/dashboards/administrador");
            } else if (rol === "juez") {
                router.push("/dashboards/juez");
            } else {
                router.push("/dashboards/");
            }
        } catch (err: any) {
            setError(err.response?.data?.message || "Código incorrecto o expirado");
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-white px-4 text-center font-sans">
            <img src="/logo.png" alt="Logo" className="w-24 mb-4" />
            <h1 className="text-2xl font-bold text-[#2E2E2E] mb-2">Verificación de Código</h1>
            <p className="text-sm text-gray-600 mb-6">Ingresa el código que recibiste por correo</p>

            <form onSubmit={handleVerificar} className="w-full max-w-sm space-y-4">
                <input
                    type="text"
                    placeholder="Código de verificación"
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]"
                    required
                />
                <button
                    type="submit"
                    className="w-full bg-[#4FA2D4] hover:bg-[#3b90c3] text-white font-bold py-2 px-4 rounded-md transition duration-200"
                >
                    Verificar
                </button>

                {error && <p className="text-red-600 text-sm">{error}</p>}
            </form>
        </div>
    );
}
