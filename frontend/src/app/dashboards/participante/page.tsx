"use client";

import {useRouter} from "next/navigation";
import {useEffect, useRef, useState} from "react";
import {jwtDecode} from "jwt-decode";
import {Home, Users, FileText, ClipboardList, Bell, UserCircle} from "lucide-react";
import axios from "axios";

interface UsuarioInfo {
    correo: string;
    rol: string;
    nombres: string;
    apellidoPaterno: string;
    apellidoMaterno: string;
    verificacionDosPasos: boolean;
}

export default function UsuarioDashboard() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState("Inicio");
    const [user, setUser] = useState<UsuarioInfo | null>(null);
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const profileRef = useRef<HTMLDivElement>(null);

    const logout = () => {
        localStorage.removeItem("token");
        router.push("/login");
    };

    const handleNavigate = (tab: string, path: string) => {
        setActiveTab(tab);
        router.push(path);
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
        const token = localStorage.getItem("token");
        if (token) {
            try {
                const decoded: any = jwtDecode(token);
                const correo = decoded.sub;

                axios.get(`http://localhost:8080/api/usuarios/perfil?correo=${correo}`).then((res) => {
                    const {correo, rol, nombres, apellidoPaterno, apellidoMaterno, verificacionDosPasos} = res.data;
                    setUser({correo, rol, nombres, apellidoPaterno, apellidoMaterno, verificacionDosPasos});
                });
            } catch (err) {
                console.error("Token inválido", err);
                logout();
            }
        } else {
            logout();
        }
    }, []);

    return (
        <div className="min-h-screen flex font-sans">
            {/* Sidebar */}
            <aside className="w-60 bg-[#0A2E5C] text-white flex flex-col py-6 px-4">
                <div className="flex flex-col items-center mb-6">
                    <img src="/logo.png" alt="Logo" className="w-14 mt-4 mb-2" />
                    <h1 className="text-lg font-bold">ProjeXus</h1>
                </div>

                <nav className="flex flex-col space-y-2">
                    <button
                        onClick={() => handleNavigate("Inicio", "/dashboards/participante")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Inicio" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <Home size={20} /> Inicio
                    </button>

                    <button
                        onClick={() => handleNavigate("Equipo", "/dashboards/participante/equipo")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Equipo" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <Users size={20} /> Equipo
                    </button>

                    <button
                        onClick={() => handleNavigate("Proyecto", "/dashboards/participante/proyecto")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Proyecto" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <FileText size={20} /> Proyecto
                    </button>

                    <button
                        onClick={() => handleNavigate("Evaluaciones", "/dashboards/participante/evaluaciones")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Evaluaciones" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <ClipboardList size={20} /> Evaluaciones
                    </button>

                    <button
                        onClick={() => handleNavigate("Convocatorias", "/dashboards/participante/convocatorias")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Convocatorias" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <ClipboardList size={20} /> Convocatorias
                    </button>
                </nav>
            </aside>

            {/* Contenido Principal */}
            <div className="flex-1 p-8">
                {/* Menú superior */}
                <div className="flex justify-end mb-4 relative" ref={profileRef}>
                    <Bell size={24} className="text-[#4FA2D4] mr-4 cursor-pointer" />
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

                <div className="flex flex-col items-start justify-start w-full mt-16 ml-40">
                    <h1 className="text-4xl font-bold text-[#2E2E2E] mb-12">Bienvenido a ProjeXus</h1>

                    <div className="flex flex-col gap-6">
                        <button
                            onClick={() => router.push("/dahsboards/proyecto")}
                            className="flex items-center gap-4 px-6 py-4 bg-[#f0faff] shadow-md rounded-lg hover:bg-[#e4f4ff] transition text-left w-[340px]"
                        >
                            <FileText size={30} className="text-[#4FA2D4]" />
                            <div>
                                <h2 className="text-lg font-semibold text-[#2E2E2E]">Proyecto</h2>
                                <p className="text-sm text-gray-600">Revisa los detalles de tu proyecto</p>
                            </div>
                        </button>

                        <button
                            onClick={() => router.push("/dahsboards/equipo")}
                            className="flex items-center gap-4 px-6 py-4 bg-white shadow-md rounded-lg hover:bg-[#f5faff] transition text-left w-[340px]"
                        >
                            <Users size={30} className="text-[#4FA2D4]" />
                            <div>
                                <h2 className="text-lg font-semibold text-[#2E2E2E]">Equipo</h2>
                                <p className="text-sm text-gray-600">Revisa los detalles de tu equipo</p>
                            </div>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
