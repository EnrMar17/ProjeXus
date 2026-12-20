"use client";

import { API_URL } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { jwtDecode } from "jwt-decode";
import ModalInfo from "@/components/ui/ModalInfo";

interface TokenData {
  id: number;
  sub: string;
  rol: string;
}

export default function CrearEquipoPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [nombre, setNombre] = useState("");
  const [integrantes, setIntegrantes] = useState("");
  const [institucion, setInstitucion] = useState("");
  const [area, setArea] = useState("");
  const [modalInfo, setModalInfo] = useState({
    mostrar: false,
    titulo: "",
    descripcion: "",
  });
  const handleCrearEquipo = async () => {
    if (!nombre || !integrantes || !institucion || !area) {
      setModalInfo({
        mostrar: true,
        titulo: "Formulario incompleto",
        descripcion: "Por favor, completa todos los campos antes de continuar.",
      });
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setModalInfo({
        mostrar: true,
        titulo: "Usuario no autenticado",
        descripcion: "Debes iniciar sesión para realizar esta acción.",
      });
      return;
    }

    const decoded = jwtDecode<TokenData>(token);
    const liderId = decoded.id;

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/equipos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre,
          integrantes: parseInt(integrantes),
          institucion,
          area,
          usuarioId: liderId, // 👈 cambio importante
        }),
      });

      if (!response.ok) {
        const data = await response.text(); // 👈 ahora solo se lee si hay error
        console.error("Detalles del error:", data);
        throw new Error("Error al crear equipo");
      }

      setTimeout(() => {
        router.push("/registro/verificacioncorreo");
      }, 1000);
    } catch (error) {
      setModalInfo({
        mostrar: true,
        titulo: "Error al crear el equipo",
        descripcion:
          "Ocurrió un problema al intentar registrar el equipo. Intenta nuevamente más tarde.",
      });
      console.error(error);
      setLoading(false);
    }
    // Cierre correcto de la función handleCrearEquipo
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-[#fdfbfb] font-sans text-center">
      <img src="/logo.png" alt="Logo" className="w-32 mb-4" />
      <h1 className="text-2xl font-bold text-[#2E2E2E]">ProjeXus</h1>
      <h2 className="text-xl font-semibold text-[#2E2E2E] mb-8">
        Crea tu equipo
      </h2>

      <div className="bg-white border shadow-md rounded-xl p-8 w-full max-w-md space-y-4">
        <input
          type="text"
          placeholder="Nombre del equipo"
          className="w-full border border-gray-300 rounded px-4 py-2"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />
        <select
          className="w-full border border-gray-300 rounded px-4 py-2"
          value={integrantes}
          onChange={(e) => setIntegrantes(e.target.value)}
        >
          <option value="">Número de Integrantes</option>
          <option value="2">2</option>
          <option value="3">3</option>
          <option value="4">4</option>
        </select>
        <select
          className="w-full border border-gray-300 rounded px-4 py-2"
          value={institucion}
          onChange={(e) => setInstitucion(e.target.value)}
        >
          <option value="">Institución de adscripción</option>
          <option>IT Morelia</option>
          <option>UPN</option>
          <option>UAM</option>
        </select>
        <select
          className="w-full border border-gray-300 rounded px-4 py-2"
          value={area}
          onChange={(e) => setArea(e.target.value)}
        >
          <option value="">Área de participación</option>
          <option>Tecnología</option>
          <option>Ciencias</option>
          <option>Innovación</option>
        </select>

        <button
          onClick={handleCrearEquipo}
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
            "Crear equipo"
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
