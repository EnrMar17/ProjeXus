"use client";
import { useRouter } from "next/navigation";
import { useUser } from "@/context/UserContext";
import { useState } from "react";

export default function RegistroParticipante() {
  const router = useRouter();
  const {
    nombres,
    apellidoPaterno,
    apellidoMaterno,
    correo,
    setInstitucionId,
    setSexo,
    setFechaNacimiento,
    setTelefono,
    setDireccion,
    setPais,
    setEstado,
    setCiudad,
    setCodigoPostal,
    setImagenUrl,
  } = useUser();

  const [profileImage, setProfileImage] = useState("");
  const [institucionSeleccionada, setInstitucionSeleccionada] = useState("");

  const handleContinuar = (e: React.FormEvent) => {
    e.preventDefault();
    setImagenUrl(profileImage);

    // Simulamos ID de institución según selección
    const instituciones = {
      "Instituto Tecnológico de Morelia": 1,
      "Universidad Michoacana de San Nicolás de Hidalgo": 2,
      "Universidad Vasco de Quiroga": 3,
      "Universidad Latina de América": 4,
      "Instituto Tecnológico de Estudios Superiores de Zamora": 5,
    };

    const id = instituciones[institucionSeleccionada as keyof typeof instituciones];
    if (id) {
      setInstitucionId(id);
    }

    router.push("/registro/participante/contra");
  };

  const nombreCompleto = `${apellidoPaterno} ${apellidoMaterno} ${nombres}`.trim();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-white font-sans">
      <div className="text-center mb-6">
        <img src="/logo.png" alt="Logo" className="w-20 mx-auto mb-2" />
        <h1 className="text-xl font-bold text-gray-800">ProjeXus</h1>
        <p className="text-sm font-medium text-gray-600">
          Completa tu registro como Usuario
        </p>
      </div>

      <div className="bg-white shadow-md border border-gray-200 rounded-xl px-8 py-10 max-w-6xl w-full">
        <form
          onSubmit={handleContinuar}
          className="grid grid-cols-1 md:grid-cols-4 gap-4"
        >
          {/* Nombre completo */}
          <input
            type="text"
            placeholder="Nombre completo"
            value={nombreCompleto}
            disabled
            className="col-span-2 border rounded px-3 py-2 bg-gray-100"
          />

          {/* Correo institucional */}
          <input
            type="email"
            placeholder="Correo institucional"
            value={correo}
            disabled
            className="col-span-2 border rounded px-3 py-2 bg-gray-100"
          />

          {/* Institución */}
          <select
            className="col-span-2 border rounded px-3 py-2"
            required
            value={institucionSeleccionada}
            onChange={(e) => setInstitucionSeleccionada(e.target.value)}
          >
            <option value="">Selecciona tu institución</option>
            <option value="Instituto Tecnológico de Morelia">Instituto Tecnológico de Morelia</option>
            <option value="Universidad Michoacana de San Nicolás de Hidalgo">Universidad Michoacana de San Nicolás de Hidalgo</option>
            <option value="Universidad Vasco de Quiroga">Universidad Vasco de Quiroga</option>
            <option value="Universidad Latina de América">Universidad Latina de América</option>
            <option value="Instituto Tecnológico de Estudios Superiores de Zamora">Instituto Tecnológico de Estudios Superiores de Zamora</option>
          </select>

          {/* Género */}
          <select
            className="col-span-2 border rounded px-3 py-2"
            required
            onChange={(e) => setSexo(e.target.value)}
          >
            <option value="">Género</option>
            <option value="Masculino">Masculino</option>
            <option value="Femenino">Femenino</option>
            <option value="Otro">Otro</option>
          </select>

          {/* Fecha de nacimiento */}
          <input
            type="date"
            className="col-span-2 border rounded px-3 py-2"
            required
            onChange={(e) => setFechaNacimiento(e.target.value)}
          />

          {/* Teléfono */}
          <input
            type="tel"
            placeholder="Número telefónico"
            className="col-span-2 border rounded px-3 py-2"
            required
            onChange={(e) => setTelefono(e.target.value)}
          />

          {/* Dirección */}
          <input
            type="text"
            placeholder="Dirección"
            className="col-span-4 border rounded px-3 py-2"
            required
            onChange={(e) => setDireccion(e.target.value)}
          />

          {/* País, Estado, Ciudad, CP */}
          <select
            className="col-span-1 border rounded px-3 py-2"
            required
            onChange={(e) => setPais(e.target.value)}
          >
            <option value="">País</option>
            <option value="México">México</option>
          </select>
          <input
            type="text"
            placeholder="Estado"
            className="col-span-1 border rounded px-3 py-2"
            required
            onChange={(e) => setEstado(e.target.value)}
          />
          <input
            type="text"
            placeholder="Ciudad"
            className="col-span-1 border rounded px-3 py-2"
            required
            onChange={(e) => setCiudad(e.target.value)}
          />
          <input
            type="text"
            placeholder="Código Postal"
            className="col-span-1 border rounded px-3 py-2"
            required
            onChange={(e) => setCodigoPostal(e.target.value)}
          />

          {/* Imagen */}
          <div className="col-span-4 text-center pt-6">
            <div className="flex justify-center items-center flex-col">
              <h2 className="text-sm font-medium text-gray-700 mb-2">Foto de Perfil</h2>
              <div className="relative w-24 h-24">
                <img
                  src={profileImage || "/placeholder.png"}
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
          </div>

          {/* Botón */}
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
