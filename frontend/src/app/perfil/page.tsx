"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { UserCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, ShieldCheck } from "lucide-react";
import QRCode from "react-qr-code";
import toast from "react-hot-toast";
import ModalInfo from "@/components/ui/ModalInfo";

import {
  Mail,
  Phone,
  MapPin,
  Building2,
  Globe,
  User,
  Calendar,
  Flag,
  Fingerprint,
} from "lucide-react";

interface UsuarioInfo {
  id?: number;
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  correo: string;
  telefono: string;
  sexo: string;
  rol: string;
  direccion: string;
  pais: string;
  estado: string;
  ciudad: string;
  codigoPostal: string;
  edad: number;
  verificacionDosPasos: boolean;
  imagenUrl?: string;
}

export default function PerfilPage() {
  const router = useRouter();
  const [user, setUser] = useState<UsuarioInfo | null>(null);
  const [mostrarCambio, setMostrarCambio] = useState(false);
  const [contrasenaActual, setContrasenaActual] = useState("");
  const [nuevaContrasena, setNuevaContrasena] = useState("");
  const [confirmarContrasena, setConfirmarContrasena] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [mostrarEditarPerfil, setMostrarEditarPerfil] = useState(false);
  const [perfilEdit, setPerfilEdit] = useState<UsuarioInfo | null>(null);
  const [erroresPerfil, setErroresPerfil] = useState<any>({});
  const [actualizandoPerfil, setActualizandoPerfil] = useState(false);
  const [imagenPreview, setImagenPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const inputAvatarRef = useRef<HTMLInputElement>(null);
  const [modoOscuro, setModoOscuro] = useState(false);
  const [modalInfo, setModalInfo] = useState({
    mostrar: false,
    titulo: "",
    descripcion: "",
  });

  const toggleTheme = () => {
    setModoOscuro(!modoOscuro);

    // Alterna la clase en <html>
    if (typeof window !== "undefined") {
      document.documentElement.classList.toggle("dark", !modoOscuro);
    }
  };
  function PerfilDato({
    label,
    value,
    icon,
  }: {
    label: string;
    value: string;
    icon: React.ReactNode;
  }) {
    return (
      <div className="flex items-start gap-3">
        <div className="text-[#4FA2D4] mt-1">{icon}</div>
        <div className="flex flex-col">
          <span className="text-[13px] text-gray-500 font-semibold tracking-wide">
            {label.toUpperCase()}
          </span>
          <span className="text-base font-medium text-[#1F2937]">{value}</span>
        </div>
      </div>
    );
  }

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    try {
      const decoded: any = jwtDecode(token);
      const correo = decoded.sub || decoded.correo;

      axios
        .get(`http://localhost:8080/api/usuarios/perfil?correo=${correo}`)
        .then((res) => {
          setUser(res.data);
        })
        .catch(() => router.push("/login"));
    } catch (err) {
      router.push("/login");
    }
  }, [router]);

  const handleToggle2FA = async (checked: boolean) => {
    try {
      const correo = user?.correo;
      const activo = checked;
      await axios.put(
        `http://localhost:8080/api/usuarios/verificacion-dos-pasos/${correo}`,
        { activo }
      );
      setUser((prev) =>
        prev ? { ...prev, verificacionDosPasos: activo } : prev
      );
    } catch (err) {
      console.error("Error al cambiar verificación 2FA", err);
    }
  };

  // Cuando seleccionas un archivo, genera preview
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);

    const reader = new FileReader();
    reader.onload = (ev: any) => {
      setImagenPreview(ev.target.result);
    };
    reader.readAsDataURL(file);
  };

  // Para subir avatar a tu backend, asumiendo un endpoint de tipo multipart
  const subirAvatar = async (file: File) => {
    const formData = new FormData();
    formData.append("archivo", file);

    // Puedes cambiar el endpoint a donde lo mandes
    const res = await fetch(
      `http://localhost:8080/api/usuarios/subir-avatar/${perfilEdit?.id}`,
      {
        method: "POST",
        body: formData,
      }
    );
    if (!res.ok) throw new Error("Error al subir avatar");
    const data = await res.json();
    return data.imagenUrl; // <-- así debe responder el backend: { imagenUrl: "https://..." }
  };

  const handleGuardarPerfil = async () => {
    // Validación
    const errores: any = {};
    if (!perfilEdit?.nombres || perfilEdit.nombres.trim().length < 2)
      errores.nombres =
        "El nombre es obligatorio y debe tener al menos 2 caracteres.";
    if (
      !perfilEdit?.apellidoPaterno ||
      perfilEdit.apellidoPaterno.trim().length < 2
    )
      errores.apellidoPaterno = "El apellido paterno es obligatorio.";
    if (
      !perfilEdit?.apellidoMaterno ||
      perfilEdit.apellidoMaterno.trim().length < 2
    )
      errores.apellidoMaterno = "El apellido materno es obligatorio.";
    if (!perfilEdit?.telefono || perfilEdit.telefono.length < 7)
      errores.telefono =
        "El teléfono es obligatorio y debe tener al menos 7 dígitos.";
    if (!perfilEdit?.pais) errores.pais = "El país es obligatorio.";
    if (!perfilEdit?.estado) errores.estado = "El estado es obligatorio.";
    if (!perfilEdit?.ciudad) errores.ciudad = "La ciudad es obligatoria.";
    if (!perfilEdit?.direccion)
      errores.direccion = "La dirección es obligatoria.";

    setErroresPerfil(errores);
    if (Object.keys(errores).length > 0) return;

    setActualizandoPerfil(true);
    try {
      const payload = { ...perfilEdit };

      const res = await fetch(
        `http://localhost:8080/api/usuarios/actualizar-perfil/${perfilEdit?.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      if (res.ok) {
        toast.success("Perfil actualizado correctamente");
        setMostrarEditarPerfil(false);
        setUser(payload); // Actualiza vista principal
        setImagenPreview(null);
        setAvatarFile(null);
      } else {
        const msg = await res.text();
        setModalInfo({
          mostrar: true,
          titulo: "Error al actualizar perfil",
          descripcion: msg,
        });
      }
    } catch (err) {
      setModalInfo({
        mostrar: true,
        titulo: "Error al actualizar perfil",
        descripcion:
          "Ocurrió un problema al intentar guardar los cambios. Intenta nuevamente más tarde.",
      });
    }
    setActualizandoPerfil(false);
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600">
        Cargando perfil...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f2f9ff] via-white to-[#eaf3fb] font-sans pb-12">
      {/* Barra institucional */}
      <div className="w-full bg-[#175A8B] text-white py-3 px-6 shadow flex justify-between items-center">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="Logo ProjeXus" className="h-8" />
          <h1 className="text-xl font-bold">ProjeXus · Perfil de usuario</h1>
        </div>
      </div>

      {/* Botón regresar */}
      <div className="max-w-6xl mx-auto mt-4 px-4">
        <button
          onClick={() => {
            const rol = user?.rol.toLowerCase();
            router.push(`/dashboards/${rol}`);
          }}
          className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition text-sm"
        >
          ← Regresar
        </button>
      </div>

      {/* Contenido principal */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-6xl mx-auto mt-6 px-4"
      >
        <div className="bg-white rounded-3xl shadow-xl p-10 flex flex-col md:flex-row gap-10">
          {/* Columna izquierda - Imagen + botón */}
          <div className="flex flex-col items-center w-full md:w-1/3">
            <div className="w-44 h-44 rounded-full bg-white border-4 border-[#4FA2D4] overflow-hidden animate-halo">
              {user.imagenUrl ? (
                <img
                  src={user.imagenUrl}
                  alt="Avatar"
                  className="object-cover object-center w-full h-full"
                />
              ) : (
                <UserCircle size={90} className="text-gray-400 w-full h-full" />
              )}
            </div>

            <button
              onClick={() => {
                setPerfilEdit({ ...user });
                setImagenPreview(user.imagenUrl || null);
                setAvatarFile(null);
                setErroresPerfil({});
                setMostrarEditarPerfil(true);
              }}
              className="mt-6 bg-[#4FA2D4] hover:bg-[#3a88b4] text-white px-6 py-2.5 rounded-full font-semibold text-sm flex items-center gap-2 transition-all duration-300 hover:scale-105 shadow"
            >
              <UserCircle className="w-5 h-5" /> Editar perfil
            </button>
          </div>

          {/* Columna derecha - Datos + botones */}
          <div className="flex-1 flex flex-col justify-between">
            <div>
              <h2 className="text-2xl font-bold text-[#1F2937]">
                {user.nombres} {user.apellidoPaterno} {user.apellidoMaterno}
              </h2>
              <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                <Mail size={16} className="text-[#4FA2D4]" />
                {user.correo}
              </div>
              <p className="text-sm text-gray-500 italic mt-2">
                “Sigue construyendo el futuro. Nos encanta tenerte aquí.”
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm mt-6">
                <PerfilDato
                  label="Tipo de Usuario"
                  value={user.rol}
                  icon={<User size={18} />}
                />
                <PerfilDato
                  label="Edad"
                  value={user.edad.toString()}
                  icon={<Calendar size={18} />}
                />
                <PerfilDato
                  label="Sexo"
                  value={user.sexo}
                  icon={<Fingerprint size={18} />}
                />
                <PerfilDato
                  label="Teléfono"
                  value={user.telefono}
                  icon={<Phone size={18} />}
                />
                <PerfilDato
                  label="Dirección"
                  value={user.direccion}
                  icon={<MapPin size={18} />}
                />
                <PerfilDato
                  label="Ciudad"
                  value={user.ciudad}
                  icon={<Building2 size={18} />}
                />
                <PerfilDato
                  label="Estado"
                  value={user.estado}
                  icon={<Flag size={18} />}
                />
                <PerfilDato
                  label="País"
                  value={user.pais}
                  icon={<Globe size={18} />}
                />
                <PerfilDato
                  label="Código Postal"
                  value={user.codigoPostal}
                  icon={<MapPin size={18} />}
                />
              </div>
            </div>

            {/* Botones 2FA y cambio contraseña */}
            <div className="mt-6 flex flex-col sm:flex-row gap-4 sm:items-center">
              <label className="flex items-center gap-2 text-sm text-gray-700 bg-gray-100 px-4 py-2 rounded-lg shadow-inner transition-all">
                <ShieldCheck className="w-4 h-4 text-[#4FA2D4]" />
                Verificación en 2 Pasos 2FA:
                <input
                  type="checkbox"
                  checked={user.verificacionDosPasos}
                  onChange={(e) => handleToggle2FA(e.target.checked)}
                  className="w-4 h-4 accent-[#4FA2D4] rounded border-gray-300"
                />
                <span className="text-sm font-medium text-gray-600">
                  {user.verificacionDosPasos ? "Activado" : "Desactivado"}
                </span>
              </label>

              <button
                onClick={() => setMostrarCambio(!mostrarCambio)}
                className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow flex items-center gap-2 transition-all duration-300 hover:scale-105"
              >
                <Lock className="w-4 h-4" />
                Cambiar contraseña
              </button>
            </div>

            {/* Opcional: QR para compartir perfil */}
            {/* QR elegante al final 
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="bg-gray-50 border border-gray-200 rounded-xl p-4 shadow-sm w-fit"
            >
              <p className="text-sm font-semibold text-gray-700 mb-2 text-center">
                📲 Escanea tu perfil
              </p>
              <QRCode
                value={`https://projexus.com/perfil/${user.id}`}
                size={100}
              />
            </motion.div>
            */}
          </div>
          <ModalInfo
            mostrar={modalInfo.mostrar}
            titulo={modalInfo.titulo}
            descripcion={modalInfo.descripcion}
            onClose={() => setModalInfo({ ...modalInfo, mostrar: false })}
          />

          <AnimatePresence>
            {mostrarCambio && (
              <motion.div
                className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <motion.div
                  className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 relative"
                  initial={{ scale: 0.9, y: 30 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.9, y: 30 }}
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                >
                  <button
                    onClick={() => setMostrarCambio(false)}
                    className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 text-xl"
                  >
                    ✕
                  </button>

                  <h2 className="text-lg font-bold text-[#175A8B] mb-5 text-center">
                    Cambiar contraseña
                  </h2>

                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();

                      if (nuevaContrasena !== confirmarContrasena) {
                        setMensaje("❌ Las contraseñas no coinciden.");
                        return;
                      }

                      try {
                        await axios.put(
                          "http://localhost:8080/api/usuarios/cambiar-contrasena",
                          {
                            correo: user?.correo,
                            contrasenaActual,
                            nuevaContrasena,
                          }
                        );

                        setMensaje("✅ Contraseña actualizada correctamente.");

                        setTimeout(() => {
                          setContrasenaActual("");
                          setNuevaContrasena("");
                          setConfirmarContrasena("");
                          setMostrarCambio(false);
                          setMensaje("");
                        }, 2000);
                      } catch (err: any) {
                        setMensaje(
                          err.response?.data ||
                            "❌ Error al actualizar contraseña."
                        );
                      }
                    }}
                    className="space-y-4"
                  >
                    <input
                      type="password"
                      placeholder="Contraseña actual"
                      className="w-full border px-3 py-2 rounded shadow-sm focus:outline-none focus:ring focus:ring-[#4FA2D4]"
                      value={contrasenaActual}
                      onChange={(e) => setContrasenaActual(e.target.value)}
                      required
                    />
                    <input
                      type="password"
                      placeholder="Nueva contraseña"
                      className="w-full border px-3 py-2 rounded shadow-sm focus:outline-none focus:ring focus:ring-[#4FA2D4]"
                      value={nuevaContrasena}
                      onChange={(e) => setNuevaContrasena(e.target.value)}
                      required
                    />
                    <input
                      type="password"
                      placeholder="Confirmar nueva contraseña"
                      className="w-full border px-3 py-2 rounded shadow-sm focus:outline-none focus:ring focus:ring-[#4FA2D4]"
                      value={confirmarContrasena}
                      onChange={(e) => setConfirmarContrasena(e.target.value)}
                      required
                    />

                    <button
                      type="submit"
                      className="bg-[#4FA2D4] hover:bg-[#3a88b4] text-white font-semibold py-2 px-4 rounded w-full transition"
                    >
                      Guardar contraseña
                    </button>

                    {mensaje && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`mt-4 text-sm text-center px-3 py-2 rounded ${
                          mensaje.includes("✅")
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {mensaje}
                      </motion.div>
                    )}
                  </form>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
      {/* MODAL DE EDICIÓN DE PERFIL */}
      <AnimatePresence>
        {mostrarEditarPerfil && perfilEdit && (
          <motion.div
            key="modal"
            initial={{ opacity: 0, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 80 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="fixed inset-0 flex items-center justify-center z-50 bg-black/50"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="bg-white rounded-2xl shadow-2xl border p-0 w-full max-w-lg relative flex flex-col"
              style={{ maxHeight: "90vh" }}
            >
              <div className="overflow-y-auto p-8 pt-6 pb-4 flex-1">
                {/* Encabezado con botón de cerrar */}
                <div className="flex items-center justify-between mb-4 px-1">
                  <h3 className="text-xl font-bold text-[#175A8B] text-center w-full">
                    Editar Perfil
                  </h3>
                  <button
                    onClick={() => setMostrarEditarPerfil(false)}
                    className="absolute top-3 right-4 text-gray-400 hover:text-gray-600 text-xl"
                  >
                    ✕
                  </button>
                </div>

                <div className="flex flex-col items-center mb-5">
                  <div className="w-28 h-28 rounded-full bg-gray-100 border flex items-center justify-center overflow-hidden shadow-inner">
                    {perfilEdit?.imagenUrl ? (
                      <img
                        src={perfilEdit.imagenUrl}
                        alt="Avatar"
                        className="w-full h-full object-cover rounded-full"
                      />
                    ) : (
                      <UserCircle size={54} className="text-gray-400" />
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  {/* Nombres y Apellidos no editables */}
                  <div>
                    <label className="font-semibold text-gray-700">
                      Nombres
                    </label>
                    <input
                      type="text"
                      className="w-full border px-3 py-2 rounded bg-gray-100 text-gray-500"
                      value={perfilEdit.nombres}
                      disabled
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-gray-700">
                      Apellido Paterno
                    </label>
                    <input
                      type="text"
                      className="w-full border px-3 py-2 rounded bg-gray-100 text-gray-500"
                      value={perfilEdit.apellidoPaterno}
                      disabled
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-gray-700">
                      Apellido Materno
                    </label>
                    <input
                      type="text"
                      className="w-full border px-3 py-2 rounded bg-gray-100 text-gray-500"
                      value={perfilEdit.apellidoMaterno}
                      disabled
                    />
                  </div>

                  {/* Correo no editable */}
                  <div>
                    <label className="font-semibold text-gray-700">
                      Correo
                    </label>
                    <input
                      type="email"
                      className="w-full border px-3 py-2 rounded bg-gray-100 text-gray-500"
                      value={perfilEdit.correo}
                      disabled
                    />
                  </div>

                  {/* Teléfono con LADA */}
                  <div>
                    <label className="font-semibold text-gray-700">
                      Teléfono
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        disabled
                        value={perfilEdit.telefono.slice(0, 2)}
                        className="w-16 border px-3 py-2 rounded bg-gray-100 text-gray-500"
                      />
                      <input
                        type="text"
                        className="flex-1 border px-3 py-2 rounded"
                        value={perfilEdit.telefono.slice(2)}
                        onChange={(e) =>
                          setPerfilEdit({
                            ...perfilEdit,
                            telefono:
                              perfilEdit.telefono.slice(0, 2) + e.target.value,
                          })
                        }
                      />
                    </div>
                    {erroresPerfil.telefono && (
                      <span className="text-red-600 text-xs">
                        {erroresPerfil.telefono}
                      </span>
                    )}
                  </div>

                  {/* Otros campos editables */}
                  <div>
                    <label className="font-semibold text-gray-700">País</label>
                    <input
                      type="text"
                      className="w-full border px-3 py-2 rounded"
                      value={perfilEdit.pais}
                      onChange={(e) =>
                        setPerfilEdit({ ...perfilEdit, pais: e.target.value })
                      }
                    />
                    {erroresPerfil.pais && (
                      <span className="text-red-600 text-xs">
                        {erroresPerfil.pais}
                      </span>
                    )}
                  </div>
                  <div>
                    <label className="font-semibold text-gray-700">
                      Estado
                    </label>
                    <input
                      type="text"
                      className="w-full border px-3 py-2 rounded"
                      value={perfilEdit.estado}
                      onChange={(e) =>
                        setPerfilEdit({ ...perfilEdit, estado: e.target.value })
                      }
                    />
                    {erroresPerfil.estado && (
                      <span className="text-red-600 text-xs">
                        {erroresPerfil.estado}
                      </span>
                    )}
                  </div>
                  <div>
                    <label className="font-semibold text-gray-700">
                      Ciudad
                    </label>
                    <input
                      type="text"
                      className="w-full border px-3 py-2 rounded"
                      value={perfilEdit.ciudad}
                      onChange={(e) =>
                        setPerfilEdit({ ...perfilEdit, ciudad: e.target.value })
                      }
                    />
                    {erroresPerfil.ciudad && (
                      <span className="text-red-600 text-xs">
                        {erroresPerfil.ciudad}
                      </span>
                    )}
                  </div>
                  <div>
                    <label className="font-semibold text-gray-700">
                      Dirección
                    </label>
                    <input
                      type="text"
                      className="w-full border px-3 py-2 rounded"
                      value={perfilEdit.direccion}
                      onChange={(e) =>
                        setPerfilEdit({
                          ...perfilEdit,
                          direccion: e.target.value,
                        })
                      }
                    />
                    {erroresPerfil.direccion && (
                      <span className="text-red-600 text-xs">
                        {erroresPerfil.direccion}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 p-6 pt-2 border-t bg-[#f9fbfc] rounded-b-2xl">
                <button
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                  onClick={() => setMostrarEditarPerfil(false)}
                  disabled={actualizandoPerfil}
                >
                  Cancelar
                </button>
                <button
                  className="px-4 py-2 bg-[#4FA2D4] text-white rounded hover:bg-[#3b90c3]"
                  onClick={async () => {
                    await handleGuardarPerfil();
                    if (!Object.keys(erroresPerfil).length) {
                      toast.success("Cambios guardados con éxito", {
                        position: "bottom-center",
                        style: { background: "#e6fffa", color: "#175A8B" },
                      });
                      setMostrarEditarPerfil(false);
                    }
                  }}
                  disabled={actualizandoPerfil}
                >
                  {actualizandoPerfil ? "Guardando..." : "Guardar cambios"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
