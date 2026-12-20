"use client";

import { API_URL } from "@/lib/api";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/context/UserContext";
import ReCAPTCHA from "react-google-recaptcha";
import ModalInfo from "@/components/ui/ModalInfo";
import { useProteccionDeRutaRegistro } from "@/hooks/useProteccionDeRutaRegistro";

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

  useProteccionDeRutaRegistro({
    datos: {
      nombres,
      apellidoPaterno,
      apellidoMaterno,
      correo,
      //imagen: profileImage,
    },
    onBloqueo: () => setMostrarModal(true),
  });

  const [contrasena, setContrasenaLocal] = useState("");
  const [confirmarContrasena, setConfirmarContrasena] = useState("");
  const recaptchaRef = useRef<ReCAPTCHA>(null); // reCAPTCHA ref
  // Estados
  const [mostrarModal, setMostrarModal] = useState(false);
  const [tituloModal, setTituloModal] = useState("");
  const [descripcionModal, setDescripcionModal] = useState("");
  const [cargando, setCargando] = useState(false);

  const handleContinuar = async (e: React.FormEvent) => {
  e.preventDefault();
  setCargando(true);

  if (contrasena !== confirmarContrasena) {
    setTituloModal("Las contraseñas no coinciden");
    setDescripcionModal("Asegúrate de que ambas contraseñas sean iguales.");
    setMostrarModal(true);
    setCargando(false);
    return;
  }

  const token = await recaptchaRef.current?.executeAsync();
  recaptchaRef.current?.reset();

  if (!token) {
    setTituloModal("Error al verificar reCAPTCHA");
    setDescripcionModal("Intenta de nuevo por favor.");
    setMostrarModal(true);
    setCargando(false);
    return;
  }

  setContrasena(contrasena);

  const registroSession = JSON.parse(
    sessionStorage.getItem("registroUsuario") || "{}"
  );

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
    imagenUrl: registroSession.imagen || null,
  };

  try {
    console.log("🚀 Datos que se envían al backend:");
    console.log(JSON.stringify(usuarioData, null, 2));

    const response = await fetch(
      `${API_URL}/api/usuarios?recaptchaToken=${token}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(usuarioData),
      }
    );

    if (response.ok) {
      const data = await response.json();
      console.log("Usuario registrado:", data);
      router.push("/registro/confirmacion");
    } else {
      const errorData = await response.json();
      console.error("Error:", errorData);
      setTituloModal("Error en el registro");
      setDescripcionModal(
        errorData.message || "No se pudo registrar el usuario"
      );
      setMostrarModal(true);
    }
  } catch (error) {
    console.error("Error al registrar el usuario", error);
    setTituloModal("Error de conexión");
    setDescripcionModal("Intenta más tarde, por favor.");
    setMostrarModal(true);
  } finally {
    setCargando(false);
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
        <form onSubmit={handleContinuar} className="space-y-4">
          <input
            type="password"
            placeholder="Nueva Contraseña"
            className="w-full border rounded px-3 py-2"
            value={contrasena}
            onChange={(e) => setContrasenaLocal(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Confirmar Contraseña"
            className="w-full border rounded px-3 py-2"
            value={confirmarContrasena}
            onChange={(e) => setConfirmarContrasena(e.target.value)}
            required
          />

          {/* reCAPTCHA invisible */}
          <ReCAPTCHA
            sitekey="6LdhZQMrAAAAAIP8EEzlZEX2RY9cBpv_QrWV3ibm"
            size="invisible"
            ref={recaptchaRef}
          />

          <div className="text-center pt-4">
            <button
              type="submit"
              disabled={cargando}
              className={`px-6 py-2 rounded font-semibold transition cursor-pointer ${
                cargando
                  ? "bg-gray-400 text-white cursor-not-allowed"
                  : "bg-[#4FA2D4] text-white hover:bg-[#3b90c3]"
              }`}
            >
              {cargando ? "Registrando..." : "Finalizar Registro"}
            </button>
          </div>
        </form>
      </div>

      {/* Barra de progreso */}
      <div className="mt-10 w-full max-w-4xl px-6">
        <div className="flex items-center justify-between relative">
          <div className="absolute top-[14px] left-0 right-0 h-0.5 bg-gray-200 z-0" />
          <div className="z-10 flex flex-col items-center w-1/3">
            <div className="bg-[#4FA2D4] text-white rounded-full w-7 h-7 flex items-center justify-center text-sm font-bold shadow-md">
              ✓
            </div>
            <p className="text-sm font-semibold mt-2">Datos Principales</p>
            <p className="text-xs text-gray-600">Nombre y correo electrónico</p>
          </div>
          <div className="z-10 flex flex-col items-center w-1/3">
            <div className="relative w-7 h-7 flex items-center justify-center">
              <div className="absolute w-7 h-7 bg-[#4FA2D4] rounded-full" />
              <div className="w-3.5 h-3.5 bg-[white] rounded-full z-10" />
            </div>
            <p className="text-sm font-semibold mt-2">Escoge una contraseña</p>
            <p className="text-xs text-gray-600">
              Escoge una contraseña segura
            </p>
          </div>
          <div className="z-10 flex flex-col items-center w-1/3">
            <div className="w-7 h-7 bg-gray-300 rounded-full shadow-sm" />
            <p className="text-sm font-semibold mt-2">Únete o crea tu equipo</p>
            <p className="text-xs text-gray-600">Comienza a colaborar</p>
          </div>
        </div>
      </div>
      <ModalInfo
        mostrar={mostrarModal}
        titulo={tituloModal}
        descripcion={descripcionModal}
        onClose={() => setMostrarModal(false)}
      />
    </div>
  );
}
