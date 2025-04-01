"use client";

import {useRouter} from "next/navigation";
import {LogOut} from "lucide-react";

export default function CerrarSesionButton() {
    const router = useRouter();

    const cerrarSesion = () => {
        localStorage.removeItem("token"); // 🔒 Elimina el JWT u otro dato
        router.push("/login"); // ⏩ Redirige al login
    };

    return (
        <button
            onClick={cerrarSesion}
            className="flex items-center gap-2 px-4 py-2 bg-[#4FA2D4] text-white rounded hover:bg-[#3b90c3]"
        >
            <LogOut size={18} /> Cerrar Sesión
        </button>
    );
}
