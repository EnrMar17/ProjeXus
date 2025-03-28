"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegistroPage() {
    const router = useRouter();
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-white px-4">
            {/* Logo y Encabezado */}
            <div className="text-center mb-6">
                <img src="/logo.png" alt="Logo" className="w-24 mx-auto mb-4" />
                <h1 className="text-2xl font-bold text-gray-800">Bienvenido</h1>
                <p className="text-gray-600 font-medium">Crea tu cuenta</p>
            </div>

            {/* Formulario */}
            <div className="bg-white rounded-md shadow-md border border-gray-200 p-8 w-full max-w-md">
                <p className="text-center text-sm text-gray-600 mb-6">
                    Es un placer darte la bienvenida
                </p>

                <form className="space-y-4">
                    <input
                        type="text"
                        placeholder="Nombre"
                        className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]"
                        required
                    />
                    <input
                        type="text"
                        placeholder="Apellidos"
                        className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]"
                        required
                    />
                    <input
                        type="email"
                        placeholder="Correo Institucional"
                        className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]"
                        required
                    />

                    <div className="text-center text-gray-700 font-medium pt-2">Soy</div>

                    <div className="flex flex-col gap-3 mt-2">
                        <button
                            type="button"
                            onClick={() => router.push("/registro/participante")}
                            className="bg-[#4FA2D4] hover:bg-[#3b90c3] text-white font-semibold py-2 rounded transition"
                        >
                            Participante
                        </button>
                        <button
                            type="button"
                            onClick={() => router.push("/registro/juez")}
                            className="bg-[#4FA2D4] hover:bg-[#3b90c3] text-white font-semibold py-2 rounded transition"
                        >
                            Juez
                        </button>
                    </div>
                </form>

                <p className="text-sm text-center mt-6 text-gray-600">
                    ¿Ya tienes una cuenta?{" "}
                    <Link href="/login" className="text-[#4FA2D4] hover:underline">
                        Inicia Sesión
                    </Link>
                </p>
            </div>
        </div>
    );
}
