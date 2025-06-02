"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ModalInfo from "@/components/ui/ModalInfo";

export default function VerificacionPage() {
  const router = useRouter();
  const [archivo, setArchivo] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setArchivo(e.target.files[0]);
    }
  };
  const [modalInfo, setModalInfo] = useState({
    mostrar: false,
    titulo: "",
    descripcion: "",
  });

  const handleContinuar = () => {
    if (!archivo) {
      setModalInfo({
        mostrar: true,
        titulo: "Archivo requerido",
        descripcion: "Por favor, sube un archivo antes de continuar.",
      });
      return;
    }

    // Aquí podrías hacer validación o carga al backend
    router.push("/registro/participante/equipo");
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-white font-sans text-center">
      <img src="/logo.png" alt="Logo" className="w-32 mb-4" />
      <h1 className="text-xl font-bold text-[#333]">ProjeXus</h1>
      <p className="text-lg font-semibold mb-2">Valida tu Identidad</p>
      <p className="text-sm text-gray-600 max-w-xl mb-6">
        Para nosotros, tu información es muy importante. Validar tu identidad
        nos permite garantizar un entorno seguro, confiable y exclusivo para
        participantes y jueces, asegurando que cada usuario sea quien dice ser.
      </p>

      <div className="border border-gray-300 rounded-lg p-6 w-full max-w-xl text-left">
        <h2 className="font-bold mb-2">📂 Subir Identificación Oficial</h2>
        <p className="text-sm text-gray-500 mb-4">
          Selecciona y sube un archivo
        </p>

        <label
          htmlFor="fileUpload"
          className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg py-8 cursor-pointer hover:border-[#4FA2D4] transition"
        >
          <span className="text-sm font-semibold text-center text-gray-700">
            Selecciona un archivo o arrástralo y suéltalo aquí
          </span>
          <p className="text-xs text-gray-500 mt-2">
            Solo archivos PDF, no mayor a 1 MB
          </p>
          <input
            id="fileUpload"
            type="file"
            accept=".pdf"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      </div>

      <button
        onClick={handleContinuar}
        className="mt-6 bg-[#4FA2D4] hover:bg-[#3b90c3] text-white font-semibold px-6 py-2 rounded transition"
      >
        Continuar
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
