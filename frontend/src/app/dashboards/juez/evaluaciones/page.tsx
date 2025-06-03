"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Home,
  ClipboardList,
  FileText,
  UserCircle,
  Bell,
  Settings,
  FilePlus,
} from "lucide-react";
import { jwtDecode } from "jwt-decode";
import ModalInfo from "@/components/ui/ModalInfo";

interface UsuarioInfo {
  correo: string;
  rol: string;
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
}

interface Proyecto {
  id: number;
  titulo: string;
  equipoId: number;
  lider: string;
  integrantes: number;
  categoria: string;
  resumen?: string;
  palabrasClave?: string;
   faseTipo?: {
    id: number;         // faseTipoId
    nombre: string;     // faseTipoNombre
  };
  calificacionRegional?: number; // 🔽 AGREGAR
  calificacionEstatal?: number; // 🔽 AGREGAR
  calificacionNacional?: number;
  estado?: string;
  institucion?: string;
  fechaRegistro?: string;
  presupuesto?: string;
  impacto?: string;
  convocatoria?: string;
  convocatoriaId?: number;
  rubricaId?: number;
  modalidad?: string;
}
interface Criterio {
  nombre: string;
  descripcion: string;
  puntajeMaximo: number;
}

interface Rubrica {
  id: number;
  nombre: string;
  descripcion: string;
  puntajeMaximo: number;
  criterios: Criterio[];
}

