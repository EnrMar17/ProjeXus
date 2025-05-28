"use client";

import {useRouter} from "next/navigation";
import {useEffect, useRef, useState} from "react";
import {jwtDecode} from "jwt-decode";
import {
    Users,
    FileText,
    BarChart2,
    Home,
    Settings,
    Bell,
    Users2,
    UserCircle,
    X,
    Plus,
    UserPlus,
    TrendingUp,
    UserCheck,
} from "lucide-react";
import {format} from "date-fns";
import {motion, useMotionValue, useSpring, useAnimationFrame} from "framer-motion";
import {CalendarCheck2} from "lucide-react";
import {Clock} from "lucide-react";

const statsMock = {
    juecesValidados: 78, // porcentaje
    proyectosMes: 17,
    usuariosSemana: 9,
    proyectosEquipos: 12,
    proyectosIndividual: 5,
};

function AnimatedNumber({value, duration = 1.2}) {
    const motionValue = useMotionValue(0);
    const spring = useSpring(motionValue, {duration});
    const ref = useRef(null);

    // Actualiza el valor cuando cambia la prop
    useEffect(() => {
        motionValue.set(value);
    }, [value, motionValue]);

    useAnimationFrame(() => {
        if (ref.current) {
            ref.current.textContent = Math.floor(spring.get()).toLocaleString();
        }
    });

    return <span ref={ref} />;
}

