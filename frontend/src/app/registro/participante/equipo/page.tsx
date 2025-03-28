"use client";
import { useRouter } from "next/navigation";

export default function SeleccionEquipoPage() {
    const router = useRouter();

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#fdfbfb] px-4 font-sans text-center">
            <img src="/logo.png" alt="Logo" className="w-20 mb-4" />
            <h1 className="text-2xl font-bold text-gray-800">ProjeXus</h1>
            <h2 className="text-xl font-semibold text-gray-700 mt-1 mb-6">
                Crea un equipo o ingresa a uno existente
            </h2>

            <div className="bg-white border shadow-md rounded-xl p-8 w-full max-w-md space-y-4">
                <button
                    onClick={() => router.push("/registro/participante/equipo/unirse")}
                    className="w-full bg-[#4FA2D4] hover:bg-[#3b90c3] text-white font-semibold py-2 rounded transition"
                >
                    Unirme a un equipo
                </button>
                <button
                    onClick={() => router.push("/registro/participante/equipo/crear")}
                    className="w-full bg-[#4FA2D4] hover:bg-[#3b90c3] text-white font-semibold py-2 rounded transition"
                >
                    Crear un equipo
                </button>

            </div>

            {/* Línea de progreso */}
            <div className="mt-12 flex justify-center items-center gap-8 text-sm text-gray-600">
                <div className="flex flex-col items-center">
                    <div className="w-4 h-4 bg-[#4FA2D4] rounded-full mb-1"></div>
                    <p className="text-xs text-center leading-4">
                        Datos Principales <br /> Nombre y correo
                    </p>
                </div>
                <div className="w-8 h-1 bg-gray-300 rounded"></div>
                <div className="flex flex-col items-center">
                    <div className="w-4 h-4 bg-[#4FA2D4] rounded-full mb-1"></div>
                    <p className="text-xs text-center leading-4">
                        Escoge una contraseña <br /> segura
                    </p>
                </div>
                <div className="w-8 h-1 bg-gray-300 rounded"></div>
                <div className="flex flex-col items-center">
                    <div className="w-4 h-4 bg-[#4FA2D4] rounded-full mb-1"></div>
                    <p className="text-xs text-center leading-4">
                        Únete o crea tu equipo <br /> Comienza a colaborar
                    </p>
                </div>
            </div>
        </div>
    );
}
