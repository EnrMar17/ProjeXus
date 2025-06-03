"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Home,
  ClipboardList,
  FileText,
  Settings,
  UserCircle,
  FilePlus,
} from "lucide-react";
import { jwtDecode } from "jwt-decode";
import SubidaDocumentos from "@/components/ui/SubidaDocumentos";
import ModalInfo from "@/components/ui/ModalInfo";

interface UsuarioInfo {
  correo: string;
  rol: string;
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  institucion?: string;
}

export default function JuezDashboard() {
  const router = useRouter();
  const profileRef = useRef<HTMLDivElement>(null);

  const [user, setUser] = useState<UsuarioInfo | null>(null);
  const [activeTab, setActiveTab] = useState("Inicio");
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [nombreInstitucion, setNombreInstitucion] = useState(
    "Institución registrada"
  );
  const [investigadorId, setInvestigadorId] = useState<number | null>(null);
  const [pasoFormulario, setPasoFormulario] = useState<"datos" | "documentos">(
    "datos"
  );
  const [modalInfo, setModalInfo] = useState({
    mostrar: false,
    titulo: "",
    descripcion: "",
  });

  const [mostrarFormularioDocumentos, setMostrarFormularioDocumentos] =
    useState(false);
  const [documentosSubidos, setDocumentosSubidos] = useState<any[]>([]);

  const [mostrarSubida, setMostrarSubida] = useState(false);

  const [form, setForm] = useState({
    tipoIdentificacion: "",
    claveIdentificacion: "",
    afiliaciones: "",
    institucionAdscripcion: "",
    nivelAcademico: "",
    gradoAcademico: "",
    especialidad: "",
    proyectosDestacados: "",
    documentosRequeridos: "",
  });
  const obtenerEstatusValidacion = async (usuarioId: number) => {
    try {
      const res = await fetch(
          `http://localhost:8080/api/investigador/${usuarioId}`
        );
      if (res.ok) {
        const investigador = await res.json();
        setUser((prev) => ({
          ...prev!,
          estatusValidacion: investigador.estatusValidacion,
        }));
      } else {
        console.error("No se pudo obtener el estatus de validación");
      }
    } catch (error) {
      console.error("Error al obtener estatus de validación:", error);
    }
  };
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const logout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decoded: any = jwtDecode(token);
        setUser({
          correo: decoded.sub,
          rol: decoded.rol,
          nombres: decoded.nombres,
          apellidoPaterno: decoded.apellidoPaterno,
          apellidoMaterno: decoded.apellidoMaterno,
          institucion: decoded.institucion,
        });
        fetch(`http://localhost:8080/api/usuarios/${decoded.id}/institucion`)
          .then((res) => res.text())
          .then((nombre) => {
            setNombreInstitucion(nombre);
          })
          .catch((err) => {
            console.error("Error al obtener nombre de institución:", err);
          });
        // Verifica si ya registró sus datos como investigador
        fetch(
          `http://localhost:8080/api/investigador/verificar-registro?correo=${decoded.sub}`
        )
          .then((res) => res.json())
          .then((completo) => {
            if (!completo) {
            setMostrarFormulario(true);
          } else {
            // ✅ Llamamos a la función separada
            obtenerEstatusValidacion(decoded.id);
          }

          })
          .catch((err) =>
            console.error("Error al verificar investigador:", err)
          );
      } 
      catch (err) {
        console.error("Token inválido", err);
        logout();
      }
    } else {
      logout();
    }
  }, []);

  const handleNavigate = (tab: string, path: string) => {
    setActiveTab(tab);
    router.push(path);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decoded: any = jwtDecode(token);
        setUser({
          correo: decoded.sub,
          rol: decoded.rol,
          nombres: decoded.nombres,
          apellidoPaterno: decoded.apellidoPaterno,
          apellidoMaterno: decoded.apellidoMaterno,
          institucion: decoded.institucion,
        });
        fetch(`http://localhost:8080/api/usuarios/${decoded.id}/institucion`)
          .then((res) => res.text())
          .then((nombre) => setNombreInstitucion(nombre))
          .catch((err) =>
            console.error("Error al obtener nombre de institución:", err)
          );

        fetch(
          `http://localhost:8080/api/investigador/verificar-registro?correo=${decoded.sub}`
        )
          .then((res) => res.json())
          .then((completo) => {
            if (!completo) setMostrarFormulario(true);
          })
          .catch((err) =>
            console.error("Error al verificar investigador:", err)
          );
      } catch (err) {
        console.error("Token inválido", err);
        logout();
      }
    } else {
      logout();
    }
  }, []);

  if (!mostrarFormulario && user?.estatusValidacion === false) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-yellow-50 text-yellow-800 font-medium text-center p-10">
      <div className="max-w-md bg-white border border-yellow-200 shadow-lg rounded-lg p-6">
        <h2 className="text-xl font-bold mb-2">Validación pendiente</h2>
        <p>
          Has completado tu registro correctamente. Ahora debes esperar a que el comité valide tu información.
        </p>
        <button
          className="mt-6 px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600"
          onClick={logout}
        >
          Cerrar sesión
        </button>
      </div>
    </div>
  );
}


  return (
    <div className="min-h-screen flex font-sans">
      <aside className="w-60 bg-[#0A2E5C] text-white flex flex-col py-6 px-4">
        <div className="flex flex-col items-center mb-6">
          <img src="/logo.png" alt="Logo" className="w-14 mt-4 mb-2" />
          <h1 className="text-lg font-bold">ProjeXus</h1>
        </div>
        <nav className="flex flex-col space-y-2">
          <button
            onClick={() => handleNavigate("Inicio", "/dashboards/juez")}
            className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer${
              activeTab === "Inicio"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <Home size={18} /> Inicio
          </button>
          <button
            onClick={() =>
              handleNavigate("Convocatorias", "/dashboards/juez/convocatorias")
            }
            className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
              activeTab === "Convocatorias"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <FilePlus size={18} /> Convocatorias
          </button>
          <button
            onClick={() =>
              handleNavigate("Evaluaciones", "/dashboards/juez/evaluaciones")
            }
            className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
              activeTab === "Evaluaciones"
                ? "bg-[#4FA2D4] text-white"
                : "hover:bg-[#1C3F6A]"
            }`}
          >
            <ClipboardList size={18} /> Evaluaciones
          </button>
        </nav>
      </aside>

      {/* Formulario de investigador */}
      {mostrarFormulario && (
        <div className="fixed inset-0 backdrop-blur-sm bg-white/30 z-50 overflow-y-auto py-12 px-4">
          <div className="max-w-3xl mx-auto bg-white p-8 rounded-xl shadow-xl border">
            <h2 className="text-3xl font-bold mb-6 text-center text-[#0A2E5C]">
              Completa tu registro como Investigador
            </h2>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const token = localStorage.getItem("token");
                if (!token) {
                  setModalInfo({
                    mostrar: true,
                    titulo: "Token no encontrado",
                    descripcion:
                      "No se pudo validar la sesión del usuario. Intenta iniciar sesión nuevamente.",
                  });
                  return;
                }

                try {
                  const decoded: any = jwtDecode(token as string);
                  const usuarioId = decoded.id;
                  const data = {
                    ...form,
                    usuarioId,
                    proyectosDestacados: "Por definirse",
                    nivelAcademico: "Posgrado",
                    institucionAdscripcion: nombreInstitucion,
                  };

                  const res = await fetch(
                    "http://localhost:8080/api/investigador/guardar-datos",
                    {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify(data),
                    }
                  );

                  if (res.ok) {
                    setModalInfo({
                      mostrar: true,
                      titulo: "Datos guardados",
                      descripcion:
                        "Tu información ha sido registrada correctamente.",
                    });
                    const result = await res.json();
                    setPasoFormulario("documentos"); // ⬅️ Avanzar al siguiente paso
                    setInvestigadorId(result.usuarioId);
                    setMostrarFormulario(false); // ⬅️ Cerrar el modal actual
                    setMostrarSubida(true); // ⬅️ Mostrar el nuevo formulario
                    const validacionRes = await fetch(`http://localhost:8080/api/investigador/${investigadorId}`);
                    if (validacionRes.ok) {
                      const investigador = await validacionRes.json();
                      setUser((prev) => ({
                        ...prev!,
                        estatusValidacion: investigador.estatusValidacion,
                      }));
                    }
                  } else {
                    setModalInfo({
                      mostrar: true,
                      titulo: "Error al guardar",
                      descripcion:
                        "No se pudieron guardar los datos. Intenta nuevamente más tarde.",
                    });
                  }
                } catch (error) {
                  console.error("Error al procesar:", error);
                  setModalInfo({
                    mostrar: true,
                    titulo: "Error inesperado",
                    descripcion:
                      "Ocurrió un error inesperado. Intenta más tarde o contacta soporte.",
                  });
                }
              }}
              className="grid grid-cols-1 gap-4 max-w-2xl mx-auto"
            >
              <select
                name="tipoIdentificacion"
                required
                onChange={handleChange}
                className="px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]"
              >
                <option value="">Selecciona un tipo de identificación</option>
                <option value="CURP">CURP</option>
                <option value="RFC">RFC</option>
                <option value="Cédula profesional">Cédula profesional</option>
                <option value="Pasaporte">Pasaporte</option>
              </select>

              <input
                name="claveIdentificacion"
                placeholder="Clave de Identificación"
                required
                onChange={handleChange}
                className="px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]"
              />

              <input
                list="afiliaciones-sugeridas"
                name="afiliaciones"
                placeholder="Escribe o selecciona tu afiliación"
                onChange={handleChange}
                className="px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]"
              />
              <datalist id="afiliaciones-sugeridas">
                <option value="IEEE" />
                <option value="ACM" />
                <option value="AMIB" />
                <option value="CONACYT" />
                <option value="Colegio de Ingenieros Mecánicos y Electricistas" />
                <option value="Red Nacional de Investigadores" />
                <option value="Academia Mexicana de Ciencias" />
                <option value="Consejo Mexicano de Medicina General" />
              </datalist>

              <select
                name="gradoAcademico"
                required
                onChange={handleChange}
                className="px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]"
              >
                <option value="">Selecciona un grado académico</option>
                <option value="Maestría">Maestría</option>
                <option value="Doctorado">Doctorado</option>
              </select>

              <select
                name="especialidad"
                required
                onChange={handleChange}
                className="px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]"
                defaultValue=""
              >
                <option value="" disabled>
                  Selecciona tu especialidad
                </option>
                <option value="Ingeniería Biomédica">
                  Ingeniería Biomédica
                </option>
                <option value="Ciencias de la Computación">
                  Ciencias de la Computación
                </option>
                <option value="Ingeniería Eléctrica">
                  Ingeniería Eléctrica
                </option>
                <option value="Inteligencia Artificial">
                  Inteligencia Artificial
                </option>
                <option value="Educación">Educación</option>
                <option value="Medicina">Medicina</option>
                <option value="Matemáticas Aplicadas">
                  Matemáticas Aplicadas
                </option>
                <option value="Física Médica">Física Médica</option>
              </select>

              <input
                type="text"
                value={nombreInstitucion}
                disabled
                className="bg-gray-100 text-gray-700 px-3 py-2 rounded border border-gray-300"
              />

              <button
                type="submit"
                className="bg-[#0A2E5C] cursor-pointer text-white py-2 rounded hover:bg-[#143B70] transition"
              >
                Guardar información académica
              </button>
            </form>
          </div>
        </div>
      )}
      

      {/* Contenido principal */}
      <div className="flex-1 p-8">
        <div className="flex justify-end mb-4 relative" ref={profileRef}>
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="bg-[#4FA2D4] text-white p-2 rounded-full cursor-pointer hover:bg-[#3b90c3]"
          >
            <UserCircle size={24} />
          </button>

          {mostrarSubida && investigadorId && (
            <div className="fixed inset-0 backdrop-blur-sm bg-white/30 z-50 overflow-y-auto py-12 px-4">
              <div className="max-w-3xl mx-auto bg-white p-8 rounded-xl shadow-xl border">
                <h2 className="text-2xl font-bold text-center text-[#0A2E5C] mb-6">
                  Subir Documentos Requeridos
                </h2>
                <SubidaDocumentos
                  investigadorId={investigadorId}
                  onCerrar={() => setMostrarSubida(false)} // ✅ permite cerrar el modal
                />
              </div>
            </div>
          )}
          <ModalInfo
            mostrar={modalInfo.mostrar}
            titulo={modalInfo.titulo}
            descripcion={modalInfo.descripcion}
            onClose={() => setModalInfo({ ...modalInfo, mostrar: false })}
          />

          {showProfileMenu && user && (
            <div className="absolute right-0 top-10 w-64 bg-white shadow-lg rounded-lg z-10 border border-gray-200">
              <div className="flex flex-col items-center p-4">
                <div className=" cursor-pointer w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-xl">
                  <UserCircle size={32} />
                </div>
                <p className="mt-2 font-semibold text-[#2E2E2E]">
                  {user.nombres}
                </p>
                <p className="text-sm text-gray-500">{user.correo}</p>
              </div>
              <div className="border-t border-gray-200">
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    router.push("/perfil");
                  }}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 cursor-pointer"
                >
                  Mi perfil
                </button>
                <button
                  onClick={logout}
                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  Cerrar sesión
                </button>
              </div>
            </div>
          )}
        </div>
        {/* CONTENIDO COMPLETO DE DASHBOARD */}
        <div className="w-full flex justify-center mt-16 px-6 font-sans">
          <div className="w-full max-w-4xl">
            {/* Título de bienvenida */}
            <h1 className="text-3xl font-bold text-[#0A2E5C]">
              ¡Hola {user?.nombres || "Juez"}, bienvenido a{" "}
              <span className="text-[#4FA2D4]">ProjeXus</span>!
            </h1>

            {/* Explicación para jueces */}
            <p className="text-gray-700 mt-2 text-base">
              Desde aquí podrás revisar los proyectos que tienes asignados,
              realizar evaluaciones y dar seguimiento al proceso de valoración.
            </p>

            {/* Tarjetas estilo ProjeXus */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Evaluaciones */}
              <button
                onClick={() => router.push("/dashboards/juez/evaluaciones")}
                className="flex items-center gap-5 px-6 py-5 bg-white border cursor-pointer border-gray-200 rounded-2xl shadow-lg hover:shadow-xl hover:bg-[#E9F8FF] transition-all duration-300"
              >
                <div className="p-3 bg-[#4FA2D4]/10 rounded-full">
                  <ClipboardList size={32} className="text-[#4FA2D4]" />
                </div>
                <div className="text-left">
                  <h2 className="text-lg font-semibold text-[#1C3F6A] mb-1">
                    Evaluaciones
                  </h2>
                  <p className="text-sm text-gray-600">
                    Revisa los proyectos por evaluar y los evaluados
                  </p>
                </div>
              </button>

              {/* Proyectos */}
              <button
                onClick={() => router.push("/dashboards/juez/convocatorias")}
                className="flex items-center gap-5 px-6 py-5 bg-white border cursor-pointer border-gray-200 rounded-2xl shadow-lg hover:shadow-xl hover:bg-[#E9F8FF] transition-all duration-300"
              >
                <div className="p-3 bg-[#4FA2D4]/10 rounded-full">
                  <FileText size={32} className="text-[#4FA2D4]" />
                </div>
                <div className="text-left">
                  <h2 className="text-lg font-semibold text-[#1C3F6A] mb-1 cursor-pointer">
                    Convocatorias
                  </h2>
                  <p className="text-sm text-gray-600">
                    Consulta las convocatorias disponibles actualmente
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
