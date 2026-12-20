"use client";
import { API_URL } from "@/lib/api";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useUser } from "@/context/UserContext";
import { signOut } from "next-auth/react";
import { useEffect } from "react";
import ModalInfo from "@/components/ui/ModalInfo";

export default function RegistroPage() {
  const router = useRouter();
  const { setNombres, setApellidoPaterno, setApellidoMaterno, setCorreo } =
    useUser();

  const [nombresInput, setNombresInput] = useState("");
  const [apellidoPaternoInput, setApellidoPaternoInput] = useState("");
  const [apellidoMaternoInput, setApellidoMaternoInput] = useState("");
  const [correoInput, setCorreoInput] = useState("");
  // Estados
  const [mostrarModal, setMostrarModal] = useState(false);
  const [tituloModal, setTituloModal] = useState("");
  const [descripcionModal, setDescripcionModal] = useState("");

  // al iniciar registro manual, cerrar sesión de Google
  useEffect(() => {
    signOut({ redirect: false });
    setNombres("");
    setApellidoPaterno("");
    setApellidoMaterno("");
    setCorreo("");
  }, []);

  const handleRegistro = async (rol: "participante" | "juez") => {
    if (!correoInput) {
      setTituloModal("Correo obligatorio");
      setDescripcionModal("Por favor ingresa tu correo institucional.");
      setMostrarModal(true);
      return;
    }

    try {
      const res = await fetch(
        `${API_URL}/api/usuarios/existe?correo=${correoInput}`
      );
      const yaExiste = await res.json();

      if (yaExiste) {
        setTituloModal("Este correo ya está registrado");
        setDescripcionModal("Por favor inicia sesión o utiliza otro correo.");
        setMostrarModal(true);
        return;
      }

      // 🧹 Limpiar posibles datos viejos
      sessionStorage.removeItem("registroUsuario");
      sessionStorage.removeItem("registroManual");

      setNombres("");
      setApellidoPaterno("");
      setApellidoMaterno("");
      setCorreo("");

      setNombres(nombresInput);
      setApellidoPaterno(apellidoPaternoInput);
      setApellidoMaterno(apellidoMaternoInput);
      setCorreo(correoInput);
      // Guardar datos mínimos en sessionStorage para evitar redirección por URL directa
      sessionStorage.setItem(
        "registroUsuario",
        JSON.stringify({
          nombres: nombresInput,
          apellidoPaterno: apellidoPaternoInput,
          apellidoMaterno: apellidoMaternoInput,
          correo: correoInput,
        })
      );

      router.push(`/registro/${rol}`);
    } catch (error) {
      console.error("Error al verificar el correo", error);
      setTituloModal("Error al verificar el correo");
      setDescripcionModal("No se pudo verificar el correo. Intenta más tarde.");
      setMostrarModal(true);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white px-4">
      <div className="text-center mb-6">
        <img src="/logo.png" alt="Logo" className="w-32 mx-auto mb-2" />
        <h1 className="text-2xl font-bold text-gray-800">Bienvenido</h1>
        <p className="text-gray-600 font-medium">Crea tu cuenta</p>
      </div>

      <div className="bg-white rounded-md shadow-md border border-gray-200 p-8 w-full max-w-md">
        <p className="text-center text-sm text-gray-600 mb-6">
          Es un placer darte la bienvenida
        </p>

        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <input
            type="text"
            placeholder="Apellido Paterno"
            value={apellidoPaternoInput}
            onChange={(e) => setApellidoPaternoInput(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]"
            required
          />
          <input
            type="text"
            placeholder="Apellido Materno"
            value={apellidoMaternoInput}
            onChange={(e) => setApellidoMaternoInput(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]"
            required
          />
          <input
            type="text"
            placeholder="Nombres"
            value={nombresInput}
            onChange={(e) => setNombresInput(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]"
            required
          />
          <input
            type="email"
            placeholder="Correo Institucional"
            value={correoInput}
            onChange={(e) => setCorreoInput(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]"
            required
          />

          <div className="text-center text-gray-700 font-medium pt-2">Soy</div>

          <div className="flex flex-col gap-3 mt-2">
            <button
              type="button"
              onClick={() => handleRegistro("participante")}
              className="bg-[#4FA2D4] hover:bg-[#3b90c3] text-white font-semibold py-2 rounded transition cursor-pointer"
            >
              Participante
            </button>
            <button
              type="button"
              onClick={() => handleRegistro("juez")}
              className="bg-[#4FA2D4] hover:bg-[#3b90c3] text-white font-semibold py-2 rounded transition cursor-pointer"
            >
              Juez
            </button>
          </div>
        </form>

        <p className="text-sm text-center mt-6 text-gray-600">
          ¿Ya tienes una cuenta?{" "}
          <Link href="/login" className="text-[#4FA2D4] hover:underline">
            Inicia Sesión
          </Link>
        </p>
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