function KpiCard({title, value, icon, onClick}) {
    return (
        <motion.button
            whileHover={{scale: 1.07, boxShadow: "0 10px 25px 0 rgba(79,162,212,0.16)"}}
            transition={{type: "spring", stiffness: 400, damping: 18}}
            className="flex items-center gap-4 p-6 bg-white rounded-2xl shadow hover:bg-[#e7f6ff] transition-all duration-200 w-full cursor-pointer"
            onClick={onClick}
            type="button"
        >
            <div className="bg-[#E6F4FA] rounded-full p-3">{icon}</div>
            <div>
                <div className="text-2xl font-bold">
                    <AnimatedNumber value={value} />
                </div>
                <div className="text-sm text-gray-600">{title}</div>
            </div>
        </motion.button>
    );
}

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
    const [convocatoriasRecientes, setConvocatoriasRecientes] = useState([]);
    const [eventosProximos, setEventosProximos] = useState([]);
    const [actividadReciente, setActividadReciente] = useState([]);

    useEffect(() => {
        // Función para traer la actividad reciente
        const fetchActividad = () => {
            fetch("http://localhost:8080/api/actividad/recientes?limite=8")
            .then((res) => res.json())
            .then((data) => setActividadReciente(data))
            .catch((err) => console.error("Error obteniendo actividad:", err));
        };

        // Llama una vez al cargar
        fetchActividad();

        // Llama cada 10 segundos
        const interval = setInterval(fetchActividad, 10000);

        // Limpia el intervalo al desmontar
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        fetch("http://localhost:8080/api/convocatorias/eventos-proximos?limite=5")
        .then((res) => res.json())
        .then((data) => setEventosProximos(data))
        .catch((err) => console.error("Error obteniendo eventos:", err));
    }, []);

    useEffect(() => {
        fetch("http://localhost:8080/api/convocatorias/recientes")
        .then((res) => res.json())
        .then((data) => setConvocatoriasRecientes(data))
        .catch((err) => console.error("Error obteniendo convocatorias recientes:", err));
    }, []);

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

    // Estado para KPIs
    const [kpis, setKpis] = useState({
        usuarios: 0,
        jueces: 0,
        proyectos: 0,
        convocatorias: 0,
    });

    useEffect(() => {
        async function fetchKPIs() {
            try {
                const [usuarios, jueces, proyectos, convocatorias] = await Promise.all([
                    fetch("http://localhost:8080/api/dashboard/usuarios/count").then((res) => res.json()),
                    fetch("http://localhost:8080/api/dashboard/jueces/count").then((res) => res.json()),
                    fetch("http://localhost:8080/api/dashboard/proyectos/count").then((res) => res.json()),
                    fetch("http://localhost:8080/api/dashboard/convocatorias/count").then((res) => res.json()),
                ]);
                setKpis({
                    usuarios: usuarios.total,
                    jueces: jueces.total,
                    proyectos: proyectos.total,
                    convocatorias: convocatorias.total,
                });
            } catch (err) {
                console.error("Error obteniendo KPIs:", err);
            }
        }
        fetchKPIs();
    }, []);

    return (
        <div className="min-h-screen flex font-sans">
            <aside className="fixed top-0 left-0 w-60 h-screen bg-[#0A2E5C] text-white flex flex-col py-6 px-4 z-50">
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
                <main className="flex-1 p-10 relative ml-60">
                    <div className="flex flex-col items-center justify-center w-full mt-12">
                        <div className="flex flex-col items-center mb-10">
                            {/* Animación de Bienvenida */}
                            <motion.h1
                                className="text-4xl sm:text-5xl font-extrabold text-[#0A2E5C] mb-4 drop-shadow-md"
                                initial={{opacity: 0, y: -30, scale: 0.9}}
                                animate={{opacity: 1, y: 0, scale: 1}}
                                transition={{duration: 0.7, type: "spring"}}
                            >
                                Bienvenido a <span className="text-[#4FA2D4] drop-shadow-lg">ProjeXus</span>
                            </motion.h1>
                            {/* Nombre del usuario animado */}
                            {user?.nombres && (
                                <motion.div
                                    className="text-2xl sm:text-3xl font-bold text-[#4FA2D4] mt-2"
                                    initial={{opacity: 0, y: 20}}
                                    animate={{opacity: 1, y: 0}}
                                    transition={{duration: 0.8, delay: 0.4, type: "spring"}}
                                >
                                    {user.nombres}
                                </motion.div>
                            )}
                        </div>

                        <div className="w-full flex justify-center mb-2">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12 max-w-6xl w-full">
                                <KpiCard
                                    title="Usuarios"
                                    value={kpis.usuarios}
                                    icon={<Users size={28} className="text-[#4FA2D4]" />}
                                    onClick={() => router.push("/dashboards/administrador/usuarios")}
                                />
                                <KpiCard
                                    title="Jueces"
                                    value={kpis.jueces}
                                    icon={<Users2 size={28} className="text-[#4FA2D4]" />}
                                    onClick={() => router.push("/dashboards/administrador/jueces")}
                                />
                                <KpiCard
                                    title="Proyectos"
                                    value={kpis.proyectos}
                                    icon={<BarChart2 size={28} className="text-[#4FA2D4]" />}
                                    onClick={() => router.push("/dashboards/administrador/proyectos")}
                                />
                                <KpiCard
                                    title="Convocatorias"
                                    value={kpis.convocatorias}
                                    icon={<FileText size={28} className="text-[#4FA2D4]" />}
                                    onClick={() => router.push("/dashboards/administrador/convocatorias")}
                                />
                            </div>
                        </div>

                        <div className="flex justify-center w-full gap-3 mb-4">
                            <motion.button
                                whileHover={{scale: 1.07}}
                                className="flex items-center gap-2 px-5 py-2 min-w-[160px] rounded-lg bg-[#4FA2D4] text-white font-semibold shadow transition cursor-pointer text-base"
                                onClick={() => router.push("/dashboards/administrador/convocatorias")}
                                type="button"
                            >
                                <Plus size={18} /> Nueva convocatoria
                            </motion.button>
                            <motion.button
                                whileHover={{scale: 1.07}}
                                className="flex items-center gap-2 px-5 py-2 min-w-[160px] rounded-lg bg-[#eef6fb] text-[#4FA2D4] font-semibold shadow transition cursor-pointer text-base"
                                onClick={() => router.push("/dashboards/administrador/jueces")}
                                type="button"
                            >
                                <Users2 size={18} /> Ver jueces
                            </motion.button>
                            <motion.button
                                whileHover={{scale: 1.07}}
                                className="flex items-center gap-2 px-5 py-2 min-w-[160px] rounded-lg bg-[#eef6fb] text-[#4FA2D4] font-semibold shadow transition cursor-pointer text-base"
                                onClick={() => router.push("/dashboards/administrador/estadisticas")}
                                type="button"
                            >
                                <BarChart2 size={18} /> Ver estadísticas
                            </motion.button>
                            <motion.button
                                whileHover={{scale: 1.07}}
                                className="flex items-center gap-2 px-5 py-2 min-w-[160px] rounded-lg bg-[#d4eafd] text-[#0A2E5C] font-semibold shadow transition cursor-pointer text-base"
                                onClick={() => router.push("/dashboards/administrador/reportes")}
                                type="button"
                            >
                                <FileText size={18} /> Descargar reporte
                            </motion.button>
                        </div>

                        <div className="w-full flex justify-center mt-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl w-full">
                                {/* Calendario de eventos - NO SE TOCA */}
                                <div className="bg-white rounded-2xl shadow-lg px-8 py-6 flex-1">
                                    <h2 className="text-xl font-bold mb-6 text-[#22223b] flex items-center gap-3">
                                        <CalendarCheck2 className="text-[#4FA2D4]" size={26} />
                                        Próximos eventos importantes
                                    </h2>
                                    {eventosProximos.length > 0 ? (
                                        <ul className="space-y-5">
                                            {eventosProximos.map((evento, idx) => (
                                                <li key={idx} className="flex items-center gap-5">
                                                    <div className="flex flex-col items-center min-w-[80px]">
                                                        <span className="text-2xl font-bold text-[#4FA2D4]">
                                                            {evento.fecha ? format(new Date(evento.fecha), "dd") : "--"}
                                                        </span>
                                                        <span className="uppercase text-xs text-gray-500 font-semibold tracking-wider">
                                                            {evento.fecha
                                                                ? format(new Date(evento.fecha), "MMM")
                                                                : "--"}
                                                        </span>
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="font-semibold text-[#22223b] text-lg">
                                                            {evento.nombreConvocatoria}
                                                        </div>
                                                        <div className="text-sm text-gray-500">{evento.tipoEvento}</div>
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <div className="text-gray-400 text-center py-8">No hay eventos próximos</div>
                                    )}
                                </div>

                                {/* ESTADÍSTICAS VISUALES RÁPIDAS */}
                                <div className="bg-white rounded-2xl shadow-lg px-8 py-6 flex-1 flex flex-col gap-6">
                                    <h2 className="text-xl font-bold mb-4 text-[#22223b] flex items-center gap-2">
                                        <TrendingUp className="text-[#4FA2D4]" size={26} /> Estadísticas rápidas
                                    </h2>
                                    {/* Porcentaje de jueces validados */}
                                    <div>
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="font-medium text-[#22223b] flex items-center gap-2">
                                                <UserCheck className="text-[#4FA2D4]" size={20} />
                                                Jueces validados
                                            </span>
                                            <span className="font-semibold text-[#4FA2D4]">
                                                {statsMock.juecesValidados}%
                                            </span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-3">
                                            <motion.div
                                                className="bg-[#4FA2D4] h-3 rounded-full"
                                                initial={{width: 0}}
                                                animate={{width: `${statsMock.juecesValidados}%`}}
                                                transition={{duration: 1}}
                                            />
                                        </div>
                                    </div>
                                    {/* Proyectos registrados este mes */}
                                    <div className="flex items-center justify-between">
                                        <span className="font-medium text-[#22223b] flex items-center gap-2">
                                            <Users className="text-[#4FA2D4]" size={20} />
                                            Proyectos este mes
                                        </span>
                                        <span className="text-2xl font-bold text-[#4FA2D4]">
                                            {statsMock.proyectosMes}
                                        </span>
                                    </div>
                                    {/* Usuarios registrados esta semana */}
                                    <div className="flex items-center justify-between">
                                        <span className="font-medium text-[#22223b] flex items-center gap-2">
                                            <UserPlus className="text-[#4FA2D4]" size={20} />
                                            Nuevos usuarios (semana)
                                        </span>
                                        <span className="text-2xl font-bold text-[#4FA2D4]">
                                            {statsMock.usuariosSemana}
                                        </span>
                                    </div>
                                    {/* Proyectos por modalidad (barras) */}
                                    <div>
                                        <span className="font-medium text-[#22223b] flex items-center gap-2 mb-1">
                                            <BarChart2 className="text-[#4FA2D4]" size={20} />
                                            Proyectos por modalidad
                                        </span>
                                        <div className="flex items-center gap-3 mt-2">
                                            <span className="text-sm text-[#4FA2D4] font-semibold">Equipos</span>
                                            <div className="bg-[#e6f4fa] rounded h-3 flex-1 relative mr-2">
                                                <div
                                                    className="bg-[#4FA2D4] h-3 rounded"
                                                    style={{
                                                        width: `${
                                                            (statsMock.proyectosEquipos /
                                                                (statsMock.proyectosEquipos +
                                                                    statsMock.proyectosIndividual)) *
                                                            100
                                                        }%`,
                                                    }}
                                                />
                                            </div>
                                            <span className="font-semibold text-[#4FA2D4]">
                                                {statsMock.proyectosEquipos}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-3 mt-1">
                                            <span className="text-sm text-[#0A2E5C] font-semibold">Individual</span>
                                            <div className="bg-[#f0f1f6] rounded h-3 flex-1 relative mr-2">
                                                <div
                                                    className="bg-[#8cb8de] h-3 rounded"
                                                    style={{
                                                        width: `${
                                                            (statsMock.proyectosIndividual /
                                                                (statsMock.proyectosEquipos +
                                                                    statsMock.proyectosIndividual)) *
                                                            100
                                                        }%`,
                                                    }}
                                                />
                                            </div>
                                            <span className="font-semibold text-[#0A2E5C]">
                                                {statsMock.proyectosIndividual}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl shadow-lg px-10 py-10 w-full max-w-6xl mx-auto mt-8 min-h-[340px]">
                            <h2 className="text-xl font-bold mb-4 text-[#22223b] flex items-center gap-2">
                                <Clock className="text-[#4FA2D4]" size={22} /> Actividad reciente
                            </h2>
                            {actividadReciente.length > 0 ? (
                                <ul className="divide-y divide-[#eaf0fa]">
                                    {actividadReciente.map((item, idx) => (
                                        <li key={item.id || idx} className="py-4 flex items-start gap-3">
                                            <div className="flex flex-col items-center pt-1">
                                                <span className="block w-2 h-2 bg-[#4FA2D4] rounded-full"></span>
                                            </div>
                                            <div className="flex-1">
                                                <span className="text-gray-700">{item.accion}</span>
                                                <div className="text-xs text-gray-400 mt-1">
                                                    {format(new Date(item.fecha), "dd MMM yyyy • HH:mm")}
                                                </div>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <div className="text-gray-400 text-center py-12">No hay actividad reciente</div>
                            )}
                        </div>

                        <div className="mt-12 w-full max-w-7xl mx-auto">
                            <h2 className="text-2xl font-bold mb-8 text-[#22223b]">Convocatorias recientes</h2>
                            <div className="bg-white rounded-2xl shadow-lg p-0 overflow-hidden">
                                <table className="w-full text-lg">
                                    <motion.thead
                                        initial={{opacity: 0, y: -20}}
                                        animate={{opacity: 1, y: 0}}
                                        transition={{duration: 0.4}}
                                    >
                                        <tr className="bg-[#f6f9fb] text-[#4FA2D4] font-bold h-16">
                                            <th className="px-12 py-4 text-left w-[34%]">Nombre</th>
                                            <th className="px-8 py-4 text-center w-[18%]">Fecha de Publicación</th>
                                            <th className="px-8 py-4 text-center w-[18%]">Modalidad</th>
                                            <th className="px-8 py-4 text-center w-[15%]">Estado</th>
                                        </tr>
                                    </motion.thead>
                                    <tbody>
                                        {convocatoriasRecientes.map((c, idx) => (
                                            <motion.tr
                                                key={c.id || idx}
                                                className="border-b last:border-none bg-white hover:bg-[#f6f9fb] transition-colors duration-300"
                                                initial={{opacity: 0, y: 10}}
                                                animate={{opacity: 1, y: 0}}
                                                transition={{duration: 0.4, delay: idx * 0.07}}
                                            >
                                                <td className="px-12 py-4 font-semibold text-[#22223b]">
                                                    <div className="flex items-center gap-4">
                                                        <FileText size={26} className="text-[#4FA2D4]" />
                                                        {c.nombre}
                                                    </div>
                                                </td>
                                                <td className="px-8 py-4 text-center align-middle">
                                                    {c.fechaPublicacion
                                                        ? format(new Date(c.fechaPublicacion), "dd MMM yyyy")
                                                        : "—"}
                                                </td>
                                                <td className="px-8 py-4 text-center align-middle">
                                                    {c.modalidad
                                                        ? c.modalidad.charAt(0).toUpperCase() + c.modalidad.slice(1)
                                                        : "—"}
                                                </td>
                                                <td className="px-8 py-4 text-center align-middle">
                                                    <span
                                                        className={`px-6 py-2 rounded-full text-md font-semibold
                ${
                    c.estado === "Abierta"
                        ? "bg-green-100 text-green-700"
                        : c.estado === "Cerrada"
                        ? "bg-red-100 text-red-700"
                        : "bg-gray-100 text-gray-600"
                }`}
                                                    >
                                                        {c.estado}
                                                    </span>
                                                </td>
                                            </motion.tr>
                                        ))}
                                        {convocatoriasRecientes.length === 0 && (
                                            <tr>
                                                <td colSpan={4} className="text-center text-gray-400 py-10 text-lg">
                                                    No hay convocatorias recientes
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
