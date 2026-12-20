"use client";
import { API_URL } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useUser } from "@/context/UserContext";
import ModalInfo from "@/components/ui/ModalInfo";

export default function VerificacionPage() {
  const router = useRouter();
  const { archivoUrl, nombreArchivo, setArchivoUrl, setNombreArchivo } =
    useUser();

  const [archivo, setArchivo] = useState<File | null>(null);
  const [subiendo, setSubiendo] = useState(false);
  const [vistaPrevia, setVistaPrevia] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      setModalInfo({
        mostrar: true,
        titulo: "Formato no permitido",
        descripcion: "Solo se permiten archivos en formato PDF.",
      });
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      setModalInfo({
        mostrar: true,
        titulo: "Archivo demasiado grande",
        descripcion:
          "El archivo seleccionado no debe exceder los 3 MB de tamaño.",
      });
      return;
    }

    setArchivo(file);
    setVistaPrevia(URL.createObjectURL(file)); // Vista previa local
  };
  const [modalInfo, setModalInfo] = useState({
    mostrar: false,
    titulo: "",
    descripcion: "",
  });

  const subirTemporalAlBackend = async (
    archivo: File
  ): Promise<string | null> => {
    const formData = new FormData();
    formData.append("archivo", archivo);

    try {
      const response = await fetch(
        `${API_URL}/api/usuarios/documento-temporal`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (response.ok) {
        const data = await response.json();
        setArchivoUrl(data.url);
        setNombreArchivo(data.nombre);
        return data.url;
      } else {
        const error = await response.text();
        console.error("❌ Error al subir temporal:", error);
        return null;
      }
    } catch (err) {
      console.error("❌ Error de red:", err);
      return null;
    }
  };

  const handleContinuar = async () => {
    if (archivoUrl) {
      router.push("/registro/juez/contra");
      return;
    }

    if (!archivo) {
      setModalInfo({
        mostrar: true,
        titulo: "Archivo no seleccionado",
        descripcion: "Por favor selecciona un archivo antes de continuar.",
      });
      return;
    }

    setSubiendo(true);
    const url = await subirTemporalAlBackend(archivo);
    setSubiendo(false);

    if (!url) {
      setModalInfo({
        mostrar: true,
        titulo: "Error al subir archivo",
        descripcion:
          "No se pudo subir el archivo. Intenta nuevamente más tarde.",
      });
      return;
    }

    router.push("/registro/juez/contra");
  };

  const eliminarArchivo = () => {
    setArchivo(null);
    setVistaPrevia(null);
    setArchivoUrl("");
    setNombreArchivo("");
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-white font-sans text-center">
      <img src="/logo.png" alt="Logo" className="w-20 mb-4" />
      <h1 className="text-xl font-bold text-[#333]">ProjeXus</h1>
      <p className="text-lg font-semibold mb-2">Valida tu Identidad</p>
      <p className="text-sm text-gray-600 max-w-xl mb-6">
        Por seguridad, requerimos que subas tu identificación oficial. Asegúrate
        que sea un archivo PDF válido.
      </p>

      <div className="border border-gray-300 rounded-lg p-6 w-full max-w-xl text-left">
        {!archivoUrl && !vistaPrevia && (
          <>
            <label
              htmlFor="fileUpload"
              className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg py-8 cursor-pointer hover:border-[#4FA2D4] transition"
            >
              <span className="text-sm font-semibold text-center text-gray-700">
                Selecciona un archivo o arrástralo aquí
              </span>
              <p className="text-xs text-gray-500 mt-2">
                Solo PDF, máximo 3 MB
              </p>
              <input
                id="fileUpload"
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </>
        )}

        {(archivoUrl || vistaPrevia) && (
          <>
            <div className="mb-4 text-sm text-gray-700">
              ✅ Documento: <strong>{nombreArchivo || archivo?.name}</strong>
              <button
                onClick={eliminarArchivo}
                className="ml-4 text-red-500 underline"
              >
                Eliminar
              </button>
            </div>

            <iframe
              src={archivoUrl || vistaPrevia || ""}
              className="w-full h-64 border"
              title="Vista previa PDF"
            />
          </>
        )}
      </div>

      <button
        onClick={handleContinuar}
        disabled={subiendo || (!archivo && !archivoUrl)}
        className={`mt-6 px-6 py-2 rounded font-semibold transition ${
          subiendo || (!archivo && !archivoUrl)
            ? "bg-gray-300 cursor-not-allowed text-gray-600"
            : "bg-[#4FA2D4] hover:bg-[#3b90c3] text-white"
        }`}
      >
        {subiendo ? "Subiendo..." : "Continuar"}
      </button>

      <ModalInfo
        mostrar={modalInfo.mostrar}
        titulo={modalInfo.titulo}
        descripcion={modalInfo.descripcion}
        onClose={() => setModalInfo({ ...modalInfo, mostrar: false })}
      />
    </div>
  );
}
