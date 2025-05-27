"use client";

import {useRouter} from "next/navigation";
import {useEffect, useRef, useState} from "react";
import {Home, ClipboardList, FileText, Settings, UserCircle} from "lucide-react";
import {jwtDecode} from "jwt-decode";
import SubidaDocumentos from "@/components/ui/SubidaDocumentos";

interface UsuarioInfo {
    correo: string;
    rol: string;
    nombres: string;
    apellidoPaterno: string;
    apellidoMaterno: string;
    institucion?: string;
}

export default function JuezDashboard() {
    const router = useRouter();
    const profileRef = useRef<HTMLDivElement>(null);

    const [user, setUser] = useState<UsuarioInfo | null>(null);
    const [activeTab, setActiveTab] = useState("Inicio");
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [nombreInstitucion, setNombreInstitucion] = useState("Institución registrada");
    const [investigadorId, setInvestigadorId] = useState<number | null>(null);

    const [mostrarSubida, setMostrarSubida] = useState(false);

    const [form, setForm] = useState({
        tipoIdentificacion: "",
        claveIdentificacion: "",
        afiliaciones: "",
        institucionAdscripcion: "",
        nivelAcademico: "",
        gradoAcademico: "",
        especialidad: "",
        proyectosDestacados: "",
        documentosRequeridos: "",
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setForm({...form, [e.target.name]: e.target.value});
    };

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
        return () => document.removeEventListener("mousedown", handleClickOutside);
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
                    institucion: decoded.institucion,
                });
                fetch(`http://localhost:8080/api/usuarios/${decoded.id}/institucion`)
                .then((res) => res.text())
                .then((nombre) => setNombreInstitucion(nombre))
                .catch((err) => console.error("Error al obtener nombre de institución:", err));

                fetch(`http://localhost:8080/api/investigador/verificar-registro?correo=${decoded.sub}`)
                .then((res) => res.json())
                .then((completo) => {
                    if (!completo) setMostrarFormulario(true);
                })
                .catch((err) => console.error("Error al verificar investigador:", err));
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
                    <img src="/logo.png" alt="Logo" className="w-14 mt-4 mb-2" />
                    <h1 className="text-lg font-bold">ProjeXus</h1>
                </div>
                <nav className="flex flex-col space-y-2">
                    <button
                        onClick={() => handleNavigate("Inicio", "/dashboards/juez")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Inicio" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <Home size={18} /> Inicio
                    </button>
                    <button
                        onClick={() => handleNavigate("Proyectos", "/dashboards/juez/proyectos")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Proyectos" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <FileText size={18} /> Proyectos
                    </button>
                    <button
                        onClick={() => handleNavigate("Evaluaciones", "/dashboards/juez/evaluaciones")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Evaluaciones" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <ClipboardList size={18} /> Evaluaciones
                    </button>
                    <button
                        onClick={() => handleNavigate("Convocatorias", "/dashboards/juez/convocatorias")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Convocatorias" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <Settings size={18} /> Convocatorias
                    </button>
                </nav>
            </aside>

            {mostrarFormulario && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 overflow-y-auto">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-[95%] max-w-5xl flex flex-col items-center">
                        <h2 className="text-2xl font-bold mb-6 text-center text-[#0A2E5C]">
                            Completa tu registro como Investigador
                        </h2>
                        <form
                            onSubmit={async (e) => {
                                e.preventDefault();
                                const token = localStorage.getItem("token");
                                if (!token) return alert("Token no encontrado");

                                try {
                                    const decoded: any = jwtDecode(token);
                                    const usuarioId = decoded.id;

                                    const data = {
                                        usuarioId,
                                        claveIdentificacion: form.claveIdentificacion,
                                        afiliaciones: form.afiliaciones,
                                        institucionAdscripcion: nombreInstitucion,
                                        nivelAcademico: form.nivelAcademico,
                                        gradoAcademico: form.gradoAcademico,
                                        especialidad: form.especialidad,
                                        proyectosDestacados: "Por definirse",
                                        documentosRequeridos: "Pendiente",
                                    };

                                    const res = await fetch("http://localhost:8080/api/investigador/guardar-datos", {
                                        method: "POST",
                                        headers: {"Content-Type": "application/json"},
                                        body: JSON.stringify(data),
                                    });

                                    const json = await res.json();
                                    console.log("Respuesta backend:", json); // 👈 esto te ayudará a depurar

                                    if (res.ok && json.usuarioId) {
                                        localStorage.setItem("usuarioId", json.usuarioId.toString());
                                        setInvestigadorId(json.usuarioId);
                                        setMostrarFormulario(false);
                                        setMostrarSubida(true);
                                        alert("✅ Datos académicos guardados correctamente");
                                    } else {
                                        alert("❌ Error al guardar los datos: " + (json.mensaje || "sin detalles"));
                                    }
                                } catch (err) {
                                    console.error("Error al guardar datos:", err);
                                    alert("Error inesperado");
                                }
                            }}
                            className="grid grid-cols-1 gap-4 max-w-xl w-full"
                        >
                            <input
                                name="claveIdentificacion"
                                placeholder="Clave de Identificación"
                                required
                                onChange={handleChange}
                                className="px-3 py-2 border rounded"
                            />
                            <input
                                list="afiliaciones-sugeridas"
                                name="afiliaciones"
                                placeholder="Escribe o selecciona tu afiliación"
                                onChange={handleChange}
                                className="px-3 py-2 border rounded"
                            />
                            <datalist id="afiliaciones-sugeridas">
                                <option value="IEEE" />
                                <option value="ACM" />
                                <option value="AMIB" />
                                <option value="CONACYT" />
                                <option value="Colegio de Ingenieros Mecánicos y Electricistas" />
                                <option value="Red Nacional de Investigadores" />
                                <option value="Academia Mexicana de Ciencias" />
                                <option value="Consejo Mexicano de Medicina General" />
                            </datalist>
                            <select
                                name="gradoAcademico"
                                required
                                onChange={handleChange}
                                className="px-3 py-2 border rounded"
                            >
                                <option value="">Selecciona un grado académico</option>
                                <option value="Maestría">Maestría</option>
                                <option value="Doctorado">Doctorado</option>
                            </select>
                            <select
                                name="especialidad"
                                required
                                onChange={handleChange}
                                defaultValue=""
                                className="px-3 py-2 border rounded"
                            >
                                <option value="" disabled>
                                    Selecciona tu especialidad
                                </option>
                                <option value="Ingeniería Biomédica">Ingeniería Biomédica</option>
                                <option value="Ciencias de la Computación">Ciencias de la Computación</option>
                                <option value="Ingeniería Eléctrica">Ingeniería Eléctrica</option>
                                <option value="Inteligencia Artificial">Inteligencia Artificial</option>
                                <option value="Educación">Educación</option>
                                <option value="Medicina">Medicina</option>
                                <option value="Matemáticas Aplicadas">Matemáticas Aplicadas</option>
                                <option value="Física Médica">Física Médica</option>
                            </select>
                            <input
                                type="text"
                                value={nombreInstitucion}
                                disabled
                                className="bg-gray-100 text-gray-700 px-3 py-2 rounded"
                            />
                            <button type="submit" className="bg-blue-600 text-white py-2 rounded hover:bg-blue-700">
                                Guardar información académica
                            </button>
                        </form>
                        {mostrarSubida && investigadorId && (
                            <div className="mt-10 w-full max-w-xl">
                                <SubidaDocumentos investigadorId={investigadorId} />
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Contenido principal */}
            <div className="flex-1 p-8"> ... </div>
        </div>
    );
}
