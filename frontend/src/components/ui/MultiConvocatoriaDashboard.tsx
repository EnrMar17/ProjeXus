import { useState } from "react";
import { CheckCircle, Clock, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";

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
  proyectoRegistrado?: boolean;
  equipoAsignado?: boolean;
  evaluacion?: {
    calificacion: number;
    comentario: string;
    fecha: string;
  };
}

interface Props {
  user: UsuarioInfo;
  convocatorias: Convocatoria[];
}

export default function MultiConvocatoriaDashboard({
  user,
  convocatorias,
}: Props) {
  const router = useRouter();
  const [convocatoriaId, setConvocatoriaId] = useState<number>(
    convocatorias[0]?.id || 0
  );

  const convocatoria = convocatorias.find((c) => c.id === convocatoriaId);

  const fases = ["Local", "Estatal", "Nacional"];

  const coloresFase = {
    Local: "bg-yellow-100 text-yellow-800 border-yellow-300",
    Estatal: "bg-blue-100 text-blue-800 border-blue-300",
    Nacional: "bg-purple-100 text-purple-800 border-purple-300",
  };

  const iconosFase = {
    Local: "🥉",
    Estatal: "🥈",
    Nacional: "🥇",
  };

  const formatFecha = (fechaStr: string): string => {
    const fecha = new Date(fechaStr);
    return isNaN(fecha.getTime())
      ? "Fecha no registrada"
      : fecha.toLocaleDateString("es-MX", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-8 mt-10">
      <h1 className="text-3xl font-bold text-[#2E2E2E]">
        ¡Hola {user.nombres}, bienvenido a{" "}
        <span className="text-[#4FA2D4]">ProjeXus</span>!
      </h1>

      {convocatorias.length > 1 && (
        <div className="mt-4">
          <label className="text-sm font-medium text-gray-700">
            Selecciona una convocatoria:
          </label>
          <select
            className="ml-2 px-2 py-1 border border-gray-300 rounded"
            value={convocatoriaId}
            onChange={(e) => setConvocatoriaId(Number(e.target.value))}
          >
            {convocatorias.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>
        </div>
      )}

      {convocatoria ? (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div
              className={`px-4 py-2 rounded border ${
                coloresFase[convocatoria.fase]
              }`}
            >
              <span className="font-medium">
                Fase actual: {convocatoria.fase} {iconosFase[convocatoria.fase]}
              </span>
            </div>

            <div className="flex gap-4">
              {fases.map((fase, index) => (
                <div key={fase} className="flex items-center gap-2">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      convocatoria.fase === fase
                        ? "bg-[#4FA2D4] text-white"
                        : "bg-gray-200 text-gray-500"
                    }`}
                  >
                    {index + 1}
                  </div>
                  <span
                    className={
                      convocatoria.fase === fase
                        ? "text-[#4FA2D4] font-semibold"
                        : "text-gray-500"
                    }
                  >
                    {fase}
                  </span>
                </div>
              ))}
            </div>

            <div className="bg-white p-4 rounded shadow">
              <h3 className="font-semibold text-[#4FA2D4] text-lg">Resumen</h3>
              <p className="text-sm mt-1">
                <strong>Modalidad:</strong> {convocatoria.modalidad}
              </p>
              <p className="text-sm">
                <strong>Estado:</strong> {convocatoria.estado}
              </p>
              <p className="text-sm">
                <strong>Inscrito el:</strong>{" "}
                {formatFecha(convocatoria.fecha_inscripcion)}
              </p>
            </div>

            {!convocatoria.proyectoRegistrado && (
              <div className="bg-yellow-50 border-l-4 border-yellow-400 p-3 text-sm rounded">
                No has registrado un proyecto para esta convocatoria.
                <button
                  onClick={() =>
                    router.push(
                      `/dashboards/participante/proyecto?convocatoria=${convocatoria.id}`
                    )
                  }
                  className="ml-2 underline text-[#4FA2D4]"
                >
                  Crear proyecto
                </button>
              </div>
            )}

            {!convocatoria.equipoAsignado && (
              <div className="bg-yellow-50 border-l-4 border-yellow-400 p-3 text-sm rounded">
                No estás asignado a un equipo en esta convocatoria.
                <button
                  onClick={() =>
                    router.push(
                      `/dashboards/participante/equipo?convocatoria=${convocatoria.id}`
                    )
                  }
                  className="ml-2 underline text-[#4FA2D4]"
                >
                  Unirme o crear equipo
                </button>
              </div>
            )}

            {convocatoria.evaluacion && (
              <div className="bg-white p-4 rounded shadow">
                <h3 className="font-semibold text-[#4FA2D4] text-lg">
                  Evaluación
                </h3>
                <p className="text-sm text-green-600 font-medium">
                  Calificación: {convocatoria.evaluacion.calificacion}/100
                </p>
                <p className="text-sm mt-1">
                  {convocatoria.evaluacion.comentario}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Evaluado el: {formatFecha(convocatoria.evaluacion.fecha)}
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <p className="mt-4 text-gray-500">
          No se encontró información de convocatoria.
        </p>
      )}
    </div>
  );
}