export default function ProyectosJuez() {
  const router = useRouter();
  const profileRef = useRef<HTMLDivElement>(null);

  const [proyectos, setProyectos] = useState<Proyecto[]>([]);
  const [proyectoSeleccionado, setProyectoSeleccionado] =
    useState<Proyecto | null>(null);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [comentario, setComentario] = useState("");
  const [user, setUser] = useState<UsuarioInfo | null>(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [activeTab, setActiveTab] = useState("Evaluaciones");
  const [mostrarModalEvaluacion, setMostrarModalEvaluacion] = useState(false);
  const [investigadorId, setInvestigadorId] = useState<number | null>(null);
  const [mostrarModalRubrica, setMostrarModalRubrica] = useState(false);
  const [rubricaAEditar, setRubricaAEditar] = useState<any | null>(null);
  const [indiceRubricaActual, setIndiceRubricaActual] = useState(0);
  const [rubricas, setRubricas] = useState<any[]>([]);
  const rubrica = rubricas[indiceRubricaActual];
  const [evaluacion, setEvaluacion] = useState<Record<string, number>>({});
  const [calificacionesTotales, setCalificacionesTotales] = useState<{ [key: number]: number | null }>({});
  const [observaciones, setObservaciones] = useState<Record<string, string>>(
    {}
  );
  const [modalInfo, setModalInfo] = useState({
    mostrar: false,
    titulo: "",
    descripcion: "",
  });

  const [calificaciones, setCalificaciones] = useState<Record<number, number>>(
    {}
  );
  const [modalidadFiltro, setModalidadFiltro] = useState("todas");
  const [estadoEvaluacionFiltro, setEstadoEvaluacionFiltro] = useState("todos");

  const [criterios, setCriterios] = useState<Criterio[]>([]);
  const nuevaEvaluacion: Record<string, number> = {};
  criterios.forEach((criterio) => {
    nuevaEvaluacion[criterio.nombre] = 0;
  });
  const fetchFaseId = async (proyectoId: number): Promise<number | null> => {
    console.log("ID del proyecto:", proyectoId);

    try {
      const res = await fetch(
        `http://localhost:8080/api/proyectos/${proyectoId}`
      );
      if (!res.ok) throw new Error("Error al obtener fase del proyecto");

      const data = await res.json();
      console.log("Respuesta completa:", data);

      // ✔️ Ya que viene como `faseId` directamente:
      return data.faseId ?? null;
    } catch (error) {
      console.error("Error al obtener faseId:", error);
      return null;
    }
  };
  
  const obtenerCalificacionTotal = async (proyectoId: number, faseTipoId: number, juezId: number) => {
  try {
    const res = await fetch(`http://localhost:8080/api/evaluaciones/proyecto/evaluacion-total?proyectoId=${proyectoId}&juezId=${usuarioId}&faseTipoId=${faseTipoId}`);
    const data = await res.json();
    return data ?? null;
  } catch (error) {
    console.error("Error al obtener calificación total:", error);
    return null;
  }
};

  //setEvaluacion(nuevaEvaluacion);
  const handleGuardarEvaluacion = async () => {
    console.log("Fase del proyecto:", proyectoSeleccionado?.faseTipo?.id);
    console.log("Proyecto seleccionado:", proyectoSeleccionado);
    if (!proyectoSeleccionado || !investigadorId) {
      setModalInfo({
        mostrar: true,
        titulo: "Datos incompletos",
        descripcion:
          "Debes asegurarte de que tanto el proyecto como el juez estén seleccionados.",
      });
      return;
    }
    const faseId = proyectoSeleccionado.faseTipo?.id;
    if (!faseId) {
      setModalInfo({
        mostrar: true,
        titulo: "Error con la fase del proyecto",
        descripcion:
          "No se pudo identificar la fase del proyecto. Revisa la convocatoria asociada.",
      });
      return;
    }

    try {
      const payload = {
        proyectoId: proyectoSeleccionado.id,
        juezId: investigadorId, // ✅ lo tienes en el estado
        faseId,
        comentariosGenerales: comentario, // ✅ tu estado se llama así
        criterios: criterios.map((c) => ({
          nombre: c.nombre,
          puntaje: ((evaluacion[c.nombre] || 0) * c.puntajeMaximo) / 5,
          observaciones: observaciones[c.nombre] || "",
        })),
      };

      console.log("Payload enviado:", payload);

      const response = await fetch(
        "http://localhost:8080/api/evaluaciones/proyecto",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.text();
      setModalInfo({
        mostrar: true,
        titulo: "Resultado del servidor",
        descripcion: result, // asegúrate de que `result` sea texto
      });
      setMostrarModalEvaluacion(false);
    } catch (error) {
      console.error("Error al guardar evaluación", error);
      setModalInfo({
        mostrar: true,
        titulo: "Error al guardar evaluación",
        descripcion:
          "No se pudo registrar la evaluación. Intenta de nuevo más tarde.",
      });
    }
  };

  const fetchCriteriosDeRubrica = async (rubricaId: number) => {
    try {
      const res = await fetch(
        `http://localhost:8080/api/rubricas/criterios/${rubricaId}`
      );
      if (!res.ok) throw new Error("No se pudieron obtener los criterios");

      const data = await res.json();
      setCriterios(data);
    } catch (error) {
      console.error("Error al obtener criterios:", error);
      setCriterios([]);
    }
  };
  const cargarRubricas = async () => {
    try {
      const res = await fetch("http://localhost:8080/api/rubricas");
      const data = await res.json();
      setRubricas(data);
    } catch (e) {
      console.error("Error al cargar rubricas", e);
    }
  };

  useEffect(() => {
    cargarRubricas();
  }, []);

  const handleNavigate = (tab: string, path: string) => {
    setActiveTab(tab);
    router.push(path);
  };

  const logout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  const fetchProyectos = async (id: number) => {
    try {
      const res = await fetch(
        `http://localhost:8080/api/proyectos/proyectos-asignados/${id}`
      );
      const data = await res.json();
      console.log("Respuesta de backend completa:", data);
      console.log("Status:", res.status);

      if (!res.ok) throw new Error("Error al obtener proyectos asignados");

      console.log("Proyectos asignados:", data);
      if (Array.isArray(data)) {
        setProyectos(data);
      } else {
        console.warn("La respuesta no es un arreglo:", data);
        setProyectos([]);
      }
    } catch (err) {
      console.error("Error al obtener proyectos:", err);
      setProyectos([]);
    }
  };

useEffect(() => {
    const fetchCalificaciones = async () => {
      const nuevasCalificaciones: Record<number, Record<number, number>> = {};

      for (const p of proyectos) {
        const proyectoId = p.id;
        const faseTipoId = p.faseTipo?.id;

        if (!proyectoId || !faseTipoId) continue;

        const res = await fetch(`http://localhost:8080/api/evaluaciones/proyecto/evaluacion-total?proyectoId=${proyectoId}&juezId=${investigadorId}&faseTipoId=${faseTipoId}`);

        const calificacion = await res.json();
        console.log("Solicitando evaluación total con parámetros:", {
          proyectoId,
          juezId: investigadorId,
          faseTipoId,
        });

        if (!nuevasCalificaciones[proyectoId]) {
          nuevasCalificaciones[proyectoId] = {};
        }

        nuevasCalificaciones[proyectoId][faseTipoId] = calificacion;
      }

      setCalificacionesTotales(nuevasCalificaciones);
    };

    if (proyectos.length > 0) {
      fetchCalificaciones();
    }
  }, [proyectos]);


  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decoded: any = jwtDecode(token);
        console.log("ID del investigador decodificado:", decoded.id);
        setUser({
          correo: decoded.sub,
          rol: decoded.rol,
          nombres: decoded.nombres,
          apellidoPaterno: decoded.apellidoPaterno,
          apellidoMaterno: decoded.apellidoMaterno,
        });
        setInvestigadorId(decoded.id); // Este cambio es observado por el siguiente useEffect
      } catch (err) {
        console.error("Token inválido", err);
        logout();
      }
    } else {
      logout();
    }
  }, []);
  useEffect(() => {
    if (proyectoSeleccionado?.rubricaId) {
      fetchCriteriosDeRubrica(proyectoSeleccionado.rubricaId);
    }
  }, [proyectoSeleccionado]);

  useEffect(() => {
    const nuevaEvaluacion: Record<string, number> = {};
    criterios.forEach((criterio) => {
      nuevaEvaluacion[criterio.nombre] = 0;
    });
    //setEvaluacion(nuevaEvaluacion);
  }, [criterios]);

  useEffect(() => {
    if (investigadorId !== null) {
      fetchProyectos(investigadorId);
    }
  }, [investigadorId]);

  return (
    <div className="min-h-screen flex font-sans">
      <aside className="fixed top-0 left-0 w-60 h-screen bg-[#0A2E5C] text-white flex flex-col py-6 px-4 z-50">
        <div className="flex flex-col items-center mb-6">
          <img src="/logo.png" alt="Logo" className="w-14 mt-4 mb-2" />
          <h1 className="text-lg font-bold">ProjeXus</h1>
        </div>

        <nav className="flex flex-col space-y-2">
          <button
            onClick={() => handleNavigate("Inicio", "/dashboards/juez")}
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
              handleNavigate("Convocatorias", "/dashboards/juez/convocatorias")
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
              handleNavigate("Evaluaciones", "/dashboards/juez/evaluaciones")
            }
            className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
              activeTab === "Evaluaciones"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <ClipboardList size={18} /> Evaluaciones
          </button>
        </nav>
      </aside>

      <main className="flex-1 p-10 relative ml-60">
        <div className="flex justify-end mb-6 relative" ref={profileRef}>
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="bg-[#4FA2D4] text-white p-2 rounded-full cursor-pointer hover:bg-[#3b90c3]"
          >
            <UserCircle size={24} className="text-white" />
          </button>
          {showProfileMenu && user && (
            <div className="absolute right-0 top-10 w-64 bg-white shadow-lg rounded-lg z-10 border border-gray-200">
              <div className="flex flex-col items-center pt-4">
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
                  className="w-full text-left px-4 cursor-pointer py-2 text-sm hover:bg-gray-100"
                >
                  Mi perfil
                </button>
                <button
                  onClick={logout}
                  className="w-full text-left px-4 py-2 cursor-pointer text-sm text-red-600 hover:bg-red-50"
                >
                  Cerrar sesión
                </button>
              </div>
            </div>
          )}
        </div>

        <h2 className="text-2xl font-bold text-[#2E2E2E] mb-6">
          Proyectos Asignados
        </h2>
        <div className="flex flex-wrap items-center gap-6 mb-8">
          {/* Filtro por modalidad */}
          <div className="flex flex-col">
            <span className="text-sm font-medium text-gray-700 mb-1">
              Filtrar por modalidad:
            </span>
            <div className="flex gap-2">
              {["todas", "equipos", "individual"].map((modo) => (
                <button
                  key={modo}
                  onClick={() => setModalidadFiltro(modo)}
                  className={`px-4 py-2 rounded-md text-sm font-medium border cursor-pointer shadow-sm transition-all ${
                    modalidadFiltro === modo
                      ? "bg-[#4FA2D4] text-white border-[#4FA2D4]"
                      : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                  }`}
                >
                  {modo.charAt(0).toUpperCase() + modo.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Filtro por estado de evaluación */}
          <div className="flex flex-col">
            <span className="text-sm font-medium text-gray-700 mb-1">
              Estado de evaluación:
            </span>
            <div className="flex gap-2">
              {[
                { label: "Todos", value: "todos" },
                { label: "Calificados", value: "calificados" },
                { label: "Por calificar", value: "porCalificar" },
              ].map(({ label, value }) => (
                <button
                  key={value}
                  onClick={() => setEstadoEvaluacionFiltro(value)}
                  className={`px-4 py-2 rounded-md text-sm cursor-pointer font-medium border shadow-sm transition-all ${
                    estadoEvaluacionFiltro === value
                      ? "bg-[#4FA2D4] text-white border-[#4FA2D4]"
                      : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {proyectos
            .filter((p) =>
              modalidadFiltro === "todas"
                ? true
                : (p.modalidad ?? "").toLowerCase() ===
                  modalidadFiltro.toLowerCase()
            )
            .filter((p) => {
              const yaCalificado =
                (p.faseTipo?.id === 1 && p.calificacionRegional != null) ||
                (p.faseTipo?.id === 2 && p.calificacionEstatal != null) ||
                (p.faseTipo?.id === 3 && p.calificacionNacional != null);

              if (estadoEvaluacionFiltro === "todos") return true;
              if (estadoEvaluacionFiltro === "calificados") return yaCalificado;
              if (estadoEvaluacionFiltro === "porCalificar")
                return !yaCalificado;
              return true;
            })
            .map((p) => {
              console.log(
                `Proyecto: ${p.titulo} | Fase ID: ${p.faseTipo?.id} | calificaciónRegional: ${p.calificacionRegional} | calificaciónEstatal: ${p.calificacionEstatal} | calificaciónNacional: ${p.calificacionNacional}`
              );

              return (
                <div
                  key={p.id}
                  className={`relative bg-white rounded-xl shadow-md border-l-4 ${
                    p.modalidad === "individual"
                      ? "border-purple-500"
                      : "border-blue-500"
                  } border bg-gradient-to-br from-white via-[#f8fafc] to-white p-6 flex flex-col justify-between hover:shadow-lg transition-all`}
                >
                  <div className="mb-4">
                    <h3 className="text-lg font-bold text-[#1C3F6A]">
                      {p.titulo}
                    </h3>
                    <p className="text-sm text-gray-500 mb-1">
                      Categoría: {p.categoria}
                    </p>
                    <p className="text-sm text-gray-500">
                      Modalidad:{" "}
                      <span
                        className={`capitalize font-semibold ${
                          p.modalidad === "individual"
                            ? "text-purple-600"
                            : "text-blue-600"
                        }`}
                      >
                        {p.modalidad}
                      </span>
                    </p>
                  </div>
                  <div className="text-sm text-gray-600 space-y-1 mb-4">
                    <p>
                      <strong>ID Equipo:</strong> {p.equipoId ?? "—"}
                    </p>
                    <p>
                      <strong>Líder:</strong> {p.lider || "—"}
                    </p>
                    <p>
                      <strong>Integrantes:</strong> {p.integrantes}
                    </p>
                  </div>
                  <div className="flex justify-between items-center mt-auto">
                    <button
                      onClick={() => {
                        setProyectoSeleccionado(p);
                        setMostrarModal(true);
                      }}
                      className="cursor-pointer text-sm px-4 py-1 rounded bg-[#4FA2D4] text-white hover:bg-[#3b90c3] shadow"
                    >
                      Ver
                    </button>

                    {calificacionesTotales[p.id]?.[p.faseTipo?.id] != null ?(
                      <span className="text-xs font-semibold bg-green-100 text-green-700 px-3 py-1 rounded-full shadow-sm">
                        Calificación: {calificacionesTotales[p.id][p.faseTipo?.id].toFixed(2)}
                      </span>
                    ) : (
                      <button
                        onClick={async () => {
                          setProyectoSeleccionado(p);
                          if (!p.convocatoriaId) {
                            setModalInfo({
                              mostrar: true,
                              titulo: "Convocatoria no encontrada",
                              descripcion:
                                "Este proyecto no tiene una convocatoria asociada. Verifica los datos del proyecto.",
                            });

                            return;
                          }
                          try {
                            const res = await fetch(
                              `http://localhost:8080/api/convocatorias/${p.convocatoriaId}`
                            );
                            if (!res.ok)
                              throw new Error(
                                "No se pudo obtener la convocatoria"
                              );

                            const convocatoria = await res.json();
                            const rubricaId =
                              convocatoria.rubrica?.id ||
                              convocatoria.rubricaId;
                            if (!rubricaId) {
                              setModalInfo({
                                mostrar: true,
                                titulo: "Rúbrica no asignada",
                                descripcion:
                                  "Esta convocatoria aún no tiene una rúbrica de evaluación asignada.",
                              });

                              return;
                            }

                            const criteriosRes = await fetch(
                              `http://localhost:8080/api/rubricas/criterios/${rubricaId}`
                            );
                            if (!criteriosRes.ok)
                              throw new Error(
                                "No se pudieron obtener los criterios"
                              );

                            const criterios = await criteriosRes.json();
                            setCriterios(criterios);
                            setMostrarModalEvaluacion(true);
                          } catch (error) {
                            console.error("Error al obtener criterios:", error);
                            setModalInfo({
                              mostrar: true,
                              titulo: "Error inesperado",
                              descripcion:
                                "Algo malo sucedió, ya estamos en ello.",
                            });
                          }
                        }}
                        className="text-sm px-4 py-1 rounded bg-green-500 text-white hover:bg-green-600 shadow"
                      >
                        Evaluar
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
        <ModalInfo
          mostrar={modalInfo.mostrar}
          titulo={modalInfo.titulo}
          descripcion={modalInfo.descripcion}
          onClose={() => setModalInfo({ ...modalInfo, mostrar: false })}
        />

        {mostrarModalEvaluacion && proyectoSeleccionado && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-gradient-to-br from-white via-[#f0f6ff] to-white rounded-2xl shadow-2xl border border-blue-100 w-full max-w-2xl max-h-[90vh] flex flex-col">
              {/* Encabezado */}
              <div className="bg-[#1C3F6A] text-white px-8 py-4 rounded-t-2xl shadow-md flex items-center gap-3">
                <div className="text-2xl">📋</div>
                <h2 className="text-2xl font-semibold">
                  Criterios de Evaluación
                </h2>
              </div>

              {/* Cuerpo scrollable */}
              <div className="px-8 py-6 overflow-y-auto flex-1">
                <p className="text-sm text-gray-700 mb-6 text-center">
                  Estos son los criterios que se utilizarán para evaluar el
                  proyecto.
                </p>

                <div className="space-y-6 max-w-md mx-auto">
                  {criterios.map((criterio, index) => {
                    const valor = evaluacion[criterio.nombre] || 0;

                    return (
                      <div
                        key={index}
                        className="border border-gray-200 rounded-lg p-4 shadow-sm bg-white"
                      >
                        <h4 className="text-lg font-semibold text-[#1C3F6A] mb-1">
                          {criterio.nombre}
                        </h4>
                        <p className="text-gray-700 text-sm">
                          {criterio.descripcion}
                        </p>

                        {/* Estrellas con medias */}
                        <div className="flex items-center mt-3 gap-2 justify-between">
                          <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map((i) => (
                              <div key={i} className="relative w-6 h-6">
                                {/* Mitad izquierda = media estrella */}
                                <div
                                  className="absolute left-0 top-0 w-1/2 h-full cursor-pointer"
                                  onClick={() =>
                                    setEvaluacion((prev) => ({
                                      ...prev,
                                      [criterio.nombre]: i - 0.5,
                                    }))
                                  }
                                />
                                {/* Mitad derecha = estrella completa */}
                                <div
                                  className="absolute right-0 top-0 w-1/2 h-full cursor-pointer"
                                  onClick={() =>
                                    setEvaluacion((prev) => ({
                                      ...prev,
                                      [criterio.nombre]: i,
                                    }))
                                  }
                                />
                                {/* Fondo de estrella */}
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  fill={
                                    valor >= i
                                      ? "#facc15"
                                      : valor >= i - 0.5
                                      ? "url(#halfGradient)"
                                      : "#e5e7eb"
                                  }
                                  viewBox="0 0 24 24"
                                  className="w-6 h-6 pointer-events-none"
                                >
                                  <defs>
                                    <linearGradient id="halfGradient">
                                      <stop offset="50%" stopColor="#facc15" />
                                      <stop offset="50%" stopColor="#e5e7eb" />
                                    </linearGradient>
                                  </defs>
                                  <path d="M12 .587l3.668 7.568L24 9.748l-6 5.953L19.335 24 12 19.897 4.665 24 6 15.701 0 9.748l8.332-1.593z" />
                                </svg>
                              </div>
                            ))}
                          </div>
                          <div className="text-sm font-medium text-gray-700 min-w-[80px] text-right">
                            {(
                              (valor || 0) *
                              (criterio.puntajeMaximo / 5)
                            ).toFixed(1)}{" "}
                            / {criterio.puntajeMaximo}
                          </div>
                        </div>

                        {/* Comentario */}
                        <textarea
                          className="mt-4 w-full border rounded-md p-2 text-sm text-gray-700"
                          placeholder={`Observaciones sobre ${criterio.nombre.toLowerCase()}...`}
                          value={observaciones[criterio.nombre] || ""}
                          onChange={(e) =>
                            setObservaciones((prev) => ({
                              ...prev,
                              [criterio.nombre]: e.target.value,
                            }))
                          }
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Botones */}
              <div className="px-8 py-4 bg-white rounded-b-2xl flex justify-end">
                <button
                  className="px-5 py-2 bg-white hover:bg-gray-100 text-gray-700 rounded-md font-medium border border-gray-300 shadow-sm"
                  onClick={() => {
                    setMostrarModalEvaluacion(false);
                    setProyectoSeleccionado(null);
                  }}
                >
                  Cerrar
                </button>

                <button
                  onClick={handleGuardarEvaluacion}
                  className="ml-3 px-5 py-2 bg-[#4FA2D4] hover:bg-[#3b90c3] text-white rounded-md font-medium shadow-sm"
                >
                  Guardar evaluación
                </button>
              </div>
            </div>
          </div>
        )}

        {mostrarModal && proyectoSeleccionado && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-5xl relative">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">
                {proyectoSeleccionado.id}
              </h2>

              <div className="grid grid-cols-2 gap-6 text-sm text-gray-700">
                <div>
                  <h3 className="font-semibold">Resumen del Proyecto</h3>
                  <p className="text-gray-600 mt-1">
                    {proyectoSeleccionado.resumen || "Sin resumen disponible"}
                  </p>

                  <h4 className="font-semibold mt-6">Palabras Clave</h4>
                  <p className="text-gray-600 mt-1">
                    {proyectoSeleccionado.palabrasClave || "—"}
                  </p>

                  <h4 className="font-semibold mt-6">Fase Actual</h4>
                  <p className="text-gray-600 mt-1">
                    {proyectoSeleccionado.faseTipo?.id || "—"}
                  </p>

                  <h4 className="font-semibold mt-6">Estado del Proyecto</h4>
                  <p className="text-green-600 font-medium">
                    {proyectoSeleccionado.estado || "Activo"} ●
                  </p>
                </div>

                <div>
                  <p>
                    <strong>Categoría:</strong> {proyectoSeleccionado.categoria}
                  </p>
                  <p>
                    <strong>Institución:</strong>{" "}
                    {proyectoSeleccionado.institucion}
                  </p>
                  <p>
                    <strong>Fecha registro:</strong>{" "}
                    {proyectoSeleccionado.fechaRegistro}
                  </p>
                  <p>
                    <strong>Presupuesto:</strong>{" "}
                    {proyectoSeleccionado.presupuesto}
                  </p>
                  <p>
                    <strong>Impacto:</strong> {proyectoSeleccionado.impacto}
                  </p>
                  <p>
                    <strong>Convocatoria:</strong>{" "}
                    {proyectoSeleccionado.convocatoria}
                  </p>
                </div>
              </div>

              <div className="mt-8">
                <label className="block font-semibold mb-2">Comentario</label>
                <textarea
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                  placeholder="Escribe tu comentario aquí..."
                  className="w-full border rounded-md px-4 py-2 text-sm"
                  rows={4}
                />
              </div>

              <div className="mt-6 flex justify-end gap-2">
                <button
                  className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded cursor-pointer"
                  onClick={() => {
                    setMostrarModal(false);
                    setComentario("");
                    setProyectoSeleccionado(null);
                  }}
                >
                  Cerrar
                </button>
                <button
                  className="bg-[#4FA2D4] hover:bg-[#3b90c3] text-white px-4 py-2 rounded cursor-pointer"
                  onClick={() => {
                    console.log("Comentario enviado:", comentario);
                    setMostrarModal(false);
                    setComentario("");
                  }}
                >
                  Enviar comentario
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
