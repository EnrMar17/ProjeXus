"use client";

import {useEffect, useState} from "react";

export default function SubidaDocumentos({investigadorId}: {investigadorId: number}) {
    const [archivo, setArchivo] = useState<File | null>(null);
    const [tipo, setTipo] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [documentosSubidos, setDocumentosSubidos] = useState<any[]>([]);

    const subirDocumento = async () => {
        if (!archivo || !tipo) {
            setMensaje("❌ Selecciona un tipo y un archivo válido.");
            return;
        }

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
                const error = await res.text();
                setMensaje("❌ Error al subir: " + error);
            }
        } catch (err) {
            console.error(err);
            setMensaje("❌ Error inesperado");
        }
    };

    const cargarDocumentos = async () => {
        try {
            const res = await fetch(`http://localhost:8080/api/investigador/documentos/${investigadorId}`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
                },
            });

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
            <div className="bg-white p-6 rounded-xl shadow border border-gray-200">
                <h2 className="text-xl font-semibold text-[#0A2E5C] mb-4">📁 Subir documentos PIIM</h2>
                <p className="text-sm text-gray-600 mb-4">
                    Puedes subir uno o más documentos que cumplan con los requisitos del programa. Solo se aceptan
                    archivos PDF.
                </p>

                <select
                    value={tipo}
                    onChange={(e) => setTipo(e.target.value)}
                    className="w-full border px-4 py-2 rounded mb-2"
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
                    className="mb-2 block w-full text-sm text-gray-700"
                />
                {archivo && <p className="text-sm text-gray-500 mb-2">📎 {archivo.name}</p>}

                <button
                    onClick={subirDocumento}
                    disabled={!archivo || !tipo}
                    className={`mt-2 px-5 py-2 rounded text-white font-semibold ${
                        archivo && tipo ? "bg-green-600 hover:bg-green-700" : "bg-gray-400 cursor-not-allowed"
                    }`}
                >
                    Subir documento
                </button>

                {mensaje && <p className="mt-3 text-sm font-medium text-gray-700">{mensaje}</p>}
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
