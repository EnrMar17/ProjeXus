"use client";

import { API_URL } from "@/lib/api";
import { useEffect, useState } from "react";

export default function SubidaDocumentos({
  investigadorId,
  onCerrar,
}: {
  investigadorId: number;
  onCerrar: () => void;
}) {
  const [archivo, setArchivo] = useState<File | null>(null);
  const [tipo, setTipo] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [documentosSubidos, setDocumentosSubidos] = useState<any[]>([]);
  const [subiendo, setSubiendo] = useState(false);

  const subirDocumento = async () => {
    if (!archivo || !tipo) {
      setMensaje("❌ Selecciona un tipo y un archivo válido.");
      return;
    }

    const formData = new FormData();
    formData.append("archivo", archivo);
    formData.append("tipo", tipo);
    formData.append("categoria", "documento");
    formData.append("investigadorId", investigadorId.toString());

    try {
      setSubiendo(true);
      const res = await fetch(`${API_URL}/api/investigador/subir-documento`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
        body: formData,
      });

      if (res.ok) {
        setMensaje("✅ Documento subido correctamente");
        setArchivo(null);
        setTipo("");
        cargarDocumentos();
      } else {
        const error = await res.text();
        setMensaje("❌ Error al subir: " + error);
      }
    } catch (err) {
      console.error(err);
      setMensaje("❌ Error inesperado");
    } finally {
      setSubiendo(false);
    }
  };

  const cargarDocumentos = async () => {
    try {
      const res = await fetch(
        `${API_URL}/api/investigador/documentos/${investigadorId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          },
        }
      );

      if (res.ok) {
        const data = await res.json();
        setDocumentosSubidos(data);
      }
    } catch (err) {
      console.error("Error al cargar documentos:", err);
    }
  };

  useEffect(() => {
    if (investigadorId) {
      cargarDocumentos();
    }
  }, [investigadorId]);

  return (
    <div className="space-y-10 mt-6 max-w-3xl mx-auto px-4">
      <div className="bg-white p-6 rounded-xl shadow-xl border border-gray-200 space-y-4">
        <h2 className="text-2xl font-bold text-[#0A2E5C] flex items-center gap-2">
          📁 Subir documentos PIIM
        </h2>

        <p className="text-sm text-gray-600">
          Sube uno o más documentos que cumplan con los requisitos del programa. Solo se aceptan archivos PDF.
        </p>

        <div className="grid md:grid-cols-2 gap-4">
          <select
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
            className="w-full border px-4 py-2 rounded focus:ring-2 focus:ring-[#4FA2D4]"
          >
            <option value="">Selecciona el requisito</option>
            <option value="Requisito 1.1">Adscripción institucional (1.1)</option>
            <option value="Requisito 1.2">Productividad académica (1.2)</option>
            <option value="Requisito 1.3">Docencia o difusión (1.3)</option>
            <option value="Requisito 1.4">Adscripción fuera del estado (1.4)</option>
          </select>

          <input
            type="file"
            accept=".pdf"
            onChange={(e) => setArchivo(e.target.files?.[0] || null)}
            className="w-full border px-4 py-2 rounded focus:ring-2 focus:ring-[#4FA2D4]"
          />
        </div>

        {archivo && (
          <p className="text-sm text-gray-500">📎 Documento seleccionado: <strong>{archivo.name}</strong></p>
        )}

        <div className="flex gap-4 mt-4 flex-wrap">
          <button
            onClick={subirDocumento}
            disabled={!archivo || !tipo || subiendo}
            className={`px-5 py-2 rounded text-white font-semibold transition ${
              archivo && tipo && !subiendo
                ? "bg-green-600 hover:bg-green-700"
                : "bg-gray-400 cursor-not-allowed"
            }`}
          >
            {subiendo ? "Subiendo..." : "Subir documento"}
          </button>

          {documentosSubidos.length > 0 && (
            <button
              onClick={onCerrar}
              className="px-5 py-2 rounded bg-red-500 hover:bg-red-600 text-white font-semibold transition"
            >
              Cerrar formulario
            </button>
          )}
        </div>

        {mensaje && (
          <p className="mt-2 text-sm font-medium text-gray-700">{mensaje}</p>
        )}
      </div>

      {documentosSubidos.length > 0 && (
        <div className="bg-white p-6 rounded-xl shadow border border-gray-200">
          <h3 className="text-lg font-semibold mb-4 text-[#0A2E5C]">📄 Documentos subidos</h3>
          <ul className="space-y-2">
            {documentosSubidos.map((doc) => (
              <li key={doc.id} className="border-b py-2 flex justify-between items-center text-sm">
                <span>
                  ✅ <strong>{doc.tipo}</strong> — {doc.nombreOriginal}
                </span>
                <a
                  href={doc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 underline"
                >
                  Ver PDF
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
