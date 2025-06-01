import {
  CheckCircle,
  Clock,
  XCircle,
  Users,
  FilePlus,
  FileText,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react"; // Asegúrate de tener esto arriba
import dynamic from "next/dynamic";

interface UsuarioInfo {
  correo: string;
  rol: string;
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  verificacionDosPasos: boolean;
}

interface Convocatoria {
  id: number;
  nombre: string;
  modalidad: string;
  estado: string;
  fecha_inscripcion: string;
  fase: "Local" | "Estatal" | "Nacional";
  proyectoRegistrado: boolean;
  equipoAsignado: boolean;
  evaluacion: {
    calificacion: number;
    comentarios: string;
    fecha: string;
  } | null;
}

interface Props {
  user: UsuarioInfo;
  convocatorias: Convocatoria[];
}

export default function DashboardParticipante({ user, convocatorias }: Props) {
  const router = useRouter();

  const formatFecha = (fechaStr: string): string => {
    const fecha = new Date(fechaStr);
    return isNaN(fecha.getTime())
      ? "Fecha inválida"
      : fecha.toLocaleDateString("es-MX", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
  };
  const convocatoria = convocatorias[0];

  if (!convocatoria) {
    return (
      <div className="w-full flex justify-center mt-16 px-6">
        <div className="w-full max-w-4xl">
          <h1 className="text-2xl font-bold text-[#2E2E2E]">
            ¡Hola {user?.nombres || "Participante"}, bienvenido a{" "}
            <span className="text-[#4FA2D4]">ProjeXus</span>!
          </h1>
          <p className="text-gray-600 mt-2">
            Aquí podrás participar en convocatorias, gestionar tu equipo y
            presentar tu proyecto.
          </p>
          <div className="mt-6 bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded shadow">
            <p className="text-yellow-800 font-medium">
              Aún no estás inscrito en ninguna convocatoria.
            </p>
            <p className="text-sm mt-1 text-gray-700">
              Puedes consultar las convocatorias activas disponibles y unirte
              para comenzar tu participación.
            </p>
            <button
              onClick={() =>
                router.push("/dashboards/participante/convocatorias")
              }
              className="cursor-pointer mt-3 bg-[#4FA2D4] text-white px-4 py-2 rounded hover:bg-[#3b90c3] text-sm"
            >
              Ver convocatorias disponibles
            </button>
          </div>
        </div>
      </div>
    );
  }

  console.log("Proyecto:", convocatoria.proyectoRegistrado);

  console.log("Equipo:", convocatoria.equipoAsignado);
  console.log("Evaluación:", convocatoria.evaluacion);

  const frases = [
    "💡 Recuerda: tu proyecto puede transformar el mundo.",
    "🚀 Cada paso cuenta, incluso los pequeños.",
    "🏆 El esfuerzo constante vence al talento inconstante.",
    "✨ ¡Estás más cerca de lo que crees!",
    "💡 Tu proyecto puede transformar el mundo.",
    "🚀 Cada línea de código cuenta.",
    "🎯 El primer paso ya lo diste, ¡sigue avanzando!",
    "🏗️ Grandes ideas comienzan con pequeños bocetos.",
    "✨ La innovación es la forma más bella de rebelarse.",
    "🌱 Todo gran cambio empieza con una propuesta.",
    "💪 No estás solo, tu equipo es tu fuerza.",
    "🏆 No compitas con otros, compite con tu versión de ayer.",
    "📚 Aprende del proceso, no solo del resultado.",
    "🔧 Los errores también construyen proyectos sólidos.",
    "⚙️ La constancia vale más que el talento disperso.",
    "🛡️ Las ideas valientes necesitan personas comprometidas.",
    "🌟 No subestimes el impacto de tu proyecto.",
    "🔍 Cada revisión mejora tu propuesta.",
    "📈 Cada intento es una nueva oportunidad de destacar.",
    "🔥 Tienes el potencial para sorprender al mundo.",
    "💬 Comparte, colabora, crece.",
    "🧠 Creatividad + esfuerzo = resultado ProjeXus.",
  ];
  const faseProyecto = "Estatal"; // Puede ser: Local, Estatal, Nacional

  const [indexFrase, setIndexFrase] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setIndexFrase((prev) => (prev + 1) % frases.length);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  const iconosFase = { Local: "🥉", Estatal: "🥈", Nacional: "🥇" };
  const coloresFase = {
    Local: "bg-yellow-100 text-yellow-800 border-yellow-300",
    Estatal: "bg-blue-100 text-blue-800 border-blue-300",
    Nacional: "bg-purple-100 text-purple-800 border-purple-300",
  };
  const [frase, setFrase] = useState("");

  useEffect(() => {
    const aleatoria = frases[Math.floor(Math.random() * frases.length)];
    setFrase(aleatoria);
  }, []);
  const fases: string[] = ["Local", "Estatal", "Nacional"];

  return (
    <div className="w-full max-w-7xl mx-auto px-8 mt-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Columna izquierda */}
      <div className="col-span-2">
        <h1 className="text-3xl font-bold text-[#2E2E2E]">
          ¡Hola {user?.nombres || "Participante"}, bienvenido a{" "}
          <span className="text-[#4FA2D4]">ProjeXus</span>!
        </h1>
        <p className="mt-2 text-sm text-[#4FA2D4] italic">{frase}</p>

        <p className="text-gray-600 mt-2 mb-6">
          Aquí podrás participar en convocatorias, gestionar tu equipo y
          presentar tu proyecto.
        </p>
        {/* Tarjeta de fase */}
        <div
          className={`flex items-center gap-3 p-4 rounded-lg border ${
            coloresFase[convocatoria.fase]
          }`}
        >
          <span className="text-3xl">{iconosFase[convocatoria.fase]}</span>
          <div>
            <p className="text-sm text-gray-500">Fase actual</p>
            <p className="text-lg font-semibold">{convocatoria.fase}</p>
          </div>
        </div>

        {/* Stepper visual */}
        <div className="flex items-center gap-4 mt-4">
          {fases.map((fase, i) => (
            <div key={i} className="flex items-center gap-2">
              <div
                className={`w-6 h-6 rounded-full text-xs flex items-center justify-center font-bold ${
                  fase === faseProyecto
                    ? "bg-[#4FA2D4] text-white"
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                {i + 1}
              </div>
              <span
                className={
                  fase === faseProyecto
                    ? "text-[#4FA2D4] font-semibold"
                    : "text-gray-500"
                }
              >
                {fase}
              </span>
              {i < fases.length - 1 && (
                <div className="w-6 h-[2px] bg-gray-300"></div>
              )}
            </div>
          ))}
        </div>
        {/* Sección resumen general */}
        <div className="bg-white p-4 rounded-lg shadow mb-6">
          <h3 className="text-lg font-semibold text-[#4FA2D4] mb-3">
            Resumen general
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
            <div>
              <strong>Convocatoria:</strong> {convocatoria?.nombre || "N/A"}
            </div>
            <div>
              <strong>Equipo:</strong>{" "}
              {convocatoria?.equipoAsignado ? "Asignado" : "Sin asignar"}
            </div>
            <div>
              <strong>Proyecto:</strong>{" "}
              {convocatoria?.proyectoRegistrado
                ? "Registrado"
                : "No registrado"}
            </div>
            <div>
              <strong>Estado:</strong> {convocatoria?.estado || "Desconocido"}
            </div>
            <div>
              <strong>Fase:</strong>{" "}
              <span
                className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                  convocatoria?.fase === "Nacional"
                    ? "bg-purple-100 text-purple-700"
                    : convocatoria?.fase === "Estatal"
                    ? "bg-blue-100 text-blue-700"
                    : "bg-yellow-100 text-yellow-700"
                }`}
              >
                {convocatoria?.fase || "Local"}
              </span>
            </div>
          </div>
        </div>

        {/* Fases del proceso */}
        <div className="bg-white p-4 rounded-lg shadow mb-6">
          <h3 className="text-lg font-semibold text-[#4FA2D4] mb-3">
            Estado del proceso
          </h3>
          <div className="flex items-center space-x-4 text-sm">
            <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-700 font-semibold">
              ✔️ Inscripción
            </span>{" "}
            <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-700 font-semibold">
              ✔️ Equipo
            </span>
            <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-[#4FA2D4] font-semibold">
              ⏳ Proyecto
            </span>
            <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-550 font-medium">
              🔲 Evaluación
            </span>
            <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-550 font-medium">
              🔲 Resultados
            </span>
          </div>
        </div>

        {convocatoria?.evaluacion && (
          <div className="bg-white p-4 rounded-lg shadow mb-6">
            <h3 className="text-lg font-semibold text-[#4FA2D4] mb-3">
              Evaluación
            </h3>
            <p className="text-sm text-gray-700">
              Calificación:{" "}
              <span className="font-semibold text-green-600">
                {convocatoria.evaluacion.calificacion}/100
              </span>
            </p>
            <p className="text-sm text-gray-700 mt-1">
              Comentarios: "{convocatoria.evaluacion.comentarios}"
            </p>
            <p className="text-xs text-gray-500 mt-2">
              Evaluado el: {formatFecha(convocatoria.evaluacion.fecha)}
            </p>
          </div>
        )}

        {/* Actividad reciente */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-[#4FA2D4] mb-3">
            Actividad reciente
          </h3>
          <ul className="text-sm text-gray-700 space-y-1">
            <li>📁 Registraste tu proyecto “EcoSmart” — 01 Jun 2025</li>
            <li>👥 Te uniste al equipo “Innovadores 2025” — 27 May 2025</li>
            <li>
              ✅ Te inscribiste a la convocatoria “KikeGay4” — 25 May 2025
            </li>
          </ul>
        </div>
      </div>

      {/* Columna derecha: Convocatorias */}
      <div className="col-span-1">
        {convocatorias.length === 0 && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-5 rounded-lg shadow">
            <p className="text-yellow-800 font-semibold">
              Aún no estás inscrito en ninguna convocatoria.
            </p>
            <p className="text-sm text-gray-700 mt-1">
              Puedes consultar las convocatorias activas disponibles y unirte.
            </p>
            <button
              onClick={() =>
                router.push("/dashboards/participante/convocatorias")
              }
              className="mt-3 bg-[#4FA2D4] text-white px-4 py-2 rounded hover:bg-[#3b90c3] text-sm"
            >
              Ver convocatorias disponibles
            </button>
          </div>
        )}

        {convocatorias.length > 0 && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-[#2E2E2E] flex items-center gap-2">
              📃 Mis convocatorias inscritas
            </h2>
            {convocatorias.map((conv, index) => (
              <div
                key={index}
                className={`bg-$
                  {conv.estado === "Abierta" ? "green-50" : "red-50"
                } p-4 rounded-lg shadow-md border border-gray-100`}
              >
                <h3 className="text-lg font-bold text-[#4FA2D4] mb-1">
                  {conv.nombre}
                </h3>
                <p className="text-sm text-gray-700">
                  Modalidad: {conv.modalidad}
                </p>
                <p className="text-sm text-gray-700 flex items-center">
                  Estado actual:
                  {conv.estado === "Abierta" && (
                    <>
                      <CheckCircle className="text-green-600 w-4 h-4 ml-2 mr-1" />
                      <span className="text-green-700 font-semibold">
                        {conv.estado}
                      </span>
                    </>
                  )}
                  {conv.estado === "Cerrada" && (
                    <>
                      <XCircle className="text-red-600 w-4 h-4 ml-2 mr-1" />
                      <span className="text-red-700 font-semibold">
                        {conv.estado}
                      </span>
                    </>
                  )}
                  {conv.estado !== "Abierta" && conv.estado !== "Cerrada" && (
                    <>
                      <Clock className="text-yellow-600 w-4 h-4 ml-2 mr-1" />
                      <span className="text-yellow-700 font-semibold">
                        {conv.estado}
                      </span>
                    </>
                  )}
                </p>
                <p className="text-xs text-gray-500 mt-1"></p>
                <div className="mt-4 flex flex-col gap-2">
                  <button
                    onClick={() =>
                      router.push("/dashboards/participante/proyecto")
                    }
                    className="text-sm text-white bg-[#4FA2D4] hover:bg-[#3b90c3] px-3 py-1 rounded"
                  >
                    Ir a mi Proyecto
                  </button>
                  <button
                    onClick={() =>
                      router.push("/dashboards/participante/equipo")
                    }
                    className="text-sm text-[#4FA2D4] border border-[#4FA2D4] px-3 py-1 rounded hover:bg-[#f0faff]"
                  >
                    Ir a mi Equipo
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
