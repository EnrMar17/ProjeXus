"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { jwtDecode } from "jwt-decode";
import {
  Home,
  Users,
  FileText,
  ClipboardList,
  Bell,
  UserCircle,
  CheckCircle,
  FilePlus,
} from "lucide-react";
import ModalInfo from "@/components/ui/ModalInfo";

interface UsuarioInfo {
  id: number;
  correo: string;
  rol: string;
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  verificacionDosPasos: boolean;
}

interface Evaluacion {
  id: number;
  juez: string;
  fecha: string;
  promedio: number;
  titulo: string;
  criterios: {
    criterio: string;
    puntaje: number;
    observaciones: string;
  }[];
}

interface ProyectoUsuarioDTO {
  id: number;
  titulo: string;
  categoria: string;
  impacto: string;
  resumen: string;
  palabrasClave: string;
  presupuesto: string;
  institucion: string;
  fechaRegistro: string;
  estado: string;
  convocatoriaId?: number;
  convocatoriaNombre?: string;
}

export default function EvaluacionesParticipante() {
  const router = useRouter();
  const [user, setUser] = useState<UsuarioInfo | null>(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [activeTab, setActiveTab] = useState("Evaluaciones");
  const [comentarios, setComentarios] = useState<Evaluacion[]>([]);
  const profileRef = useRef<HTMLDivElement>(null);
  const [rubrica, setRubrica] = useState<any | null>(null);
  const [rubricaCargando, setRubricaCargando] = useState(false);
  const [calificacionGlobal, setCalificacionGlobal] = useState<number | null>(
    null
  );
  const [mostrarModal, setMostrarModal] = useState(false);
  const [mensajeModal, setMensajeModal] = useState({
    titulo: "",
    descripcion: "",
  });
  const logout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };
  const cargarRubrica = async (rubricaId: number) => {
    setRubricaCargando(true);
    try {
      const res = await fetch(
        `http://localhost:8080/api/rubricas/${rubricaId}`
      );
      const data = await res.json();
      setRubrica(data);
    } catch (err) {
      console.error("Error al cargar rúbrica:", err);
    } finally {
      setRubricaCargando(false);
    }
  };

  const handleNavigate = (tab: string, path: string) => {
    setActiveTab(tab);
    router.push(path);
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
          id: decoded.id,
          correo: decoded.sub,
          rol: decoded.rol,
          nombres: decoded.nombres,
          apellidoPaterno: decoded.apellidoPaterno,
          apellidoMaterno: decoded.apellidoMaterno,
          verificacionDosPasos: decoded.verificacionDosPasos,
        });
      } catch (err) {
        console.error("Token inválido", err);

        logout();
      }
    } else {
      logout();
    }

    // TODO: Reemplazar con llamada real al backend
    // fetch("/api/comentarios").then(res => res.json()).then(setComentarios);
  }, []);

  useEffect(() => {
    if (!user?.id) return;

    fetch(
      `http://localhost:8080/api/evaluaciones/proyecto/usuario/${user.id}/evaluaciones`
    )
      .then((res) => res.json())
      .then((data) => {
        const evaluacionesAgrupadas: Evaluacion[] = [];
        let sumaGlobal = 0;
        let cantidadCriterios = 0;

        data.forEach((proyecto: any) => {
          const mapa: Record<string, Evaluacion> = {};

          proyecto.evaluaciones.forEach((ev: any) => {
            const key = `${ev.juezId}-${proyecto.id}`;
            if (!mapa[key]) {
              mapa[key] = {
                id: ev.juez,
                juez: ev.juezNombre || `Juez ID ${ev.juezId}`,
                titulo: proyecto.titulo,
                fecha: new Date().toLocaleDateString(),
                promedio: 0,
                criterios: [],
              };
            }

            mapa[key].criterios.push({
              puntaje: ev.puntaje,
              observaciones: ev.observaciones,
              criterio: ev.criterio,
            });

            sumaGlobal += ev.puntaje;
            cantidadCriterios++;
          });

          Object.values(mapa).forEach((evaluacion) => {
            const total = evaluacion.criterios.reduce(
              (acc, curr) => acc + curr.puntaje,
              0
            );
            evaluacion.promedio = total / evaluacion.criterios.length;
            evaluacionesAgrupadas.push(evaluacion);
          });
        });

        setComentarios(evaluacionesAgrupadas);
        if (cantidadCriterios > 0) {
          const promedioGlobal = (sumaGlobal / (cantidadCriterios * 25)) * 100;
          setCalificacionGlobal(promedioGlobal);
        }
      })
      .catch((err) => {
        console.error("Error al cargar evaluaciones del usuario:", err);
      });
  }, [user]);

  return (
    <div className="min-h-screen flex font-sans">
      <aside className="fixed top-0 left-0 w-60 h-screen bg-[#0A2E5C] text-white flex flex-col py-6 px-4 z-50">
        <div className="flex flex-col items-center mb-6">
          <img src="/logo.png" alt="Logo" className="w-14 mt-4 mb-2" />
          <h1 className="text-lg font-bold">ProjeXus</h1>
        </div>

        <nav className="flex flex-col space-y-2">
          <button
            onClick={() => handleNavigate("Inicio", "/dashboards/participante")}
            className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
              activeTab === "Inicio"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <Home size={20} /> Inicio
          </button>
          <button
            onClick={() =>
              handleNavigate(
                "Convocatorias",
                "/dashboards/participante/convocatorias"
              )
            }
            className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
              activeTab === "Convocatorias"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <FilePlus size={20} /> Convocatorias
          </button>
          <button
            onClick={() =>
              handleNavigate("Proyecto", "/dashboards/participante/proyecto")
            }
            className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
              activeTab === "Proyecto"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <FileText size={20} /> Proyecto
          </button>
          <button
            onClick={() =>
              handleNavigate("Equipo", "/dashboards/participante/equipo")
            }
            className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
              activeTab === "Equipo"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <Users size={20} /> Equipo
          </button>

          <button
            onClick={() =>
              handleNavigate(
                "Evaluaciones",
                "/dashboards/participante/evaluaciones"
              )
            }
            className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
              activeTab === "Evaluaciones"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <CheckCircle size={20} /> Evaluaciones
          </button>
        </nav>
      </aside>

      <main className="flex-1 p-10 relative ml-60">
        <div className="flex justify-end mb-6 relative" ref={profileRef}>
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="bg-[#4FA2D4] text-white p-2 rounded-full hover:bg-[#3b90c3] cursor-pointer"
          >
            <UserCircle size={24} className="text-white" />
          </button>
          {showProfileMenu && user && (
            <div className="absolute right-0 top-10 w-64 bg-white shadow-lg rounded-lg z-10 border border-gray-200">
              <div className="flex flex-col items-center p-4">
                <div className="cursor-pointer w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-xl">
                  <UserCircle size={32} />
                </div>
                <p className="mt-2 font-semibold text-[#2E2E2E]">
                  {user.nombres}
                </p>
                <p className="text-sm text-gray-500">{user.correo}</p>
              </div>
              <div className="border-t border-gray-200">
                <button
                  onClick={() => router.push("/perfil")}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 cursor-pointer"
                >
                  Mi perfil
                </button>
                <button
                  onClick={logout}
                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  Cerrar sesión
                </button>
              </div>
            </div>
          )}
        </div>
        {/** ESTE ES EL CONTENIDO DE LA PÁGINA */}

        <div className="space-y-6">
          {comentarios.length > 0 && (
            <div className="bg-[#EAF4FF] border-l-4 border-[#0A2E5C] p-6 rounded-xl shadow mb-6">
              <h2 className="text-2xl font-bold text-[#0A2E5C] mb-2">
                📌 Evaluación general del proyecto
              </h2>
              <p className="text-lg text-gray-800 font-semibold">
                Proyecto:{" "}
                <span className="text-[#1C3F6A]">{comentarios[0].titulo}</span>
              </p>
              <p className="text-lg text-gray-800 font-semibold mt-1">
                Calificación final :{" "}
                <span className="text-green-700">
                  {calificacionGlobal !== null
                    ? `${calificacionGlobal} / 100`
                    : "Cargando..."}
                </span>
              </p>

              <button
                onClick={async () => {
                  const token = localStorage.getItem("token");
                  const usuarioId = user?.id;
                  const tituloProyecto = comentarios[0]?.titulo;

                  if (!token || !usuarioId || !tituloProyecto) {
                    setMensajeModal({
                      titulo: "Datos incompletos",
                      descripcion: "Faltan datos para generar tu constancia.",
                    });
                    setMostrarModal(true);
                    return;
                  }

                  try {
                    // Paso 1: Obtener ID de la convocatoria por título
                    const convocatoriaRes = await fetch(
                      `http://localhost:8080/api/proyectos/convocatoria-id-por-titulo?titulo=${encodeURIComponent(
                        tituloProyecto
                      )}`
                    );

                    if (!convocatoriaRes.ok) {
                      setMensajeModal({
                        titulo: "Convocatoria no encontrada",
                        descripcion:
                          "No se encontró la convocatoria correspondiente al proyecto.",
                      });
                      setMostrarModal(true);
                      return;
                    }

                    const convocatoriaId = await convocatoriaRes.json();

                    // Paso 2: Generar y descargar el reconocimiento en un solo paso
                    const response = await fetch(
                      `http://localhost:8080/api/reconocimientos/generar-y-descargar?convocatoriaId=${convocatoriaId}&usuarioId=${usuarioId}`,
                      {
                        method: "POST",
                        headers: {
                          Authorization: `Bearer ${token}`,
                        },
                      }
                    );

                    if (!response.ok) {
                      setMensajeModal({
                        titulo: "Error de generación",
                        descripcion:
                          "No se pudo generar ni descargar tu constancia.",
                      });
                      setMostrarModal(true);
                      return;
                    }

                    const blob = await response.blob();
                    const url = window.URL.createObjectURL(blob);
                    const link = document.createElement("a");
                    link.href = url;
                    link.download = "constancia_participacion.pdf";
                    link.click();
                    window.URL.revokeObjectURL(url);
                  } catch (error) {
                    console.error("Error:", error);
                    setMensajeModal({
                      titulo: "Error inesperado",
                      descripcion:
                        "Ocurrió un error al generar o descargar tu constancia.",
                    });
                    setMostrarModal(true);
                  }
                }}
                className="mt-4 inline-flex items-center px-4 py-2 bg-[#0A2E5C] cursor-pointer text-white font-semibold rounded-lg shadow hover:bg-[#09305a] transition"
              >
                <svg
                  className="w-5 h-5 mr-2"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 4v12"
                  ></path>
                </svg>
                Descargar constancia de participación
              </button>
            </div>
          )}

          {comentarios.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center h-[calc(100vh-120px)]">
              <img
                src="/noevaluaciones.svg"
                alt="Sin evaluaciones"
                className="w-64 h-auto mb-6 opacity-90"
              />
              <h3 className="text-xl font-semibold text-[#2E2E2E] mb-2">
                Aún no hay comentarios o evaluaciones disponibles
              </h3>
              <p className="text-gray-500 max-w-xl px-4">
                Esta sección mostrará los comentarios y resultados de tus
                evaluaciones una vez que tus proyectos hayan sido revisados por
                los jueces asignados.
              </p>
            </div>
          ) : (
            comentarios.map((evaluacion, index) => {
              const suma = evaluacion.criterios.reduce(
                (acc, crit) => acc + crit.puntaje,
                0
              );
              const totalMaximo = evaluacion.criterios.length * 25;
              const calificacion = (suma / totalMaximo) * 100;

              return (
                <div
                  key={`evaluacion-${index}`}
                  className="bg-white rounded-2xl shadow-md border px-6 py-5 space-y-5 transition hover:shadow-lg"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-lg font-bold text-[#0A2E5C] flex items-center gap-2">
                        🧑‍⚖️ Juez {index + 1}
                      </h2>
                      <p className="text-sm text-gray-600 mt-1">
                        Proyecto:{" "}
                        <span className="text-[#1C3F6A] font-medium">
                          {evaluacion.titulo || "Sin título"}
                        </span>
                      </p>
                      <p className="text-green-700 font-semibold mt-1 text-sm">
                        Calificación final:{" "}
                        {(evaluacion.promedio * 4).toFixed(2)} / 100
                      </p>
                    </div>
                    <p className="text-xs text-gray-400">{evaluacion.fecha}</p>
                  </div>
                  <div className="space-y-3">
                    {evaluacion.criterios.map((crit, i) => (
                      <div
                        key={`criterio-${index}-${i}`}
                        className="bg-gray-50 p-4 rounded-lg border flex justify-between items-start"
                      >
                        <div>
                          <p className="font-semibold text-[#2E2E2E]">
                            {crit.criterio}
                          </p>
                          <p className="text-gray-700 text-sm mt-1">
                            <span className="font-medium">Comentario:</span>{" "}
                            <em>{crit.observaciones || "Sin observaciones"}</em>
                          </p>
                        </div>
                        <p className="text-sm text-[#0A2E5C] font-bold">
                          Puntaje: {crit.puntaje}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
          <ModalInfo
            mostrar={mostrarModal}
            titulo={mensajeModal.titulo}
            descripcion={mensajeModal.descripcion}
            onClose={() => setMostrarModal(false)}
          />
        </div>
      </main>
    </div>
  );
}
