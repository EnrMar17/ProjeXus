"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Home, ClipboardList, FileText, UserCircle, Bell, Settings } from "lucide-react";
import { jwtDecode } from "jwt-decode";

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
 fase?: {
  id: number;
  nombre: string; 
};
 calificacionRegional?: number;     // 🔽 AGREGAR
  calificacionEstatal?: number;      // 🔽 AGREGAR
  calificacionNacional?: number;  
  estado?: string;
  institucion?: string;
  fechaRegistro?: string;
  presupuesto?: string;
  impacto?: string;
  convocatoria?: string;
  convocatoriaId?: number;
  rubricaId?: number;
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
  const [proyectoSeleccionado, setProyectoSeleccionado] = useState<Proyecto | null>(null);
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
  const [observaciones, setObservaciones] = useState<Record<string, string>>({});
  const [calificaciones, setCalificaciones] = useState<Record<number, number>>({});




  const [criterios, setCriterios] = useState<Criterio[]>([]);
  const nuevaEvaluacion: Record<string, number> = {};
  criterios.forEach((criterio) => {
    nuevaEvaluacion[criterio.nombre] = 0;
  });
  const fetchFaseId = async (proyectoId: number): Promise<number | null> => {
  try {
    const res = await fetch(`http://localhost:8080/api/proyectos/${proyectoId}`);
    if (!res.ok) throw new Error("Error al obtener fase del proyecto");
    const data = await res.json();
    return data.fase?.id || null;
  } catch (error) {
    console.error("Error al obtener faseId:", error);
    return null;
  }
};


  //setEvaluacion(nuevaEvaluacion);
  const handleGuardarEvaluacion = async () => {
    console.log("Fase del proyecto:", proyectoSeleccionado?.fase);
    console.log("Proyecto seleccionado:", proyectoSeleccionado);
    if (!proyectoSeleccionado || !investigadorId) {
    alert("Faltan datos del proyecto o del juez.");
    return;
  }
 const faseId = await fetchFaseId(proyectoSeleccionado.id);
  if (!faseId) {
    alert("❌ No se pudo obtener el ID de la fase del proyecto");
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

    const response = await fetch("http://localhost:8080/api/evaluaciones/proyecto", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const result = await response.text();
    alert(result);
    setMostrarModalEvaluacion(false);
  } catch (error) {
    console.error("Error al guardar evaluación", error);
    alert("❌ Hubo un error al guardar la evaluación");
  }
};



  const fetchCriteriosDeRubrica = async (rubricaId: number) => {
    try {
      const res = await fetch(`http://localhost:8080/api/rubricas/criterios/${rubricaId}`);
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
      const res = await fetch(`http://localhost:8080/api/proyectos/proyectos-asignados/${id}`);
      const data = await res.json(); 
      console.log("Respuesta de backend completa:", data);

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
            className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Inicio" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
              }`}
          >
            <Home size={18} /> Inicio
          </button>

          <button
            onClick={() => handleNavigate("Proyectos", "/dashboards/juez/proyectos")}
            className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Proyectos" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
              }`}
          >
            <FileText size={18} /> Proyectos
          </button>

          <button
            onClick={() => handleNavigate("Evaluaciones", "/dashboards/juez/evaluaciones")}
            className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Evaluaciones" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
              }`}
          >
            <ClipboardList size={18} /> Evaluaciones
          </button>

          <button
            onClick={() => handleNavigate("Convocatorias", "/dashboards/juez/convocatorias")}
            className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Convocatorias" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
              }`}
          >
            <Settings size={18} /> Convocatorias
          </button>
        </nav>
      </aside>

      <main className="flex-1 p-10 relative ml-60">
        <div className="flex justify-end mb-6 relative" ref={profileRef}>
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
                  onClick={() => { setShowProfileMenu(false); router.push("/perfil"); }}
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

        <h2 className="text-2xl font-bold text-[#2E2E2E] mb-6">Proyectos Asignados</h2>
        <div className="overflow-x-auto shadow-lg rounded-xl border border-gray-200">
          <table className="min-w-full text-left bg-white rounded-xl overflow-hidden">
            <thead className="sticky top-0 bg-white shadow-sm z-10">
              <tr className="text-[#1C3F6A] font-semibold text-sm border-b border-gray-200">
                <th className="px-6 py-4">Nombre</th>
                <th className="px-6 py-4">ID de Equipo</th>
                <th className="px-6 py-4">Líder de Equipo</th>
                <th className="px-6 py-4">No. Integrantes</th>
                <th className="px-6 py-4">Categoría</th>
                <th className="px-6 py-4 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-700">
              {proyectos.map((p, index) => {
  console.log(
    `Proyecto: ${p.titulo} | Fase ID: ${p.fase?.id} | calificaciónRegional: ${p.calificacionRegional} | calificaciónEstatal: ${p.calificacionEstatal} | calificaciónNacional: ${p.calificacionNacional}`
  );

  return (
    <tr
      key={p.id}
      className={`transition ${
        index % 2 === 0 ? "bg-[#f5faff]" : "bg-[#eaf4fc]"
      } hover:bg-[#d2e8fb]`}
    >
      <td className="px-6 py-4 whitespace-nowrap">{p.titulo}</td>
      <td className="px-6 py-4">{p.equipoId}</td>
      <td className="px-6 py-4">{p.lider}</td>
      <td className="px-6 py-4">{p.integrantes}</td>
      <td className="px-6 py-4">{p.categoria}</td>
      <td className="px-6 py-4 flex flex-col sm:flex-row justify-center items-center gap-2">
        <button
          className="bg-[#4FA2D4] hover:bg-[#3b90c3] text-white px-4 py-1 rounded text-sm shadow-sm"
          onClick={() => {
            setProyectoSeleccionado(p);
            setMostrarModal(true);
          }}
        >
          Ver
        </button>

        {p.faseId === 1 && p.calificacionRegional != null ? (
          <div className="text-green-600 font-bold text-sm">
            Calificación: {p.calificacionRegional.toFixed(2)}
          </div>
        ) : p.faseId === 2 && p.calificacionEstatal != null ? (
          <div className="text-green-600 font-bold text-sm">
            Calificación: {p.calificacionEstatal.toFixed(2)}
          </div>
        ) :p.faseId === 3 && p.calificacionNacional != null ? (
          <div className="text-green-600 font-bold text-sm">
            Calificación: {p.calificacionNacional.toFixed(2)}
          </div>
        ) : (
          <button
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-1 rounded text-sm shadow-sm"
            onClick={async () => {
              setProyectoSeleccionado(p);
              if (!p.convocatoriaId) {
                alert("Este proyecto no tiene una convocatoria asociada.");
                return;
              }
              try {
                const res = await fetch(`http://localhost:8080/api/convocatorias/${p.convocatoriaId}`);
                if (!res.ok) throw new Error("No se pudo obtener la convocatoria");

                const convocatoria = await res.json();
                const rubricaId = convocatoria.rubrica?.id || convocatoria.rubricaId;
                if (!rubricaId) {
                  alert("Esta convocatoria no tiene una rúbrica asignada.");
                  return;
                }

                const criteriosRes = await fetch(`http://localhost:8080/api/rubricas/criterios/${rubricaId}`);
                if (!criteriosRes.ok) throw new Error("No se pudieron obtener los criterios");

                const criterios = await criteriosRes.json();
                setCriterios(criterios);
                setMostrarModalEvaluacion(true);
              } catch (error) {
                console.error("Error al obtener criterios:", error);
                alert(error.message);
              }
            }}
          >
            Evaluar
          </button>
        )}
      </td>
    </tr>
  );
})}

            </tbody>
          </table>
        </div>

        {mostrarModalEvaluacion && proyectoSeleccionado && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-gradient-to-br from-white via-[#f0f6ff] to-white rounded-2xl shadow-2xl border border-blue-100 w-full max-w-2xl max-h-[90vh] flex flex-col">

              {/* Encabezado */}
              <div className="bg-[#1C3F6A] text-white px-8 py-4 rounded-t-2xl shadow-md flex items-center gap-3">
                <div className="text-2xl">📋</div>
                <h2 className="text-2xl font-semibold">Criterios de Evaluación</h2>
              </div>

              {/* Cuerpo scrollable */}
              <div className="px-8 py-6 overflow-y-auto flex-1">
                <p className="text-sm text-gray-700 mb-6 text-center">
                  Estos son los criterios que se utilizarán para evaluar el proyecto.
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
        <p className="text-gray-700 text-sm">{criterio.descripcion}</p>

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
            {((valor || 0) * (criterio.puntajeMaximo / 5)).toFixed(1)} / {criterio.puntajeMaximo}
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
                  <p className="text-gray-600 mt-1">{proyectoSeleccionado.resumen || "Sin resumen disponible"}</p>

                  <h4 className="font-semibold mt-6">Palabras Clave</h4>
                  <p className="text-gray-600 mt-1">{proyectoSeleccionado.palabrasClave || "—"}</p>

                  <h4 className="font-semibold mt-6">Fase Actual</h4>
                  <p className="text-gray-600 mt-1">{proyectoSeleccionado.fase || "—"}</p>

                  <h4 className="font-semibold mt-6">Estado del Proyecto</h4>
                  <p className="text-green-600 font-medium">{proyectoSeleccionado.estado || "Activo"} ●</p>
                </div>

                <div>
                  <p><strong>Categoría:</strong> {proyectoSeleccionado.categoria}</p>
                  <p><strong>Institución:</strong> {proyectoSeleccionado.institucion}</p>
                  <p><strong>Fecha registro:</strong> {proyectoSeleccionado.fechaRegistro}</p>
                  <p><strong>Presupuesto:</strong> {proyectoSeleccionado.presupuesto}</p>
                  <p><strong>Impacto:</strong> {proyectoSeleccionado.impacto}</p>
                  <p><strong>Convocatoria:</strong> {proyectoSeleccionado.convocatoria}</p>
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
                  className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded"
                  onClick={() => {
                    setMostrarModal(false);
                    setComentario("");
                    setProyectoSeleccionado(null);
                  }}
                >
                  Cerrar
                </button>
                <button
                  className="bg-[#4FA2D4] hover:bg-[#3b90c3] text-white px-4 py-2 rounded"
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
