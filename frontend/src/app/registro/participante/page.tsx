"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegistroParticipante() {
  const router = useRouter();
  const [profileImage, setProfileImage] = useState("/avatar.png");

  const handleContinuar = (e: React.FormEvent) => {
    e.preventDefault();
    router.push("/registro/participante/contra");
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-white font-sans">
      <div className="text-center mb-6">
        <img src="/logo.png" alt="Logo" className="w-20 mx-auto mb-2" />
        <h1 className="text-xl font-bold text-gray-800">ProjeXus</h1>
        <p className="text-sm font-medium text-gray-600">
          Completa tu registro como Usuario
        </p>
      </div>

      <div className="bg-white shadow-md border border-gray-200 rounded-xl px-8 py-10 max-w-5xl w-full">
        <form
          onSubmit={handleContinuar}
          className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center"
        >
          <input
            type="text"
            placeholder="Nombre Completo"
            className="col-span-1 md:col-span-1 border rounded px-3 py-2"
          />
          <input
            type="text"
            placeholder="Institución"
            className="col-span-1 md:col-span-1 border rounded px-3 py-2"
          />
          <input
            type="email"
            placeholder="Correo institucional"
            className="col-span-1 md:col-span-1 border rounded px-3 py-2"
          />
          <select className="col-span-1 md:col-span-1 border rounded px-3 py-2">
            <option value="">Género</option>
            <option>Masculino</option>
            <option>Femenino</option>
            <option>Otro</option>
          </select>

          <input
            type="date"
            className="col-span-1 md:col-span-1 border rounded px-3 py-2"
          />
          <input
            type="tel"
            placeholder="Número telefónico"
            className="col-span-1 md:col-span-1 border rounded px-3 py-2"
          />
          <input
            type="text"
            placeholder="Dirección"
            className="col-span-2 md:col-span-1 border rounded px-3 py-2"
          />

          <div className="col-span-1 text-center">
            <h2 className="text-sm font-medium text-gray-700 mb-2">
              Foto de Perfil
            </h2>
            <div className="relative w-24 h-24 mx-auto mt-2">
              <img
                src="/default-avatar.png"
                alt="Avatar"
                className="w-full h-full object-cover rounded-full border border-gray-300"
              />
              <label htmlFor="profileUpload">
                <div className="absolute bottom-0 right-0 bg-[#4FA2D4] text-white rounded-full p-1 cursor-pointer">
                  ✏️
                </div>
              </label>
              <input
                id="profileUpload"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    const reader = new FileReader();
                    reader.onload = (ev) =>
                      setProfileImage(ev.target?.result as string);
                    reader.readAsDataURL(e.target.files[0]);
                  }
                }}
              />
            </div>
          </div>

          <select className="col-span-1 border rounded px-3 py-2">
            <option>País</option>
          </select>
          <input
            type="text"
            placeholder="Estado"
            className="col-span-1 border rounded px-3 py-2"
          />
          <input
            type="text"
            placeholder="Ciudad"
            className="col-span-1 border rounded px-3 py-2"
          />
          <input
            type="text"
            placeholder="Código Postal"
            className="col-span-1 border rounded px-3 py-2"
          />

          <div className="col-span-4 text-center pt-6">
            <button
              type="submit"
              className="bg-[#4FA2D4] text-white font-semibold px-6 py-2 rounded hover:bg-[#3b90c3] transition"
            >
              Continuar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
