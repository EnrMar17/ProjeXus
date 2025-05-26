"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/context/UserContext";
import { useSession } from "next-auth/react";
import { supabase } from "@/lib/supabase";

export default function RegistroJuez() {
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

  const [profileImage, setProfileImage] = useState("/avatar.png");
  const [instituciones, setInstituciones] = useState<
    { id: number; nombre: string }[]
  >([]);
  const [institucionSeleccionada, setInstitucionSeleccionada] = useState("");

  // Obtener instituciones desde el backend
  useEffect(() => {
    const fetchInstituciones = async () => {
      try {
        const res = await fetch("http://localhost:8080/api/instituciones");
        const data = await res.json();
        setInstituciones(data);
      } catch (error) {
        console.error("Error al obtener instituciones:", error);
      }
    };
    fetchInstituciones();
  }, []);

  const handleUpload = async (file: File) => {
    // ⚠️ Limpia el nombre: sin espacios, sin ~, sin símbolos raros
    const cleanName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
    const fileName = `perfil-${Date.now()}-${cleanName}`;

    const { data, error } = await supabase.storage
      .from("fotos-perfil")
      .upload(fileName, file);

    if (error) {
      console.error("❌ Error al subir imagen:", error.message);
      return null;
    }

    const { data: urlData } = supabase.storage
      .from("fotos-perfil")
      .getPublicUrl(fileName);

    return urlData?.publicUrl || null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setImagenUrl(profileImage);

    const id = parseInt(institucionSeleccionada);
    if (id) {
      setInstitucionId(id);
    }

    router.push("/registro/juez/verificacion"); // Cambiar si el juez tiene otra ruta
  };

  const nombreCompleto =
    `${nombres} ${apellidoPaterno} ${apellidoMaterno}`.trim();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-white font-sans">
      <div className="text-center mb-6">
        <img src="/logo.png" alt="Logo" className="w-28 mx-auto mb-2" />
        <h1 className="text-xl font-bold text-gray-800">ProjeXus</h1>
        <p className="text-sm font-medium text-gray-600">
          Completa tu registro como Juez
        </p>
      </div>

      <div className="bg-white shadow-md border border-gray-200 rounded-xl px-8 py-10 max-w-6xl w-full">
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-4 gap-4"
        >
          <input
            type="text"
            placeholder="Nombre completo"
            value={nombreCompleto}
            disabled
            className="col-span-2 border rounded px-3 py-2 bg-gray-100"
          />

          <input
            type="email"
            placeholder="Correo institucional"
            value={correo}
            disabled
            className="col-span-2 border rounded px-3 py-2 bg-gray-100"
          />

          <select
            className="col-span-2 border rounded px-3 py-2"
            required
            value={institucionSeleccionada}
            onChange={(e) => setInstitucionSeleccionada(e.target.value)}
          >
            <option value="">Selecciona tu institución</option>
            {instituciones.map((inst) => (
              <option key={inst.id} value={inst.id}>
                {inst.nombre}
              </option>
            ))}
          </select>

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

          <input
            type="date"
            required
            className="col-span-2 border rounded px-3 py-2"
            onChange={(e) => setFechaNacimiento(e.target.value)}
          />

          <input
            type="tel"
            placeholder="Número telefónico"
            required
            className="col-span-2 border rounded px-3 py-2"
            onChange={(e) => setTelefono(e.target.value)}
          />

          <select
            className="col-span-1 border rounded px-3 py-2"
            required
            onChange={(e) => setPais(e.target.value)}
          >
            <option value="">País</option>
            <option value="México">México</option>
          </select>

          <select
            className="col-span-1 border rounded px-3 py-2"
            required
            onChange={(e) => setEstado(e.target.value)}
          >
            <option value="">Estado</option>
            <option value="Aguascalientes">Aguascalientes</option>
            <option value="Baja California">Baja California</option>
            <option value="Baja California Sur">Baja California Sur</option>
            <option value="Campeche">Campeche</option>
            <option value="Chiapas">Chiapas</option>
            <option value="Chihuahua">Chihuahua</option>
            <option value="Ciudad de México">Ciudad de México</option>
            <option value="Coahuila">Coahuila</option>
            <option value="Colima">Colima</option>
            <option value="Durango">Durango</option>
            <option value="Estado de México">Estado de México</option>
            <option value="Guanajuato">Guanajuato</option>
            <option value="Guerrero">Guerrero</option>
            <option value="Hidalgo">Hidalgo</option>
            <option value="Jalisco">Jalisco</option>
            <option value="Michoacán">Michoacán</option>
            <option value="Morelos">Morelos</option>
            <option value="Nayarit">Nayarit</option>
            <option value="Nuevo León">Nuevo León</option>
            <option value="Oaxaca">Oaxaca</option>
            <option value="Puebla">Puebla</option>
            <option value="Querétaro">Querétaro</option>
            <option value="Quintana Roo">Quintana Roo</option>
            <option value="San Luis Potosí">San Luis Potosí</option>
            <option value="Sinaloa">Sinaloa</option>
            <option value="Sonora">Sonora</option>
            <option value="Tabasco">Tabasco</option>
            <option value="Tamaulipas">Tamaulipas</option>
            <option value="Tlaxcala">Tlaxcala</option>
            <option value="Veracruz">Veracruz</option>
            <option value="Yucatán">Yucatán</option>
            <option value="Zacatecas">Zacatecas</option>
          </select>

          <input
            type="text"
            placeholder="Ciudad"
            required
            className="col-span-1 border rounded px-3 py-2"
            onChange={(e) => setCiudad(e.target.value)}
          />

          <input
            type="text"
            placeholder="Código Postal"
            required
            className="col-span-1 border rounded px-3 py-2"
            onChange={(e) => setCodigoPostal(e.target.value)}
          />

          <input
            type="text"
            placeholder="Dirección"
            required
            className="col-span-4 border rounded px-3 py-2"
            onChange={(e) => setDireccion(e.target.value)}
          />

          {/* Imagen */}
          <div className="col-span-4 text-center pt-6">
            <div className="flex justify-center items-center flex-col">
              <h2 className="text-sm font-medium text-gray-700 mb-2">
                Foto de Perfil
              </h2>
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
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;

                    const url = await handleUpload(file);
                    if (url) {
                      setImagenUrl(url); // se guarda para enviar al backend
                      setProfileImage(url); // se muestra en pantalla
                      sessionStorage.setItem(
                        "registroUsuario",
                        JSON.stringify({ imagen: url })
                      );
                    }
                  }}
                />
              </div>
            </div>
          </div>
          <div className="col-span-4 text-center pt-6">
            <button
              type="submit"
              className="bg-[#4FA2D4] text-white font-semibold px-6 py-2 rounded hover:bg-[#3b90c3] transition cursor-pointer"
            >
              Continuar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
