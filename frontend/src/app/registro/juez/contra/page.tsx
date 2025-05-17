"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/context/UserContext";
import ReCAPTCHA from "react-google-recaptcha";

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
  const recaptchaRef = useRef<ReCAPTCHA>(null);

  const handleContinuar = async (e: React.FormEvent) => {
    e.preventDefault();

    if (contrasena !== confirmarContrasena) {
      alert("Las contraseñas no coinciden");
      return;
    }

    // Ejecutar reCAPTCHA invisible
    const token = await recaptchaRef.current?.executeAsync();
    recaptchaRef.current?.reset();

    if (!token) {
      alert("Error al verificar el reCAPTCHA. Intenta de nuevo.");
      return;
    }

    setContrasena(contrasena);

    const usuarioData = {
      nombres,
      apellidoPaterno,
      apellidoMaterno,
      correo,
      contrasena,
      rol: "investigador",
      sexo,
      fechaNacimiento,
      telefono,
      direccion,
      pais,
      estado,
      ciudad,
      codigoPostal,
      institucionId,
      imagenUrl: imagenUrl || null,
    };

    try {
      const response = await fetch(
        `http://localhost:8080/api/usuarios?recaptchaToken=${token}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(usuarioData),
        }
      );

      if (response.ok) {
        const data = await response.json();
        console.log("Usuario registrado:", data);
        alert("Usuario registrado correctamente.");
        router.push("/registro/juez/verificacion");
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
        <img src="/logo.png" alt="Logo" className="w-32 mx-auto mb-2" />
        <h1 className="text-xl font-bold text-gray-800">ProjeXus</h1>
        <p className="text-sm font-medium text-gray-600">
          Establece tu contraseña para completar tu registro
        </p>
      </div>

      <div className="bg-white shadow-md border border-gray-200 rounded-xl px-8 py-10 max-w-md w-full">
        <form onSubmit={handleContinuar} className="grid grid-cols-1 gap-4">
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

          {/* reCAPTCHA invisible */}
          <ReCAPTCHA
            sitekey="6LdhZQMrAAAAAIP8EEzlZEX2RY9cBpv_QrWV3ibm" // Usa tu clave pública de reCAPTCHA v2
            size="invisible"
            ref={recaptchaRef}
          />

          <div className="text-center pt-6">
            <button
              type="submit"
              className="bg-[#4FA2D4] text-white font-semibold px-6 py-2 rounded hover:bg-[#3b90c3] transition"
            >
              Finalizar Registro
            </button>
          </div>
        </form>
      </div>

      {/* Indicador de progreso */}
      <div className="mt-10 w-full max-w-4xl px-6">
        <div className="flex items-center justify-between relative">
          <div className="absolute top-2 left-0 right-0 h-0.5 bg-gray-300 z-0" />
          <div className="relative z-10 flex flex-col items-center w-1/2">
            <div className="w-6 h-6 bg-[#4FA2D4] rounded-full flex items-center justify-center text-white text-sm">
              ✓
            </div>
            <p className="text-sm font-medium mt-2">Datos Principales</p>
            <p className="text-xs text-gray-500">
              Nombre y correo electrónico
            </p>
          </div>
          <div className="relative z-10 flex flex-col items-center w-1/2">
            <div className="w-6 h-6 bg-white border-[6px] border-[#4FA2D4] rounded-full" />
            <p className="text-sm font-medium mt-2">Escoge una contraseña</p>
            <p className="text-xs text-gray-500">Escoge una contraseña segura</p>
          </div>
        </div>
      </div>
    </div>
  );
}
