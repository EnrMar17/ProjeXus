"use client";
import { FC } from "react";

interface ModalConfirmProps {
  mostrar: boolean;
  titulo: string;
  descripcion?: string;
  onCancelar: () => void;
  onConfirmar: () => void;
}

const ModalConfirm: FC<ModalConfirmProps> = ({
  mostrar,
  titulo,
  descripcion,
  onCancelar,
  onConfirmar,
}) => {
  if (!mostrar) return null;

  return (
    <div className="fixed inset-0 bg-white/30 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 text-center border border-gray-200 transition-all duration-300 transform scale-95 opacity-0 animate-fade-in">
        <div className="flex flex-col items-center mb-4 space-y-1">
          <svg
            className="w-10 h-10 text-[#4FA2D4]"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"
            />
          </svg>
          <h2 className="text-base font-bold text-gray-800">{titulo}</h2>
          {descripcion && (
            <p className="text-sm text-gray-600">{descripcion}</p>
          )}
        </div>

        <div className="flex justify-center gap-3 mt-4">
          <button
            onClick={onCancelar}
            className="px-4 py-2 rounded-md bg-gray-200 text-gray-800 font-medium hover:bg-gray-300 transition"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirmar}
            className="px-4 py-2 rounded-md bg-[#4FA2D4] text-white font-medium hover:bg-[#3b90c3] transition"
          >
            Salir de todos modos
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalConfirm;
