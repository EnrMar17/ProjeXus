"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegistroParticipante() {
  const router = useRouter();

  // Estados para los datos del formulario
  const [nombre, setNombre] = useState("");
  const [institucion, setInstitucion] = useState("");
  const [correo, setCorreo] = useState("");
  const [sexo, setSexo] = useState("");
  const [fechaNacimiento, setFechaNacimiento] = useState("");
  const [telefono, setTelefono] = useState("");
  const [direccion, setDireccion] = useState("");
  const [pais, setPais] = useState("");
  const [estado, setEstado] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [codigoPostal, setCodigoPostal] = useState("");
  const [profileImage, setProfileImage] = useState("");
  

  // Definir un valor temporal para la contraseña
  const [contrasena, setContrasena] = useState("temporaryPassword");

  const handleContinuar = async (e: React.FormEvent) => {
    e.preventDefault();

    // Crear un objeto con los datos del formulario
    const usuarioData = {
      nombre,
      correo,
      institucion,
      sexo,
      fechaNacimiento,
      telefono,
      direccion,
      pais,
      estado,
      ciudad,
      codigoPostal,
      imagenUrl: profileImage, // Puedes agregar la imagen si es necesario
      contrasena, // Enviamos la contraseña temporal
      rol: "participante", // Nuevo campo
      curp: null, // Nuevo campo (puedes actualizarlo si es necesario)
      nacionalidad: "Mexicana", // Nuevo campo
      cargo: "Estudiante", // Nuevo campo
    };

    console.log("Datos que se enviarán:", JSON.stringify(usuarioData, null, 2));

    try {
      // Realizar la solicitud POST al backend
      const response = await fetch("http://localhost:8080/api/usuarios", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(usuarioData), // Convertir los datos del formulario a JSON
      });

      if (response.ok) {
        // Si la respuesta es exitosa, redirigir a la página de cambio de contraseña
        alert(
          "Usuario registrado correctamente. Ahora puedes establecer tu contraseña."
        );

        const data = await response.json();

        // Asumiendo que el backend responde con el usuarioId
        const usuarioId = data.id; // Aquí el id del usuario debería ser parte de la respuesta del servidor

        // Guardar el usuarioId en localStorage
        localStorage.setItem("usuarioId", usuarioId);

        // Redirigir a la siguiente página (Contraseña)

        router.push("/registro/participante/contra"); // Redirigir al siguiente paso
      } else {
        const errorData = await response.json();
        console.log(errorData); // Revisa qué está devolviendo el servidor
        alert(
          `Error: ${errorData.message || "No se pudo registrar el usuario"}`
        );
      }
    } catch (error) {
      console.error("Error al registrar el usuario", error);
    }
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
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
          />
          <input
            type="text"
            placeholder="Institución"
            className="col-span-1 md:col-span-1 border rounded px-3 py-2"
            value={institucion}
            onChange={(e) => setInstitucion(e.target.value)}
          />
          <input
            type="email"
            placeholder="Correo institucional"
            className="col-span-1 md:col-span-1 border rounded px-3 py-2"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
          />
          <select
            className="col-span-1 md:col-span-1 border rounded px-3 py-2"
            value={sexo}
            onChange={(e) => setSexo(e.target.value)}
          >
            <option value="">Género</option>
            <option value="Masculino">Masculino</option>
            <option value="Femenino">Femenino</option>
            <option value="Otro">Otro</option>
          </select>

          <input
            type="date"
            className="col-span-1 md:col-span-1 border rounded px-3 py-2"
            value={fechaNacimiento}
            onChange={(e) => setFechaNacimiento(e.target.value)}
          />
          <input
            type="tel"
            placeholder="Número telefónico"
            className="col-span-1 md:col-span-1 border rounded px-3 py-2"
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
          />
          <input
            type="text"
            placeholder="Dirección"
            className="col-span-2 md:col-span-1 border rounded px-3 py-2"
            value={direccion}
            onChange={(e) => setDireccion(e.target.value)}
          />

          <div className="col-span-1 text-center">
            <h2 className="text-sm font-medium text-gray-700 mb-2">
              Foto de Perfil
            </h2>
            <div className="relative w-24 h-24 mx-auto mt-2">
              <img
                src={profileImage}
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

          <select
            className="col-span-1 border rounded px-3 py-2"
            value={pais}
            onChange={(e) => setPais(e.target.value)}
          >
            <option value="">País</option>
          </select>
          <input
            type="text"
            placeholder="Estado"
            className="col-span-1 border rounded px-3 py-2"
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
          />
          <input
            type="text"
            placeholder="Ciudad"
            className="col-span-1 border rounded px-3 py-2"
            value={ciudad}
            onChange={(e) => setCiudad(e.target.value)}
          />
          <input
            type="text"
            placeholder="Código Postal"
            className="col-span-1 border rounded px-3 py-2"
            value={codigoPostal}
            onChange={(e) => setCodigoPostal(e.target.value)}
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
