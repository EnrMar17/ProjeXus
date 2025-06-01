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
} from "lucide-react";
import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { jwtDecode } from "jwt-decode";

export default function EstadisticasPage() {
  const [data, setData] = useState({
    usuariosActivos: 0,
    proyectos: 0,
    jueces: 0,
    evaluados: 0,
    hombres: 0,
    mujeres: 0,
  });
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

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [
          usuariosRes,
          proyectosRes,
          juecesRes,
          evaluadosRes,
          hombresRes,
          mujeresRes,
          otrosRes,
          actividadRes,
        ] = await Promise.all([
          fetch("http://localhost:8080/api/usuarios/activos"),
          fetch("http://localhost:8080/api/proyectos/count"),
          fetch("http://localhost:8080/api/investigadores/count"),
          fetch("http://localhost:8080/api/proyectos/evaluados/porcentaje"),
          fetch("http://localhost:8080/api/usuarios/participantes/hombres"),
          fetch("http://localhost:8080/api/usuarios/participantes/mujeres"),
          fetch("http://localhost:8080/api/usuarios/participantes/otro"),
          fetch("http://localhost:8080/api/estadisticas/actividadMensual"),
        ]);

        const [
          usuariosActivos,
          proyectos,
          jueces,
          evaluados,
          hombres,
          mujeres,
          otros,
          actividad,
        ] = await Promise.all([
          usuariosRes.json(),
          proyectosRes.json(),
          juecesRes.json(),
          evaluadosRes.json(),
          hombresRes.json(),
          mujeresRes.json(),
          otrosRes.json(),
          actividadRes.json(),
        ]);

        setData({
          usuariosActivos,
          proyectos,
          jueces,
          evaluados,
          hombres,
          mujeres,
        });

        // Suma total
        const total = hombres + mujeres + otros;

        const sexoPorcentajeData = [
          {
            sexo: "Masculino",
            porcentaje: total === 0 ? 0 : (hombres * 100) / total,
          },
          {
            sexo: "Femenino",
            porcentaje: total === 0 ? 0 : (mujeres * 100) / total,
          },
          {
            sexo: "Otro",
            porcentaje: total === 0 ? 0 : (otros * 100) / total,
          },
        ];

        setSexoPorcentaje(sexoPorcentajeData);

        setActividadMensual(actividad);
      } catch (err) {
        console.error("❌ Error al cargar estadísticas:", err);
      }
    };

    /*const fetchData = async () => {
            try {
                const [
                    usuariosRes,
                    proyectosRes,
                    juecesRes,
                    evaluadosRes,
                    hombresRes,
                    mujeresRes,
                    actividadRes,
                ] = await Promise.all([
                    fetch("http://localhost:8080/api/usuarios/activos"),
                    fetch("http://localhost:8080/api/proyectos/count"),
                    fetch("http://localhost:8080/api/investigadores/count"),
                    fetch("http://localhost:8080/api/proyectos/evaluados/porcentaje"),
                    fetch("http://localhost:8080/api/usuarios/participantes/hombres"),
                    fetch("http://localhost:8080/api/usuarios/participantes/mujeres"),
                    fetch("http://localhost:8080/api/estadisticas/actividadMensual"),
                ]);

                const [
                    usuariosActivos,
                    proyectos,
                    jueces,
                    evaluados,
                    hombres,
                    mujeres,
                    actividad,
                ] = await Promise.all([
                    usuariosRes.json(),
                    proyectosRes.json(),
                    juecesRes.json(),
                    evaluadosRes.json(),
                    hombresRes.json(),
                    mujeresRes.json(),
                    actividadRes.json(),
                ]);

                setData({
                    usuariosActivos,
                    proyectos,
                    jueces,
                    evaluados,
                    hombres,
                    mujeres,
                });

                setActividadMensual(actividad);
            } catch (err) {
                console.error("❌ Error al cargar estadísticas:", err);
            }
        };*/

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
        {/* ESTADISTICAS ----------------------------------------------  */}
        <h2 className="text-2xl font-bold mb-6 text-[#0A2E5C]">
          Estadísticas Generales
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mb-10">
          <Card title="Usuarios Activos" value={data.usuariosActivos} />
          <Card title="Proyectos Registrados" value={data.proyectos} />
          <Card title="Jueces Registrados" value={data.jueces} />
          <Card title="Proyectos Evaluados" value={`${data.evaluados}%`} />
          <Card title="Participantes Masculinos" value={`${data.hombres}`} />
          <Card title="Participantes Femeninos" value={`${data.mujeres}`} />
        </div>

        <div className="bg-white p-6 rounded-xl shadow-md space-y-10">
          {/* Participantes por sexo */}
          <div>
            <h3 className="text-lg font-semibold text-[#0A2E5C] mb-4">
              Participantes por sexo
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={sexoPorcentaje}
                  dataKey="porcentaje"
                  nameKey="sexo"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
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
        </div>

        <div className="bg-white p-6 rounded-xl shadow-md space-y-10">
          {/* Actividad mensual */}
          <div>
            <h3 className="text-lg font-semibold text-[#0A2E5C] mb-4">
              Actividad mensual
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={actividadMensual}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="mes" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="actividad" fill="#4FA2D4" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </main>
    </div>
  );
}
const handleExportCSV = () => {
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
};

function Card({ title, value }: { title: string; value: string | number }) {
  return (
    <div className="bg-white shadow-sm rounded-xl p-6 text-center border">
      <h4 className="text-gray-600 text-sm">{title}</h4>
      <p className="text-2xl font-bold text-[#0A2E5C]">{value}</p>
    </div>
  );
}
