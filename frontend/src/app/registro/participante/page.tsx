"use client";
import { API_URL } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useUser } from "@/context/UserContext";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { supabase } from "@/lib/supabase";
import SelectInstitucion from "@/components/ui/SelectInstitucion";
import SelectPais from "@/components/ui/SelectPais";
import ModalConfirm from "@/components/ui/ModalConfirm";
import { usePathname } from "next/navigation";
import { useProteccionDeRutaRegistro } from "@/hooks/useProteccionDeRutaRegistro";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css"; // Estilos por defecto
import ModalInfo from "@/components/ui/ModalInfo";

const estadosMexico = [
  "Aguascalientes",
  "Baja California",
  "Baja California Sur",
  "Campeche",
  "Chiapas",
  "Chihuahua",
  "Ciudad de México",
  "Coahuila",
  "Colima",
  "Durango",
  "Estado de México",
  "Guanajuato",
  "Guerrero",
  "Hidalgo",
  "Jalisco",
  "Michoacán",
  "Morelos",
  "Nayarit",
  "Nuevo León",
  "Oaxaca",
  "Puebla",
  "Querétaro",
  "Quintana Roo",
  "San Luis Potosí",
  "Sinaloa",
  "Sonora",
  "Tabasco",
  "Tamaulipas",
  "Tlaxcala",
  "Veracruz",
  "Yucatán",
  "Zacatecas",
];

