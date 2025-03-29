"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/context/UserContext";

export default function RegistroContraseña() {
  const router = useRouter();
  const {
    nombres,
    apellidoPaterno,
    apellidoMaterno,
    correo,
    sexo,
    fechaNacimiento,
    telefono,
    direccion,
    pais,
    estado,
    ciudad,
    codigoPostal,
    institucionId,
    imagenUrl,
    setContrasena,
  } = useUser();

  const [contrasena, setContrasenaLocal] = useState("");
  const [confirmarContrasena, setConfirmarContrasena] = useState("");

  const handleContinuar = async (e: React.FormEvent) => {
    e.preventDefault();

    if (contrasena !== confirmarContrasena) {
      alert("Las contraseñas no coinciden");
      return;
    }

    // Guardar contraseña en el contexto
    setContrasena(contrasena);

    const usuarioData = {
      nombres,
      apellidoPaterno,
      apellidoMaterno,
      correo,
      contrasena,
      rol: "participante",
      sexo,
      fechaNacimiento,
      telefono,
      direccion,
      pais,
      estado,
      ciudad,
      codigoPostal,
      institucionId,
      imagenUrl: null, // 👈 cambio temporal para probar
    };
    

    try {
      const response = await fetch("http://localhost:8080/api/usuarios", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(usuarioData),
      });

      if (response.ok) {
        const data = await response.json();
        console.log("Usuario registrado:", data);
        alert("Usuario registrado correctamente.");
        router.push("/registro/confirmacion");
      } else {
        const errorData = await response.json();
        console.error("Error:", errorData);
        alert(
          `Error: ${errorData.message || "No se pudo registrar el usuario"}`
        );
      }
    } catch (error) {
      console.error("Error al registrar el usuario", error);
      alert("Error en el registro. Intenta más tarde.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-white font-sans">
      <div className="text-center mb-6">
        <img src="/logo.png" alt="Logo" className="w-20 mx-auto mb-2" />
        <h1 className="text-xl font-bold text-gray-800">ProjeXus</h1>
        <p className="text-sm font-medium text-gray-600">
          Establece tu contraseña para completar tu registro
        </p>
      </div>

      <div className="bg-white shadow-md border border-gray-200 rounded-xl px-8 py-10 max-w-4xl w-full">
        <form
          onSubmit={handleContinuar}
          className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center"
        >
          <input
            type="password"
            placeholder="Nueva Contraseña"
            className="border rounded px-3 py-2"
            value={contrasena}
            onChange={(e) => setContrasenaLocal(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Confirmar Contraseña"
            className="border rounded px-3 py-2"
            value={confirmarContrasena}
            onChange={(e) => setConfirmarContrasena(e.target.value)}
            required
          />

          <div className="col-span-2 text-center pt-6">
            <button
              type="submit"
              className="bg-[#4FA2D4] text-white font-semibold px-6 py-2 rounded hover:bg-[#3b90c3] transition"
            >
              Finalizar Registro
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
