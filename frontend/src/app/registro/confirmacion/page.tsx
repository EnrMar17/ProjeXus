"use client";
import { useRouter } from "next/navigation";

export default function VerificacionCorreoPage() {
  const router = useRouter();

  const handleVerificado = () => {
    // Aquí podrías hacer una llamada para validar el token real
    router.push("/login");
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-white font-sans text-center">
      <img src="/logo.png" alt="Logo" className="w-32 mb-4" />
      <h1 className="text-xl font-bold text-gray-800">¡Gracias por registrarte!</h1>
      <p className="text-sm text-gray-600 max-w-md mt-2">
        Hemos enviado un correo de verificación a tu dirección. Por favor, revisa tu bandeja de entrada
        y haz clic en el enlace para verificar tu cuenta.
      </p>

      <div className="mt-8">
        <p className="text-sm text-gray-500 mb-4">
          Una vez que hayas verificado tu correo, continuarás el proceso en el link que hayas recibido:
        </p>
        <button
          onClick={handleVerificado}
          className="bg-[#4FA2D4] hover:bg-[#3b90c3] text-white font-semibold px-6 py-2 rounded transition"
        >
          Correo verificado
        </button>
      </div>
    </div>
  );
}