export default function RegistroParticipante() {
  const router = useRouter();
  const {
    setInstitucionId,
    setSexo,
    setFechaNacimiento,
    setTelefono,
    setDireccion,
    setPais,
    setEstado,
    setCiudad,
    setCodigoPostal,
    setNombres,
    setApellidoPaterno,
    setApellidoMaterno,
    setCorreo,
    nombres,
    apellidoPaterno,
    apellidoMaterno,
    correo,
    sexo,
    fechaNacimiento, // ✅ agregar
    telefono,
    direccion, // ✅ agregar
    ciudad, // ✅ agregar
    codigoPostal,
  } = useUser();

  const { data: session } = useSession();
  const [profileImage, setProfileImage] = useState("");
  const [imagenUrl, setImagenUrl] = useState("");
  const [instituciones, setInstituciones] = useState<any[]>([]);
  interface Institucion {
    id: number;
    nombre: string;
  }
  const [modalInfo, setModalInfo] = useState({
    mostrar: false,
    titulo: "",
    descripcion: "",
  });

  const [institucionSeleccionada, setInstitucionSeleccionada] =
    useState<Institucion | null>(null);
  const [estadoSeleccionado, setEstadoSeleccionado] = useState("");
  const [paisSeleccionado, setPaisSeleccionado] = useState("");
  const [mostrarModal, setMostrarModal] = useState(false);
  const [rutaPendiente, setRutaPendiente] = useState<string | null>(null);
  const pathname = usePathname();

  useProteccionDeRutaRegistro({
    datos: {
      nombres,
      apellidoPaterno,
      apellidoMaterno,
      correo,
      imagen: profileImage,
    },
    onBloqueo: () => setMostrarModal(true),
  });
  useEffect(() => {
    const bloquearRetroceso = (e: PopStateEvent) => {
      e.preventDefault();

      const previousURL = document.referrer || "/registro";
      setRutaPendiente(previousURL);
      setMostrarModal(true);

      // Volver a empujar la ruta actual para bloquear
      history.pushState(null, "", pathname);
    };

    // Empuja una entrada falsa para que el botón "atrás" dispare popstate
    history.pushState(null, "", pathname);
    window.addEventListener("popstate", bloquearRetroceso);

    return () => {
      window.removeEventListener("popstate", bloquearRetroceso);
    };
  }, [pathname]);

  useEffect(() => {
    // 🧼 Limpieza total antes de iniciar
    sessionStorage.removeItem("registroUsuario");
    setTelefono(""); // limpia valor del contexto
    setDireccion("");
    setCiudad("");
    setCodigoPostal("");
    setEstado("");
    setPais("");
    const datosManual = JSON.parse(
      sessionStorage.getItem("registroManual") || "{}"
    );

    if (datosManual?.correo) {
      setApellidoPaterno(datosManual.apellidoPaterno || "");
      setApellidoMaterno(datosManual.apellidoMaterno || "");
      setNombres(datosManual.nombres || "");
      setCorreo(datosManual.correo || "");
      setTelefono(datosManual.telefono || "");
      setTelefono("");
      sessionStorage.removeItem("registroUsuario");
      return;
    }

    if (session?.user) {
      setApellidoPaterno("");
      setApellidoMaterno("");
      setNombres(session.user.name || "");
      setCorreo(session.user.email || "");

      // 🧼 Limpiar teléfono viejo
      setTelefono("");
      sessionStorage.removeItem("registroUsuario");
      //setImagenUrl(session.user.image || "");

      fetch(
        `${API_URL}/api/usuarios/verificar-registro?correo=${session.user.email}`
      )
        .then((res) => res.text())
        .then((estado) => {
          if (estado === "REGISTRADO") {
            router.push("/ya-registrado");
          }
        });
    }

    fetch(`${API_URL}/api/instituciones/resumen`)
      .then((res) => res.json())
      .then((data) => setInstituciones(data))
      .catch(() => {
        setModalInfo({
          mostrar: true,
          titulo: "Error al cargar instituciones",
          descripcion:
            "No se pudieron obtener las instituciones. Verifica tu conexión e intenta nuevamente.",
        });
      });
  }, [session]);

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

  const handleContinuar = (e: React.FormEvent) => {
    e.preventDefault();

    if (!institucionSeleccionada) {
      setModalInfo({
        mostrar: true,
        titulo: "Institución no válida",
        descripcion:
          "Debes seleccionar una institución válida antes de continuar.",
      });
      return;
    }

    setInstitucionId(institucionSeleccionada.id);
    setPais(paisSeleccionado);
    setEstado(estadoSeleccionado);

    // ✅ Guardar todos los datos importantes para el paso siguiente
    const datosParaContra = {
      nombres,
      apellidoPaterno,
      apellidoMaterno,
      correo,
      sexo,
      fechaNacimiento,
      telefono,
      direccion,
      pais: paisSeleccionado,
      estado: estadoSeleccionado,
      ciudad,
      codigoPostal,
      institucionId: institucionSeleccionada.id,
      imagen: profileImage,
    };

    sessionStorage.setItem("registroUsuario", JSON.stringify(datosParaContra));

    // ✅ Redirige solo después de guardar los datos
    router.push("/registro/participante/contra");
  };

  // sessionStorage solo existe en el navegador: se lee en un efecto, no al renderizar.
  const [datosManual, setDatosManual] = useState<any>({});
  useEffect(() => {
    setDatosManual(JSON.parse(sessionStorage.getItem("registroManual") || "{}"));
  }, []);

  const nombreCompleto = datosManual?.nombres
    ? `${datosManual.nombres} ${datosManual.apellidoPaterno} ${datosManual.apellidoMaterno}`
    : `${nombres} ${apellidoPaterno} ${apellidoMaterno}`;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-white font-sans">
      <div className="text-center mb-6">
        <img src="/logo.png" alt="Logo" className="w-32 mx-auto mb-2" />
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

          <SelectInstitucion
            instituciones={instituciones}
            valorSeleccionado={institucionSeleccionada}
            onChange={setInstitucionSeleccionada}
          />

          <select
            className="col-span-2 border rounded px-3 py-2"
            required
            onChange={(e) => setSexo(e.target.value)}
          >
            <option value="">Género</option>
            <option value="Masculino">Masculino</option>
            <option value="Femenino">Femenino</option>
            <option value="Otro">39 tipos de gei</option>
          </select>

          <input
            type="date"
            className="col-span-2 border rounded px-3 py-2"
            required
            onChange={(e) => setFechaNacimiento(e.target.value)}
          />

          <div className="col-span-2">
            <PhoneInput
              country={"mx"}
              value={telefono}
              onChange={(value) => setTelefono(value)}
              inputStyle={{
                width: "100%",
                height: "40px",
                borderRadius: "0.375rem",
                border: "1px solid #d1d5db",
                paddingLeft: "48px",
                fontSize: "0.875rem",
              }}
              buttonStyle={{
                border: "none",
                background: "none",
                padding: 0,
                margin: 0,
              }}
              containerStyle={{ width: "100%" }}
              disableCountryCode={false}
              disableDropdown={false}
              countryCodeEditable={false}
              inputProps={{
                name: "telefono",
                required: true,
              }}
            />
          </div>

          <SelectPais
            valorSeleccionado={paisSeleccionado}
            onChange={setPaisSeleccionado}
          />

          {paisSeleccionado === "México" ? (
            <select
              className="col-span-1 border rounded px-3 py-2"
              required
              value={estadoSeleccionado}
              onChange={(e) => setEstadoSeleccionado(e.target.value)}
            >
              <option value="">Estado</option>
              {estadosMexico.map((estado) => (
                <option key={estado} value={estado}>
                  {estado}
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              placeholder="Estado / Provincia"
              className="col-span-1 border rounded px-3 py-2"
              required
              value={estadoSeleccionado}
              onChange={(e) => setEstadoSeleccionado(e.target.value)}
            />
          )}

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
          <input
            type="text"
            placeholder="Dirección"
            className="col-span-4 border rounded px-3 py-2"
            required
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
                      const datosActuales = JSON.parse(
                        sessionStorage.getItem("registroUsuario") || "{}"
                      );
                      sessionStorage.setItem(
                        "registroUsuario",
                        JSON.stringify({ ...datosActuales, imagen: url })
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
      <ModalInfo
        mostrar={modalInfo.mostrar}
        titulo={modalInfo.titulo}
        descripcion={modalInfo.descripcion}
        onClose={() => setModalInfo({ ...modalInfo, mostrar: false })}
      />

      <ModalConfirm
        mostrar={mostrarModal}
        titulo="¿Estás seguro de salir?"
        descripcion="Si abandonas esta página, se perderán los datos ingresados."
        onCancelar={() => {
          setMostrarModal(false);
          setRutaPendiente(null);
        }}
        onConfirmar={() => {
          sessionStorage.removeItem("registroUsuario");
          setMostrarModal(false);
          if (rutaPendiente) {
            router.push(rutaPendiente);
          } else {
            router.push("/registro");
          }
        }}
      />
    </div>
  );
}
