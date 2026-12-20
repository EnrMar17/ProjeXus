"use client";

import { API_URL } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ModalInfo from "@/components/ui/ModalInfo";

export default function UnirseEquipoPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [nombreEquipo, setNombreEquipo] = useState("");
  const [codigoInvitacion, setCodigoInvitacion] = useState("");
  const [modalInfo, setModalInfo] = useState({
    mostrar: false,
    titulo: "",
    descripcion: "",
  });

  const handleContinuar = async () => {
    if (!nombreEquipo || !codigoInvitacion) {
      setModalInfo({
        mostrar: true,
        titulo: "Campos incompletos",
        descripcion: "Completa todos los campos antes de continuar.",
      });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/equipos/unirse`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombreEquipo,
          cod_invitacion: codigoInvitacion,
        }),
      });

      if (!response.ok)
        throw new Error("Código inválido o equipo no encontrado.");

      // Si es exitoso, redirige al siguiente paso
      setTimeout(() => {
        router.push("/registro/verificacioncorreo");
      }, 1000);
    } catch (err) {
      console.error(err);
      setModalInfo({
        mostrar: true,
        titulo: "No se pudo unir al equipo",
        descripcion:
          "Verifica que el código sea válido y que el equipo esté disponible.",
      });
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-[#fdfbfb] font-sans text-center">
      <img src="/logo.png" alt="Logo" className="w-32 mb-4" />
      <h1 className="text-2xl font-bold text-[#2E2E2E]">ProjeXus</h1>
      <h2 className="text-xl font-semibold text-[#2E2E2E] underline mb-8">
        Ingresa a un equipo
      </h2>

      <div className="bg-white border shadow-md rounded-xl p-8 w-full max-w-md space-y-4">
        <div className="text-left">
          <label className="text-sm font-medium text-gray-700">
            Nombre del equipo
          </label>
          <input
            type="text"
            className="w-full mt-1 border border-gray-300 rounded px-4 py-2"
            placeholder="Ej. TeamAlpha"
            value={nombreEquipo}
            onChange={(e) => setNombreEquipo(e.target.value)}
          />
        </div>

        <div className="text-left">
          <label className="text-sm font-medium text-gray-700">
            Código de invitación
          </label>
          <input
            type="text"
            className="w-full mt-1 border border-gray-300 rounded px-4 py-2"
            placeholder="Ej. ABC123"
            value={codigoInvitacion}
            onChange={(e) => setCodigoInvitacion(e.target.value)}
          />
        </div>

        <button
          onClick={handleContinuar}
          disabled={loading}
          className={`w-full text-white font-semibold py-2 rounded transition ${
            loading
              ? "bg-[#3b90c3] cursor-not-allowed"
              : "bg-[#4FA2D4] hover:bg-[#3b90c3]"
          }`}
        >
          {loading ? (
            <div className="flex items-center justify-center gap-2">
              <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></span>
              Cargando...
            </div>
          ) : (
            "Continuar"
          )}
        </button>
        <ModalInfo
          mostrar={modalInfo.mostrar}
          titulo={modalInfo.titulo}
          descripcion={modalInfo.descripcion}
          onClose={() => setModalInfo({ ...modalInfo, mostrar: false })}
        />
      </div>
    </div>
  );
}
