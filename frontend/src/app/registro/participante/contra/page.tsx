"use client"; // Esto marca el archivo como un componente de cliente

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function RegistroContraseña() {
  const router = useRouter();

  // Estado para la contraseña
  const [contrasena, setContrasena] = useState("");
  const [confirmarContrasena, setConfirmarContrasena] = useState("");
  const [usuarioId, setUsuarioId] = useState<string | null>(null);

  // Obtener el id del usuario desde el localStorage
  useEffect(() => {
    const id = localStorage.getItem("usuarioId");
    if (id) {
      setUsuarioId(id);
    }
  }, []);

  // Verificar si el usuarioId no existe
  if (!usuarioId) {
    alert("No se ha encontrado el ID de usuario.");
    router.push("/login"); // Redirigir al login o a la página de error
    return null;
  }

  const handleContinuar = async (e: React.FormEvent) => {
    e.preventDefault();

    // Verificar si las contraseñas coinciden
    if (contrasena !== confirmarContrasena) {
      alert("Las contraseñas no coinciden");
      return;
    }

    const usuarioData = {
      contrasena, // La nueva contraseña
    };

    console.log("Datos que se enviarán:", usuarioData);

    try {
      const response = await fetch(
        `http://localhost:8080/api/usuarios/${usuarioId}`,
        {
          method: "PUT", // Usamos PUT para actualizar
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(usuarioData), // Convertir los datos del formulario en JSON
        }
      );

      if (response.ok) {
        const data = await response.json();
        console.log("Respuesta del servidor:", data);
        alert("Contraseña actualizada correctamente");
        router.push("/registro/confirmacion"); // Redirigir a la página de confirmación
      } else {
        // Si la respuesta no es exitosa, se puede capturar el cuerpo del error
        const errorData = await response.json();
        console.error("Error al actualizar la contraseña:", errorData);
        alert(
          `Error: ${errorData.message || "No se pudo actualizar la contraseña"}`
        );
      }
    } catch (error) {
      console.error("Error al actualizar la contraseña", error);
      alert(
        "Hubo un error al actualizar la contraseña. Por favor, intenta nuevamente."
      );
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
            type="password"
            placeholder="Nueva Contraseña"
            className="col-span-1 md:col-span-1 border rounded px-3 py-2"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
          />
          <input
            type="password"
            placeholder="Confirmar Contraseña"
            className="col-span-1 md:col-span-1 border rounded px-3 py-2"
            value={confirmarContrasena}
            onChange={(e) => setConfirmarContrasena(e.target.value)}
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
