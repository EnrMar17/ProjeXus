"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ContraPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validar contraseña
    if (password.length < 8) {
      alert("La contraseña debe tener al menos 8 caracteres.");
      return;
    }
    if (password !== confirmPassword) {
      alert("Las contraseñas no coinciden.");
      return;
    }

    // Redireccionar
    router.push("/registro/participante/verificacion");
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white px-4">
      <img src="/logo.png" alt="Logo" className="w-20 mb-4" />
      <h1 className="text-xl font-bold text-center text-[#333]">ProjeXus</h1>
      <p className="text-center text-gray-600 font-medium mb-6">Crea tu Contraseña</p>

      <form onSubmit={handleSubmit} className="bg-white border shadow-md rounded-lg p-6 w-full max-w-md">
        <label className="block text-sm font-semibold mb-2">Elija una contraseña</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border px-3 py-2 rounded mb-4"
          required
        />

        <label className="block text-sm font-semibold mb-2">Confirme la contraseña</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="w-full border px-3 py-2 rounded mb-4"
          required
        />

        <p className="text-xs text-gray-500 mb-4">Mínimo 8 caracteres</p>

        <button
          type="submit"
          className="bg-[#4FA2D4] hover:bg-[#3b90c3] text-white font-semibold px-6 py-2 rounded w-full"
        >
          Continuar
        </button>
      </form>
    </div>
  );
}
