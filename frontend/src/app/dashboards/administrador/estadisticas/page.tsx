"use client";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  User,
  Home,
  Pencil,
  Trash2,
  LogOut,
  BarChart2,
  ClipboardList,
  FileText,
  Users2,
  Settings,
  SlidersHorizontal,
  UserCircle,
  School,
  Gavel,
  FilePlus,
  BarChart3,
  Star,
} from "lucide-react";
import { motion } from "framer-motion";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation"; //Poppy estuvo aqui
import { useRef } from "react";
import { jwtDecode } from "jwt-decode";
import { Users, CheckCircle, CirclePlus, CircleX, Clock3 } from "lucide-react";
export default function EstadisticasPage() {
  const router = useRouter();
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [integrantes, setIntegrantes] = useState<Integrante[]>([]);
  const [selectedEquipo, setSelectedEquipo] = useState<Equipo | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UsuarioInfo | null>(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState("Estadisticas");
  // Nuevos estados
  const COLORS = ["#4FA2D4", "#A855F7", "#F59E0B"];
  const [actividadMensual, setActividadMensual] = useState<
    { mes: string; actividad: number }[]
  >([]);
  const [sexoData, setSexoData] = useState<
    { sexo: string; cantidad: number }[]
  >([]);
  const [sexoPorcentaje, setSexoPorcentaje] = useState<
    { sexo: string; porcentaje: number }[]
  >([]);

  function handleExportCSV() {
    const csvContent = [
      ["Sexo", "Porcentaje"],
      ...sexoPorcentaje.map((row) => [row.sexo, row.porcentaje.toFixed(2)]),
    ]
      .map((e) => e.join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "participacion_por_sexo.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  const proyectosPorEstado = [
    { estado: "Borrador", cantidad: 3 },
    { estado: "Evaluación", cantidad: 2 },
    { estado: "Finalista", cantidad: 1 },
    { estado: "Ganador", cantidad: 1 },
  ];
  const [proyectosPorConvocatoria, setProyectosPorConvocatoria] = useState([]);
  const [convocatoriasPopulares, setConvocatoriasPopulares] = useState([]);

  const [data, setData] = useState({
    usuariosActivos: 0,
    proyectos: 0,
    jueces: 0,
    evaluados: 0, // Luego lo usarás si lo calculas
    hombres: 0,
    mujeres: 0,
    otros: 0,
    convocatoriasAbiertas: 0,
    convocatoriasCerradas: 0,
    convocatoriasFinalizadas: 0,
    participantesEnConvocatorias: 0,
    equipos: 0,
    masPopular: {},
  });
  const [evaluacionesCompletadas, setEvaluacionesCompletadas] = useState(0);
  const [convocatoriasFinalizadas, setConvocatoriasFinalizadas] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch("http://localhost:8080/api/estadisticas/evaluaciones/completadas", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setEvaluacionesCompletadas(data));

    fetch("http://localhost:8080/api/estadisticas/convocatorias/finalizadas", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setConvocatoriasFinalizadas(data));
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [
          usuariosRes,
          proyectosRes,
          juecesRes,
          hombresRes,
          mujeresRes,
          otrosRes,
          abiertasRes,
          cerradasRes,
          finalizadasRes,
          participantesRes,
          equiposRes,
          porConvocatoriaRes,
          masPopularRes,
          evaluacionesRes, // ✅ nuevo
        ] = await Promise.all([
          fetch("http://localhost:8080/api/usuarios/activos"),
          fetch("http://localhost:8080/api/proyectos/count"),
          fetch("http://localhost:8080/api/investigadores/count"),
          fetch("http://localhost:8080/api/usuarios/participantes/hombres"),
          fetch("http://localhost:8080/api/usuarios/participantes/mujeres"),
          fetch("http://localhost:8080/api/usuarios/participantes/otro"),
          fetch("http://localhost:8080/api/convocatorias/abiertas"),
          fetch("http://localhost:8080/api/convocatorias/cerradas"),
          fetch("http://localhost:8080/api/convocatorias/finalizadas"),
          fetch("http://localhost:8080/api/inscripciones/total"),
          fetch("http://localhost:8080/api/equipos/count"),
          fetch("http://localhost:8080/api/proyectos/por-convocatoria"),
          fetch("http://localhost:8080/api/proyectos/convocatoria/mas-popular"),
          fetch("http://localhost:8080/api/evaluaciones/completadas"), // ✅ nuevo
        ]);

        const [
          usuariosActivos,
          proyectos,
          jueces,
          hombres,
          mujeres,
          otros,
          convocatoriasAbiertas,
          convocatoriasCerradas,
          convocatoriasFinalizadas,
          participantesEnConvocatorias,
          equipos,
          porConvocatoria,
          masPopular,
          evaluacionesCompletadas, // ✅ nuevo
        ] = await Promise.all([
          usuariosRes.json(),
          proyectosRes.json(),
          juecesRes.json(),
          hombresRes.json(),
          mujeresRes.json(),
          otrosRes.json(),
          abiertasRes.json(),
          cerradasRes.json(),
          finalizadasRes.json(),
          participantesRes.json(),
          equiposRes.json(),
          porConvocatoriaRes.json(),
          masPopularRes.json(),
          evaluacionesRes.json(), // ✅ nuevo
        ]);

        const total = hombres + mujeres + otros;

        setSexoPorcentaje([
          {
            sexo: "Masculino",
            porcentaje: total ? (hombres * 100) / total : 0,
          },
          {
            sexo: "Femenino",
            porcentaje: total ? (mujeres * 100) / total : 0,
          },
          {
            sexo: "Otro",
            porcentaje: total ? (otros * 100) / total : 0,
          },
        ]);

        setData((prev) => ({
          ...prev,
          usuariosActivos,
          proyectos,
          jueces,
          hombres,
          mujeres,
          otros,
          convocatoriasAbiertas,
          convocatoriasCerradas,
          convocatoriasFinalizadas,
          participantesEnConvocatorias,
          equipos,
          masPopular,
          evaluados: evaluacionesCompletadas, // ✅ nuevo
        }));

        setProyectosPorConvocatoria(
          porConvocatoria.map((item) => ({
            convocatoria: item.convocatoria,
            cantidad: item.cantidad,
          }))
        );

        setConvocatoriasPopulares([
          {
            nombre: masPopular.convocatoria,
            participantes: masPopular.cantidad,
          },
        ]);
      } catch (err) {
        console.error("❌ Error al cargar estadísticas:", err);
      }
    };

    fetchData();
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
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
        });
      } catch (err) {
        console.error("Token inválido", err);
        logout();
      }
    } else {
      logout();
    }
  }, []);

  const handleNavigate = (tab: string, path: string) => {
    setActiveTab(tab);
    router.push(path);
  };

  return (
    <div className="min-h-screen flex bg-[#fdfbfb] font-sans">
      {/* Sidebar */}
      <aside className="fixed top-0 left-0 w-60 h-screen bg-[#0A2E5C] text-white flex flex-col py-6 px-4 z-50">
        <div className="flex flex-col items-center mb-6">
          <img src="/logo.png" alt="Logo" className="w-16 mt-2 mb-1" />
          <h1 className="text-lg font-bold">ProjeXus</h1>
        </div>
        <nav className="flex flex-col space-y-2">
          <button
            onClick={() =>
              handleNavigate("Inicio", "/dashboards/administrador")
            }
            className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
              activeTab === "Inicio"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <Home size={18} /> Inicio
          </button>

          <button
            onClick={() =>
              handleNavigate(
                "Convocatorias",
                "/dashboards/administrador/convocatorias"
              )
            }
            className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
              activeTab === "Convocatorias"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <FilePlus size={18} /> Convocatorias
          </button>

          <button
            onClick={() =>
              handleNavigate("Proyectos", "/dashboards/administrador/proyectos")
            }
            className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
              activeTab === "Proyectos"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <FileText size={18} /> Proyectos
          </button>

          <button
            onClick={() =>
              handleNavigate("Equipos", "/dashboards/administrador/equipos")
            }
            className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
              activeTab === "Equipos"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <Users2 size={18} /> Equipos
          </button>

          <button
            onClick={() =>
              handleNavigate("Jueces", "/dashboards/administrador/jueces")
            }
            className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
              activeTab === "Jueces"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <Gavel size={18} /> Jueces
          </button>
          <button
            onClick={() =>
              handleNavigate("Usuarios", "/dashboards/administrador/usuarios")
            }
            className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
              activeTab === "Usuarios"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <UserCircle size={18} /> Usuarios
          </button>
          <button
            onClick={() =>
              handleNavigate(
                "Usuarios",
                "/dashboards/administrador/instituciones"
              )
            }
            className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
              activeTab === "Instituciones"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <School size={18} /> Instituciones
          </button>
          <button
            onClick={() =>
              handleNavigate(
                "Estadisticas",
                "/dashboards/administrador/estadisticas"
              )
            }
            className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
              activeTab === "Estadisticas"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <BarChart3 size={18} /> Estadísticas
          </button>
        </nav>
      </aside>

      {/* Contenido principal */}
      <main className="flex-1 p-10 relative ml-60">
        <div className="absolute top-6 right-6 z-20" ref={profileRef}>
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="bg-[#4FA2D4] text-white p-2 rounded-full cursor-pointer hover:bg-[#3b90c3]"
          >
            <UserCircle size={24} className="text-white" />
          </button>
          {showProfileMenu && user && (
            <div className="absolute right-0 top-10 w-64 bg-white shadow-lg rounded-lg z-10 border border-gray-200">
              <div className="flex flex-col items-center p-4">
                <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-xl">
                  <UserCircle size={32} />
                </div>
                <p className="mt-2 font-semibold text-[#2E2E2E]">
                  {user.nombres}
                </p>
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
        {/* PANEL GENERAL DE ESTADISTICAS */}
        <div className="space-y-12">
          <h2 className="text-3xl font-bold text-[#0A2E5C] flex items-center gap-2">
            <BarChart3 className="text-[#4FA2D4]" /> Panel General de
            Estadísticas
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
            <Card
              title="Usuarios Activos"
              value={data.usuariosActivos}
              icon={<Users />}
            />
            <Card
              title="Proyectos Registrados"
              value={data.proyectos}
              icon={<FileText />}
            />
            <Card
              title="Jueces Registrados"
              value={data.jueces}
              icon={<Gavel />}
            />
            <Card
              title="Evaluaciones Realizadas"
              value={data.evaluados}
              icon={<CheckCircle />}
            />

            <Card
              title="Conv. Abiertas"
              value={data.convocatoriasAbiertas}
              icon={<CirclePlus />}
            />
            <Card
              title="Conv. Cerradas"
              value={data.convocatoriasCerradas}
              icon={<CircleX />}
            />
            <Card
              title="Conv. Finalizadas"
              value={data.convocatoriasFinalizadas}
              icon={<Clock3 />}
            />
            <Card
              title="Total Equipos"
              value={data.equipos}
              icon={<Users2 />}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card
              title="Participantes Masculinos"
              value={data.hombres}
              icon={<Users />}
            />
            <Card
              title="Participantes Femeninos"
              value={data.mujeres}
              icon={<Users />}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Convocatoria con mas proyectos */}
            <div className="col-span-2 bg-white/80 backdrop-blur-md rounded-xl shadow-lg px-8 py-6 w-full border border-gray-200">
              <div className="flex items-center gap-6">
                <div className="bg-yellow-400 text-white p-4 rounded-full shadow-md">
                  <Star className="w-7 h-7" />
                </div>
                <div className="flex flex-col">
                  <h3 className="text-xl font-bold text-[#0A2E5C]">
                    Convocatoria con más proyectos
                  </h3>
                  {data.masPopular?.convocatoria ? (
                    <p className="text-gray-600 text-base mt-1">
                      {data.masPopular.convocatoria}{" "}
                      <span className="font-semibold">
                        ({data.masPopular.cantidad} proyecto
                        {data.masPopular.cantidad !== 1 && "s"})
                      </span>
                    </p>
                  ) : (
                    <p className="text-gray-400 text-base">
                      Sin datos disponibles
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Distribución por sexo */}

            <div className="bg-white/70 backdrop-blur-md p-6 rounded-xl shadow-lg">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-[#0A2E5C]">
                  Distribución por sexo
                </h3>
                <button
                  onClick={handleExportCSV}
                  className="bg-[#4FA2D4] text-white px-4 py-1.5 rounded-md hover:bg-[#3a89b6] text-sm"
                >
                  Exportar CSV
                </button>
              </div>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={sexoPorcentaje}
                    dataKey="porcentaje"
                    nameKey="sexo"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ name, value }) => `${name}: ${value.toFixed(1)}%`}
                  >
                    {sexoPorcentaje.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${value.toFixed(1)}%`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Actividad mensual 
            <div className="bg-white/70 backdrop-blur-md p-6 rounded-xl shadow-lg">
              <h3 className="text-xl font-semibold text-[#0A2E5C] mb-4">
                Actividad mensual
              </h3>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={actividadMensual}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="mes" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="actividad" fill="#4FA2D4" />
                </BarChart>
              </ResponsiveContainer>
            </div>
*/}
            {/* Proyectos por estado 
            <div className="bg-white/70 backdrop-blur-md p-6 rounded-xl shadow-lg">
              <h3 className="text-xl font-semibold text-[#0A2E5C] mb-4">
                Proyectos por estado
              </h3>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={proyectosPorEstado}>
                  <XAxis dataKey="estado" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="cantidad" fill="#60A5FA" />
                </BarChart>
              </ResponsiveContainer>
            </div>
*/}
            {/* Proyectos por convocatoria */}
            <div className="bg-white/70 backdrop-blur-md p-6 rounded-xl shadow-lg">
              <h3 className="text-xl font-semibold text-[#0A2E5C] mb-4">
                Proyectos por convocatoria
              </h3>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart layout="vertical" data={proyectosPorConvocatoria}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="convocatoria" type="category" />
                  <Tooltip />
                  <Bar dataKey="cantidad" fill="#34D399" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white/70 backdrop-blur-md p-6 rounded-xl shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-[#0A2E5C]">
                Convocatorias más populares
              </h3>
            </div>
            <table className="w-full text-sm text-gray-700">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Convocatoria</th>
                  <th className="text-left py-2">Participantes</th>
                </tr>
              </thead>
              <tbody>
                {convocatoriasPopulares.map((conv, i) => (
                  <tr key={i} className="border-b hover:bg-gray-50">
                    <td className="py-2">{conv.nombre}</td>
                    <td className="py-2">{conv.participantes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}

function Card({
  title,
  value,
  icon,
}: {
  title: string;
  value: string | number;
  icon: JSX.Element;
}) {
  return (
    <div className="bg-white shadow-md rounded-xl p-6 text-center border hover:shadow-lg transition duration-300 flex flex-col items-center">
      <div className="mb-2 text-[#4FA2D4]">{icon}</div>
      <h4 className="text-gray-600 text-sm mb-1">{title}</h4>
      <p className="text-2xl font-bold text-[#0A2E5C]">{value}</p>
    </div>
  );
}
