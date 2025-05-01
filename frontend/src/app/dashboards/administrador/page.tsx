"use client";

import {useRouter} from "next/navigation";
import {useEffect, useRef, useState} from "react";
import {jwtDecode} from "jwt-decode";
import {Users, FileText, BarChart2, Home, Settings, Bell, Users2, UserCircle, X} from "lucide-react";

interface UsuarioInfo {
    correo: string;
    rol: string;
    nombres: string;
    apellidoPaterno: string;
    apellidoMaterno: string;
}

export default function AdminDashboard() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState("Inicio");
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const [showProfileModal, setShowProfileModal] = useState(false);
    const profileRef = useRef<HTMLDivElement>(null);
    const [user, setUser] = useState<UsuarioInfo | null>(null);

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
                setUser({
                    correo: decoded.sub,
                    rol: decoded.rol,
                    nombres: decoded.nombres,
                    apellidoPaterno: decoded.apellidoPaterno,
                    apellidoMaterno: decoded.apellidoMaterno,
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
            <aside className="w-60 bg-[#0A2E5C] text-white flex flex-col py-6 px-4">
                <div className="flex flex-col items-center mb-6">
                    <img src="/logo.png" alt="Logo" className="w-16 mt-2 mb-1" />
                    <h1 className="text-lg font-bold">ProjeXus</h1>
                </div>
                <nav className="flex flex-col space-y-2">
                    <button
                        onClick={() => handleNavigate("Inicio", "/dashboards/administrador")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Inicio" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <Home size={18} /> Inicio
                    </button>

                    <button
                        onClick={() => handleNavigate("Jueces", "/dashboards/administrador/jueces")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Jueces" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <Users2 size={18} /> Jueces
                    </button>

                    <button
                        onClick={() => handleNavigate("Proyectos", "/dashboards/administrador/proyectos")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Proyectos" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <FileText size={18} /> Proyectos
                    </button>

                    <button
                        onClick={() => handleNavigate("Equipos", "/dashboards/administrador/equipos")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Equipos" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <Users2 size={18} /> Equipos
                    </button>

                    <button
                        onClick={() => handleNavigate("Convocatorias", "/dashboards/administrador/convocatorias")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Convocatorias" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <Settings size={18} /> Convocatorias
                    </button>

                    <button
                        onClick={() => handleNavigate("Estadisticas", "/dashboards/administrador/estadisticas")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Estadisticas" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <BarChart2 size={18} /> Estadísticas
                    </button>

                    <button
                        onClick={() => handleNavigate("Usuarios", "/dashboards/administrador/usuarios")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Usuarios" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <UserCircle size={18} /> Usuarios
                    </button>
                    <button
                        onClick={() => handleNavigate("Usuarios", "/dashboards/administrador/instituciones")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Instituciones" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <UserCircle size={18} /> Instituciones
                    </button>
                </nav>
            </aside>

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
                {/* Contenido principal */}
                <div className="flex flex-col justify-start w-full mt-16 ml-16">
                    <h1 className="text-4xl font-bold text-[#2E2E2E] mb-12">Bienvenido a ProjeXus</h1>

                    <div className="flex flex-col gap-6">
                        <button
                            onClick={() => router.push("/dashboards/admin/usuarios")}
                            className="flex items-center gap-4 px-6 py-4 bg-white shadow-md rounded-lg hover:bg-[#f0faff] transition text-left w-[420px]"
                        >
                            <Users size={28} className="text-[#4FA2D4]" />
                            <div>
                                <h2 className="text-lg font-semibold text-[#2E2E2E]">Administrar</h2>
                                <p className="text-sm text-gray-600">
                                    Administra los Proyectos, Jueces y Equipos registrados
                                </p>
                            </div>
                        </button>

                        <button
                            onClick={() => router.push("/dashboards/admin/proyectos")}
                            className="flex items-center gap-4 px-6 py-4 bg-white shadow-md rounded-lg hover:bg-[#f0faff] transition text-left w-[420px]"
                        >
                            <FileText size={28} className="text-[#4FA2D4]" />
                            <div>
                                <h2 className="text-lg font-semibold text-[#2E2E2E]">Proyectos</h2>
                                <p className="text-sm text-gray-600">
                                    Revisa los proyectos registrados hasta el momento
                                </p>
                            </div>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
