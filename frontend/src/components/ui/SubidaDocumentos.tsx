"use client";

import { useState } from "react";

export default function SubidaDocumentos() {
  const [archivoIdentidad, setArchivoIdentidad] = useState<File | null>(null);
  const [tipoIdentidad, setTipoIdentidad] = useState("");
  const [mensajeIdentidad, setMensajeIdentidad] = useState("");

  const [archivoRequisito, setArchivoRequisito] = useState<File | null>(null);
  const [tipoRequisito, setTipoRequisito] = useState("");
  const [mensajeRequisito, setMensajeRequisito] = useState("");

  const subirArchivo = async (
    archivo: File,
    tipo: string,
    categoria: string,
    setMensaje: (msg: string) => void
  ) => {
    const formData = new FormData();
    formData.append("archivo", archivo);
    formData.append("tipo", tipo);
    formData.append("categoria", categoria);

    try {
      const res = await fetch(
        "http://localhost:8080/api/investigador/subir-documento",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          },
          body: formData,
        }
      );

      if (res.ok) {
        setMensaje("✅ Documento subido correctamente");
      } else {
        const error = await res.text();
        setMensaje("❌ Error al subir: " + error);
      }
    } catch (err) {
      console.error(err);
      setMensaje("❌ Error inesperado");
    }
  };

  return (
    <div className="space-y-8 mt-6">
      {/* DOCUMENTO DE IDENTIDAD */}
      <div className="bg-white p-6 rounded-lg shadow-md border max-w-xl">
        <h3 className="text-lg font-bold mb-4 text-[#0A2E5C]">
          Subir documento de identidad
        </h3>
        <select
          value={tipoIdentidad}
          onChange={(e) => setTipoIdentidad(e.target.value)}
          className="w-full mb-3 border px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]"
        >
          <option value="">Selecciona un tipo</option>
          <option value="INE">INE</option>
          <option value="Pasaporte">Pasaporte</option>
          <option value="Cédula Profesional">Cédula Profesional</option>
        </select>
        <input
          type="file"
          accept=".pdf"
          onChange={(e) => setArchivoIdentidad(e.target.files?.[0] || null)}
          className="mb-3"
        />
        <button
          className="bg-[#0A2E5C] text-white px-4 py-2 rounded hover:bg-[#143B70] transition"
          onClick={() => {
            if (archivoIdentidad && tipoIdentidad) {
              subirArchivo(
                archivoIdentidad,
                tipoIdentidad,
                "identidad",
                setMensajeIdentidad
              );
            } else {
              setMensajeIdentidad("❌ Selecciona tipo y archivo");
            }
          }}
        >
          Subir documento
        </button>
        {mensajeIdentidad && <p className="mt-2 text-sm">{mensajeIdentidad}</p>}
      </div>

      {/* DOCUMENTOS DE REQUISITO */}
      <div className="bg-white p-6 rounded-lg shadow-md border max-w-xl">
        <h3 className="text-lg font-bold mb-4 text-[#0A2E5C]">
          Subir requisitos PIIM (1.1 a 1.4)
        </h3>
        <select
          value={tipoRequisito}
          onChange={(e) => setTipoRequisito(e.target.value)}
          className="w-full mb-3 border px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]"
        >
          <option value="">Selecciona un requisito</option>
          <option value="Requisito 1.1">Adscripción institucional (1.1)</option>
          <option value="Requisito 1.2">Productividad (1.2)</option>
          <option value="Requisito 1.3">Docencia o difusión (1.3)</option>
          <option value="Requisito 1.4">
            Adscripción fuera del estado (1.4)
          </option>
        </select>
        <input
          type="file"
          accept=".pdf"
          onChange={(e) => setArchivoRequisito(e.target.files?.[0] || null)}
          className="mb-3"
        />
        <button
          className="bg-[#4FA2D4] text-white px-4 py-2 rounded hover:bg-[#3b90c3] transition"
          onClick={() => {
            if (archivoRequisito && tipoRequisito) {
              subirArchivo(
                archivoRequisito,
                tipoRequisito,
                "requisito",
                setMensajeRequisito
              );
            } else {
              setMensajeRequisito("❌ Selecciona tipo y archivo");
            }
          }}
        >
          Subir documento
        </button>
        {mensajeRequisito && <p className="mt-2 text-sm">{mensajeRequisito}</p>}
      </div>
    </div>
  );
}
