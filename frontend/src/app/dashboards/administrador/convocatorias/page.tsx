"use client";

import Image from "next/image";
import {useRouter} from "next/navigation";
import {useRef} from "react";
import {useState, useEffect} from "react";
import {jwtDecode} from "jwt-decode";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {supabase} from "@/lib/supabase";

import {
    User,
    Pencil,
    Trash2,
    LogOut,
    Bell,
    BarChart3,
    ClipboardList,
    Home,
    Users,
    Settings,
    FileText,
    Users2,
    SlidersHorizontal,
    UserCircle,
    LineChart,
    School,
    Gavel,
    FilePlus,
} from "lucide-react";
import { Tag, Calendar, Eye, Mail, Phone, Layers } from "lucide-react";

import ModalInfo from "@/components/ui/ModalInfo";

interface Criterio {
    nombre: string;
    descripcion: string;
    puntajeMaximo: number;
}

interface Rubrica {
    id: number;
    nombre: string;
    descripcion: string;
    puntajeMaximo: number;
    criterios: Criterio[];
}

interface Convocatoria {
    id: number;
    nombre: string;
    emisor: string;
    descripcion?: string;
    modalidad?: string;
    anioEdicion?: number;
    estado?: string;
    institucionOrganizadora?: string;
    correoContacto?: string;
    telefonoContacto?: string;
    fechaPublicacion?: string;
    fechaAperturaRegistro?: string;
    fechaCierreRegistro?: string;
    fechaInicioFase?: string;
    fechaCierreFase?: string;
    fechaInicioEvaluacion?: string;
    fechaCierreEvaluacion?: string;
    fechaPublicacionResultados?: string;
    fechaCierreOficial?: string;
    archivo?: File;
    area?: string;
    aclaracionesModalidad?: string;
    maximoIntegrantes?: number;
    maximoJueces?: number;
    rubrica?: {
        id: number;
        nombre: string;
    };
    rubricaId?: number;
    faseNombre?: string;
    faseTipoId?: number;
}

export default function ConcocatoriasPage() {
    const router = useRouter();
    const calcularEstadoConvocatoria = (conv: Convocatoria): string => {
        if (!conv.fechaPublicacion || !conv.fechaCierreOficial) return "Sin estado";

        const hoy = new Date();
        const inicio = new Date(conv.fechaPublicacion);
        const cierre = new Date(conv.fechaCierreOficial);

        if (hoy >= inicio && hoy <= cierre) {
            return "Abierta";
        } else {
            return "Cerrada";
        }
    };
    const [nuevaConvocatoria, setNuevaConvocatoria] = useState<
        Partial<Convocatoria> & {
            bannerFile?: File;
            bannerPreview?: string;
            imagenUrl?: string;
        }
    >({});

    const [convocatorias, setConvocatorias] = useState<Convocatoria[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedConvocatoria, setSelectedConvocatoria] = useState<Convocatoria | null>(null);
    const [search, setSearch] = useState("");
    const [ordenAsc, setOrdenAsc] = useState(true);
    const [mostrarRubricas, setMostrarRubricas] = useState(false);
    const [filtros, setFiltros] = useState({
        modalidad: "",
        estado: "",
        anioEdicion: "",
    });
    const [showPopup, setShowPopup] = useState(false);
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const profileRef = useRef<HTMLDivElement>(null);
    const [user, setUser] = useState<UsuarioInfo | null>(null);
    const [activeTab, setActiveTab] = useState("Convocatorias");
    const [mostrarModalAgregar, setMostrarModalAgregar] = useState(false);
    const [mensajeError, setMensajeError] = useState("");
    const [modoEdicion, setModoEdicion] = useState(false);
    const [fechaPublicacion, setFechaPublicacion] = useState<Date | null>(null);
    const [fechaAperturaRegistro, setFechaAperturaRegistro] = useState<Date | null>(null);
    const [fechaCierreRegistro, setFechaCierreRegistro] = useState<Date | null>(null);
    const [fechaInicioFase, setFechaInicioFase] = useState<Date | null>(null);
    const [fechaCierreFase, setFechaCierreFase] = useState<Date | null>(null);
    const [fechaInicioEvaluacion, setFechaInicioEvaluacion] = useState<Date | null>(null);
    const [fechaCierreEvaluacion, setFechaCierreEvaluacion] = useState<Date | null>(null);
    const [fechaPublicacionResultados, setFechaPublicacionResultados] = useState<Date | null>(null);
    const [fechaCierreOficial, setFechaCierreOficial] = useState<Date | null>(null);
    const [archivoPDF, setArchivoPDF] = useState<File | null>(null);
    const [vistaPreviaPDF, setVistaPreviaPDF] = useState<string | null>(null);
    const [inscritosPorConvocatoria, setInscritosPorConvocatoria] = useState<{
        [key: number]: number;
    }>({});
    const [usuariosInscritos, setUsuariosInscritos] = useState<any[]>([]);
    const [mostrarUsuarios, setMostrarUsuarios] = useState(false);
    const [modalidadSeleccionada, setModalidadSeleccionada] = useState<string>("");
    const [mostrarModalRubrica, setMostrarModalRubrica] = useState(false);
    const [rubricaAEditar, setRubricaAEditar] = useState<any | null>(null);
    const [indiceRubricaActual, setIndiceRubricaActual] = useState(0);
    const [rubricas, setRubricas] = useState<any[]>([]);
    const rubrica = rubricas[indiceRubricaActual];
    const [faseSeleccionada, setFaseSeleccionada] = useState<number | null>(null);
    const [fasesDisponibles, setFasesDisponibles] = useState<Fase[]>([]);
    const [selectedFaseNombre, setSelectedFaseNombre] = useState<string | null>(null);
    const [modalTitulo, setModalTitulo] = useState("¿Deseas avanzar de fase?");

  const [modalInfo, setModalInfo] = useState({
        mostrar: false,
        titulo: "",
        descripcion: "",
    });
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMensaje, setModalMensaje] = useState<string[]>([]);
  const [onConfirmAvance, setOnConfirmAvance] = useState(() => () => {});
  const [countdown, setCountdown] = useState(10);
  const [bloquearConfirmacion, setBloquearConfirmacion] = useState(false);
  const [modalExito, setModalExito] = useState<{
    visible: boolean;
    texto: string;
  }>({
    visible: false,
    texto: "",
  });
  const [modalConfirmacionVisible, setModalConfirmacionVisible] =
    useState(false);
  const [resumenFechas, setResumenFechas] = useState({});

  const [modalFechasVisible, setModalFechasVisible] = useState(false);
  const [fechasNuevaFase, setFechasNuevaFase] = useState({
    fechaInicioFase: "",
    fechaCierreFase: "",
    fechaInicioEvaluacion: "",
    fechaCierreEvaluacion: "",
    fechaPublicacionResultados: "",
    fechaCierreOficial: "",
  });

    type Fase = {
        id: number;
        nombre: string;
    };
  const getFaseTextoYColor = (faseTipoId) => {
    switch (faseTipoId) {
      case 1:
        return {
          texto: "Fase Regional",
          color: "bg-blue-100 text-blue-800 border-blue-400",
        };
      case 2:
        return {
          texto: "Fase Estatal",
          color: "bg-yellow-100 text-yellow-800 border-yellow-400",
        };
      case 3:
        return {
          texto: "Fase Nacional",
          color: "bg-red-100 text-red-800 border-red-400",
        };
      case 7:
        return {
          texto: "Concurso Finalizado",
          color: "bg-green-100 text-gray-800 border-gray-400",
        };
      default:
        return {
          texto: "Fase desconocida",
          color: "bg-white text-black border-gray-300",
        };
    }
  };

  // Extraemos color base para adaptar el botón
  const getBotonColor = (faseId) => {
    switch (faseId) {
      case 1: // Azul
        return "bg-blue-800 hover:bg-blue-900 text-white";
      case 2: // Amarillo
        return "bg-yellow-600 hover:bg-yellow-700 text-white";
      case 3: // Rojo
        return "bg-red-700 hover:bg-red-800 text-white";
      default:
        return "bg-gray-500 hover:bg-gray-600 text-white";
    }
  };

  const faseInfo = selectedConvocatoria
    ? getFaseTextoYColor(selectedConvocatoria.faseTipoId)
    : { texto: "Sin fase", color: "bg-gray-100 text-gray-700 border-gray-300" };

  const avanzarFase = () => {
    const f = selectedConvocatoria;
    const ahora = new Date();

    const fecha = (valor) => (valor ? new Date(valor) : null);
    const inRange = (inicio, fin) =>
      inicio && fin && ahora >= fecha(inicio) && ahora <= fecha(fin);

    // ✅ CASO ESPECIAL: Fase Nacional → Finalizado
    if (f.faseTipoId === 3) {
      setModalMensaje([
        "Estás a punto de finalizar la convocatoria.",
        "Ya no se asignarán más fases ni fechas posteriores.",
        "¿Deseas finalizar la convocatoria ahora?",
      ]);

      setBloquearConfirmacion(false);

      setOnConfirmAvance(() => async () => {
        const fechaDummy = "2099-12-31";
        const fechasDummy = {
          fechaInicioFase: fechaDummy,
          fechaCierreFase: fechaDummy,
          fechaInicioEvaluacion: fechaDummy,
          fechaCierreEvaluacion: fechaDummy,
          fechaPublicacionResultados: fechaDummy,
          fechaCierreOficial: fechaDummy,
        };

        try {
          await fetch(
            `http://localhost:8080/api/convocatorias/actualizar-fase/${f.id}`,
            {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                faseTipoId: 7,
                ...fechasDummy,
              }),
            }
          );

          setModalVisible(false);
          setModalExito({
            visible: true,
            texto: `La convocatoria "${selectedConvocatoria.nombre}" ha sido marcada como Finalizada.`,
          });
        } catch (error) {
          console.error("Error al finalizar la convocatoria", error);
        }
      });

      setCountdown(10);
      setModalVisible(true);
      return;
    }

    const mensajes = [];

    // ❌ Bloquear si aún no comienza la evaluación
    if (
      fecha(f.fechaInicioEvaluacion) &&
      ahora < fecha(f.fechaInicioEvaluacion)
    ) {
      setModalTitulo("Esta vez no podemos forzarlo");
      setModalMensaje([
        "Las evaluaciones no han comenzado aún.",
        "No se puede avanzar de fase sin proyectos por calificar.",
        `Las evaluaciones están programadas del ${f.fechaInicioEvaluacion} al ${f.fechaCierreEvaluacion}.`,
      ]);
      setBloquearConfirmacion(true);
      setOnConfirmAvance(() => () => {});
      return setModalVisible(true);
    }

    // ⚠️ Indicadores opcionales
    if (inRange(f.fechaInicioEvaluacion, f.fechaCierreEvaluacion)) {
      mensajes.push(
        `El periodo de evaluación de la fase ${
          getFaseTextoYColor(f.faseTipoId).texto
        } está activo. Algunos proyectos podrían no tener calificación o comentarios asignados.`
      );
    }

    if (inRange(f.fechaAperturaRegistro, f.fechaCierreRegistro)) {
      mensajes.push(
        `El periodo de registro sigue activo hasta el ${f.fechaCierreRegistro}. Algunos proyectos podrían no estar registrados.`
      );
    }

    // ℹ️ Siempre mostrar:
    mensajes.push(
      `El cambio de fase se haría automáticamente al finalizar la fase actual el día ${f.fechaCierreFase}, pero puedes forzarlo ahora.`
    );
    mensajes.push(
      `Los proyectos no evaluados serán descalificados o recibirán calificación 0 según lo establecido.`
    );

    setModalMensaje(mensajes);

    setOnConfirmAvance(() => async () => {
      const nuevaFase = f.faseTipoId + 1;
      if (nuevaFase > 4) {
        setModalVisible(false);
        return;
      }

      const fechas = obtenerFechasBase();

      setModalVisible(false);
      setFechasNuevaFase(fechas);
      setModalFechasVisible(true);
    });

    setBloquearConfirmacion(false);
    setCountdown(10);
    setModalVisible(true);
  };

  useEffect(() => {
    let timer: any;
    if (modalVisible && countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [modalVisible, countdown]);

    useEffect(() => {
        if (selectedConvocatoria) {
            console.log("Convocatoria seleccionada:", selectedConvocatoria);
            console.log("AREA:", selectedConvocatoria.area || "Sin categoría");
        }
    }, [selectedConvocatoria]);
    const handleSeleccionarConvocatoria = async (conv: Convocatoria) => {
        setSelectedConvocatoria(conv);

        const fase = fasesDisponibles.find((f) => f.id === conv.faseTipoId);
        setSelectedFaseNombre(fase?.nombre || "Sin fase registrada");
    };
    useEffect(() => {
        const cargarFases = async () => {
            try {
                const res = await fetch("http://localhost:8080/api/fase-tipos");
                const data = await res.json();

                if (Array.isArray(data)) {
                    setFasesDisponibles(data);
                } else {
                    console.error("La respuesta no es un arreglo:", data);
                    setFasesDisponibles([]);
                }
            } catch (e) {
                console.error("Error al cargar fases disponibles", e);
            }
        };

        cargarFases();
    }, []);

    const [nuevaRubrica, setNuevaRubrica] = useState<{
        nombre: string;
        descripcion: string;
        puntajeMaximo: number;
        criterios: Criterio[];
    }>({
        nombre: "",
        descripcion: "",
        puntajeMaximo: 0,
        criterios: [{nombre: "", descripcion: "", puntajeMaximo: 0}],
    });

    const cargarRubricas = async () => {
        try {
            const res = await fetch("http://localhost:8080/api/rubricas");
            const data = await res.json();
            setRubricas(data);
        } catch (e) {
            console.error("Error al cargar rubricas", e);
        }
    };
    const criteriosTransformados = nuevaRubrica.criterios.map((c) => ({
        nombre: c.nombre, // aquí haces el cambio clave
        descripcion: c.descripcion,
        puntajeMaximo: c.puntajeMaximo,
    }));

    const guardarRubrica = async () => {
        try {
            if (!nuevaRubrica.nombre || nuevaRubrica.criterios.length === 0) {
                setModalInfo({
                    mostrar: true,
                    titulo: "Rúbrica incompleta",
                    descripcion: "Debes asignar un nombre a la rúbrica y añadir al menos un criterio de evaluación.",
                });
                return;
            }

            const suma = nuevaRubrica.criterios.reduce((acc, c) => acc + c.puntajeMaximo, 0);
            if (suma !== nuevaRubrica.puntajeMaximo) {
                setModalInfo({
                    mostrar: true,
                    titulo: "Puntaje inconsistente",
                    descripcion:
                        "La suma de los puntos asignados a los criterios debe ser igual al puntaje máximo definido para la rúbrica.",
                });

                return;
            }

            const body = {
                nombre: nuevaRubrica.nombre,
                descripcion: nuevaRubrica.descripcion,
                puntajeMaximo: nuevaRubrica.puntajeMaximo,
                criterios: nuevaRubrica.criterios,
            };

            const url = rubricaAEditar
                ? `http://localhost:8080/api/rubricas/${rubricaAEditar.id}`
                : "http://localhost:8080/api/rubricas";

            const method = rubricaAEditar ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(body),
            });

            if (!res.ok) {
                const text = await res.text();
                throw new Error(text);
            }

            setModalInfo({
                mostrar: true,
                titulo: rubricaAEditar ? "Rúbrica actualizada" : "Rúbrica creada",
                descripcion: rubricaAEditar
                    ? "La rúbrica ha sido actualizada correctamente."
                    : "La rúbrica ha sido creada exitosamente.",
            });
            setMostrarModalRubrica(false);
            setRubricaAEditar(null);
            setNuevaRubrica({
                nombre: "",
                descripcion: "",
                puntajeMaximo: 0,
                criterios: [{nombre: "", descripcion: "", puntajeMaximo: 0}],
            });
            cargarRubricas();
        } catch (err) {
            setModalInfo({
                mostrar: true,
                titulo: "Error al guardar la rúbrica",
                descripcion: `Ocurrió un problema al intentar guardar la rúbrica. Detalles: ${err.message}`,
            });
        }
    };

    const handleCriterioChange = (index: number, campo: keyof Criterio, valor: string | number) => {
        const nuevosCriterios = [...nuevaRubrica.criterios];
        nuevosCriterios[index] = {
            ...nuevosCriterios[index],
            [campo]: valor,
        };
        setNuevaRubrica({...nuevaRubrica, criterios: nuevosCriterios});
    };
  const refrescarConvocatoria = async () => {
    const res = await fetch(
      `http://localhost:8080/api/convocatorias/${selectedConvocatoria.id}`
    );
    const actualizada = await res.json();
    setSelectedConvocatoria(actualizada);
  };

  const guardarFechas = async () => {
    const nuevaFase = selectedConvocatoria.faseTipoId + 1;
    refrescarConvocatoria;
    console.log("🔵 Enviando fechas + nuevaFase desde modal fechas:", {
      faseTipoId: nuevaFase,
      ...fechasNuevaFase,
    });

    try {
      await fetch(
        `http://localhost:8080/api/convocatorias/actualizar-fase/${selectedConvocatoria.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },

          body: JSON.stringify({
            faseTipoId: nuevaFase,
            ...fechasNuevaFase,
          }),
        }
      );

      setModalFechasVisible(false);
      setModalExito({
        visible: true,
        texto: `La convocatoria "${
          selectedConvocatoria.nombre
        }" ahora se encuentra en ${
          getFaseTextoYColor(nuevaFase).texto
        }. Las fechas fueron actualizadas correctamente.`,
      });
      refrescarConvocatoria?.();

      // Puedes recargar los datos o mostrar un toast visual
    } catch (error) {
      console.error("Error al guardar fechas:", error);
    }
  };

  const obtenerFechasBase = () => {
    const hoy = new Date();
    const formato = (d) => d.toISOString().split("T")[0];
    const sumar = (dias) => {
      const nuevo = new Date(hoy);
      nuevo.setDate(hoy.getDate() + dias);
      return nuevo;
    };

    return {
      fechaInicioFase: formato(hoy),
      fechaCierreFase: formato(sumar(20)),
      fechaInicioEvaluacion: formato(hoy),
      fechaCierreEvaluacion: formato(sumar(10)),
      fechaPublicacionResultados: formato(sumar(22)),
      fechaCierreOficial: formato(sumar(25)),
    };
  };

    const validarFechas = () => {
        if (fechaPublicacion && fechaCierreOficial && fechaCierreOficial < fechaPublicacion) {
            setMensajeError("❌ La fecha de fin no puede ser anterior a la fecha de inicio.");
            return false;
        }
        return true;
    };

    const logout = () => {
        localStorage.removeItem("token");
        router.push("/login");
    };
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
                setShowProfileMenu(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const fetchConvocatorias = async () => {
        try {
            const res = await fetch("http://localhost:8080/api/convocatorias");
            const data = await res.json();

            const dataConEstado = data.map((conv: Convocatoria) => ({
                ...conv,
                estado: calcularEstadoConvocatoria(conv),
            }));
            setConvocatorias(dataConEstado);

            const conteos: {[key: number]: number} = {};

            await Promise.all(
                dataConEstado.map(async (conv) => {
                    try {
                        const res = await fetch(`http://localhost:8080/api/convocatorias/${conv.id}/inscritos/count`);
                        const json = await res.json();
                        conteos[conv.id] = json.count;
                    } catch (e) {
                        conteos[conv.id] = 0;
                    }
                })
            );

            setInscritosPorConvocatoria(conteos);
        } catch (err) {
            console.error("❌ Error al obtener convocatorias:", err);
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        const cargarRubricas = async () => {
            try {
                const res = await fetch("http://localhost:8080/api/rubricas");
                const data = await res.json();
                setRubricas(data);
            } catch (e) {
                console.error("Error al cargar rubricas", e);
            }
        };

        if (mostrarRubricas) cargarRubricas();
    }, [mostrarRubricas]);

    useEffect(() => {
        const cargarRubricas = async () => {
            try {
                const res = await fetch("http://localhost:8080/api/rubricas");
                const data = await res.json();
                setRubricas(data);
            } catch (e) {
                console.error("Error al cargar rubricas", e);
            }
        };

        cargarRubricas();
    }, []); // ← se ejecuta solo una vez al montar el componente

    useEffect(() => {
        fetchConvocatorias();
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
                });
            } catch (err) {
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
    const convocatoriasFiltradas = convocatorias
    .filter((conv) => {
        const matchBusqueda =
            conv.nombre.toLowerCase().includes(search.toLowerCase()) ||
            conv.emisor.toLowerCase().includes(search.toLowerCase());

        const matchModalidad = filtros.modalidad
            ? conv.modalidad?.toLowerCase().includes(filtros.modalidad.toLowerCase())
            : true;

        const matchEstado = filtros.estado ? conv.estado?.toLowerCase().includes(filtros.estado.toLowerCase()) : true;

        const matchAnio = filtros.anioEdicion ? conv.anioEdicion === parseInt(filtros.anioEdicion) : true;
        return matchBusqueda && matchModalidad && matchEstado && matchAnio;
    })
    .sort((a, b) => (ordenAsc ? a.nombre.localeCompare(b.nombre) : b.nombre.localeCompare(a.nombre)));

    return (
        <div className="min-h-screen flex bg-[#fdfbfb] font-sans">
            {/* Sidebar */}
            <aside className="fixed top-0 left-0 w-60 h-screen bg-[#0A2E5C] text-white flex flex-col py-6 px-4 z-50">
                <div className="flex flex-col items-center mb-6">
                    <img src="/logo.png" alt="Logo" className="w-16 mt-2 mb-1" />
                    <h1 className="text-lg font-bold">ProjeXus</h1>
                </div>
                <nav className="flex flex-col space-y-2">
                    <button
                        onClick={() => handleNavigate("Inicio", "/dashboards/administrador")}
                        className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
                            activeTab === "Inicio" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <Home size={18} /> Inicio
                    </button>

                    <button
                        onClick={() => handleNavigate("Convocatorias", "/dashboards/administrador/convocatorias")}
                        className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
                            activeTab === "Convocatorias" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <FilePlus size={18} /> Convocatorias
                    </button>

                    <button
                        onClick={() => handleNavigate("Proyectos", "/dashboards/administrador/proyectos")}
                        className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
                            activeTab === "Proyectos" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <FileText size={18} /> Proyectos
                    </button>

                    <button
                        onClick={() => handleNavigate("Equipos", "/dashboards/administrador/equipos")}
                        className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
                            activeTab === "Equipos" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <Users2 size={18} /> Equipos
                    </button>

                    <button
                        onClick={() => handleNavigate("Jueces", "/dashboards/administrador/jueces")}
                        className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
                            activeTab === "Jueces" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <Gavel size={18} /> Jueces
                    </button>

                    <button
                        onClick={() => handleNavigate("Usuarios", "/dashboards/administrador/usuarios")}
                        className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
                            activeTab === "Usuarios" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <UserCircle size={18} /> Usuarios
                    </button>
                    <button
                        onClick={() => handleNavigate("Usuarios", "/dashboards/administrador/instituciones")}
                        className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
                            activeTab === "Instituciones" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <School size={18} /> Instituciones
                    </button>
                    <button
                        onClick={() => handleNavigate("Estadisticas", "/dashboards/administrador/estadisticas")}
                        className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
                            activeTab === "Estadisticas" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <BarChart3 size={18} /> Estadísticas
                    </button>
                </nav>
            </aside>

            {/* Contenido */}
            <main className="flex-1 p-10 relative ml-60">
                {/* Botón Usuario */}
                <div className="flex justify-end mb-4 relative" ref={profileRef}>
                    <button
                        onClick={() => setShowProfileMenu(!showProfileMenu)}
                        className="bg-[#4FA2D4] text-white p-2 rounded-full cursor-pointer hover:bg-[#3b90c3]"
                    >
                        <UserCircle size={24} className="text-white" />
                    </button>

                    {showProfileMenu && user && (
                        <div className="absolute right-0 top-10 w-64 bg-white shadow-lg rounded-lg z-10 border border-gray-200">
                            <div className="flex flex-col items-center p-4">
                                <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-xl">
                                    <UserCircle size={32} />
                                </div>
                                <p className="mt-2 font-semibold text-[#2E2E2E]">{user.nombres}</p>
                                <p className="text-sm text-gray-500">{user.correo}</p>
                            </div>
                            <div className="border-t border-gray-200">
                                <button
                                    onClick={() => {
                                        setShowProfileMenu(false);
                                        router.push("/perfil");
                                    }}
                                    className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                                >
                                    Mi perfil
                                </button>
                                <button
                                    onClick={logout}
                                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                                >
                                    Cerrar sesión
                                </button>
                            </div>
                        </div>
                    )}
                </div>
                <h2 className="text-2xl font-semibold text-[#2E2E2E] mb-6">Convocatorias Registradas</h2>
                {/* Filtros */}
                <div className="flex items-center gap-4 mb-6">
                    <input
                        type="text"
                        placeholder="Buscar por nombre o emisor"
                        className="border px-4 py-2 rounded w-80 shadow-sm"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <button
                        className="flex items-center gap-2 bg-gray-200 text-gray-700 px-3 py-2 rounded hover:bg-gray-300"
                        onClick={() => setOrdenAsc(!ordenAsc)}
                    >
                        ↕ Ordenar
                    </button>
                    <button
                        className="flex items-center gap-2 bg-gray-200 text-gray-700 px-3 py-2 rounded hover:bg-gray-300"
                        onClick={() => setShowPopup(!showPopup)}
                    >
                        <SlidersHorizontal size={16} /> Filtros
                    </button>
                </div>

                {showPopup && (
                    <div className="bg-white p-5 shadow-lg rounded-md w-72 mb-6 border border-gray-200">
                        <h3 className="text-md font-semibold text-[#0A2E5C] mb-4">Filtros</h3>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Modalidad:</label>
                            <input
                                type="text"
                                className="border px-3 py-1 rounded w-full"
                                value={filtros.modalidad}
                                onChange={(e) => setFiltros({...filtros, modalidad: e.target.value})}
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Estado:</label>
                            <input
                                type="text"
                                className="border px-3 py-1 rounded w-full"
                                value={filtros.estado}
                                onChange={(e) => setFiltros({...filtros, estado: e.target.value})}
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Año de edición:</label>
                            <input
                                type="number"
                                className="border px-3 py-1 rounded w-full"
                                value={filtros.anioEdicion}
                                onChange={(e) => setFiltros({...filtros, anioEdicion: e.target.value})}
                            />
                        </div>
                        <div className="flex justify-end">
                            <button
                                onClick={() => setFiltros({modalidad: "", estado: "", anioEdicion: ""})}
                                className="text-sm text-[#4FA2D4] hover:underline"
                            >
                                Limpiar filtros
                            </button>
                        </div>
                    </div>
                )}
                <div className="mb-6">
                    <button
                        className="w-32 bg-blue-400 hover:bg-blue-500 text-white px-6 py-2 rounded"
                        onClick={async () => {
                            setNuevaConvocatoria({});
                            setMensajeError("");
                            setModoEdicion(false);
                            setMostrarModalAgregar(true);
                            setFechaPublicacion(null);
                            setFechaAperturaRegistro(null);
                            setFechaCierreRegistro(null);
                            setFechaInicioFase(null);
                            setFechaCierreFase(null);
                            setFechaInicioEvaluacion(null);
                            setFechaCierreEvaluacion(null);
                            setFechaPublicacionResultados(null);
                            setFechaCierreOficial(null);
                            setVistaPreviaPDF(null);
                            setArchivoPDF(null);
                            try {
                                const res = await fetch("http://localhost:8080/api/fase-tipos");
                                const data = await res.json();
                                setFasesDisponibles(data);
                            } catch (e) {
                                console.error("Error al cargar fases", e);
                            }
                        }}
                    >
                        Agregar
                    </button>
                    <button
                        className="ml-4 px-4 py-2 bg-[#4FA2D4] text-white rounded hover:bg-[#3b90c3]"
                        onClick={() => setMostrarRubricas((prev) => !prev)}
                    >
                        {mostrarRubricas ? "Ocultar Rúbricas" : "Ver Rúbricas"}
                    </button>
                </div>

                {mostrarRubricas && rubricas.length > 0 && (
                    <>
                        <div className="flex justify-center items-center gap-4 my-6">
                            <button
                                className="text-2xl bg-gray-200 rounded-full px-3 py-1 hover:bg-gray-300"
                                onClick={() =>
                                    setIndiceRubricaActual((prev) => (prev > 0 ? prev - 1 : rubricas.length - 1))
                                }
                            >
                                ⬅
                            </button>

                            {(() => {
                                const rubrica = rubricas[indiceRubricaActual];
                                return (
                                    <div
                                        key={rubrica.id}
                                        className="border rounded shadow p-4 bg-white w-full max-w-md"
                                    >
                                        <h3 className="text-lg font-semibold text-[#0A2E5C]">{rubrica.nombre}</h3>
                                        <p className="text-sm text-gray-700 mt-1">{rubrica.descripcion}</p>
                                        <p className="text-sm font-medium text-blue-600 mt-2">
                                            ⭐ Puntaje Máximo: {rubrica.puntajeMaximo}
                                        </p>

                                        <div className="mt-4">
                                            <h4 className="text-sm font-semibold text-[#0A2E5C] mb-2">Criterios:</h4>
                                            <ul className="list-disc list-inside text-sm text-gray-800 space-y-1">
                                                {rubrica.criterios.map((c: any, i: number) => (
                                                    <li key={i}>
                                                        <strong>{c.nombre}</strong>: {c.descripcion} ({c.puntajeMaximo}{" "}
                                                        pts)
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        <div className="mt-4 flex gap-2">
                                            <button
                                                onClick={() => {
                                                    if (rubrica.nombre.toLowerCase() === "default") return;
                                                    setRubricaAEditar(rubrica);
                                                    setNuevaRubrica({
                                                        nombre: rubrica.nombre,
                                                        descripcion: rubrica.descripcion,
                                                        puntajeMaximo: rubrica.puntajeMaximo,
                                                        criterios: rubrica.criterios.map((c: any) => ({
                                                            nombre: c.nombre,
                                                            descripcion: c.descripcion,
                                                            puntajeMaximo: c.puntajeMaximo,
                                                        })),
                                                    });
                                                    setMostrarModalRubrica(true);
                                                }}
                                                disabled={rubrica.nombre.toLowerCase() === "default"}
                                                className={`flex-1 px-4 py-2 rounded text-sm font-medium ${
                                                    rubrica.nombre.toLowerCase() === "default"
                                                        ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                                                        : "bg-yellow-400 hover:bg-yellow-500 text-white"
                                                }`}
                                            >
                                                ✏️ Editar
                                            </button>

                                            <button
                                                onClick={() => {
                                                    setRubricaAEditar(null);
                                                    setNuevaRubrica({
                                                        nombre: "",
                                                        descripcion: "",
                                                        puntajeMaximo: 0,
                                                        criterios: [{nombre: "", descripcion: "", puntajeMaximo: 0}],
                                                    });
                                                    setMostrarModalRubrica(true);
                                                }}
                                                className="flex-1 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded text-sm"
                                            >
                                                ➕ Crear
                                            </button>
                                        </div>
                                    </div>
                                );
                            })()}

                            <button
                                className="text-2xl bg-gray-200 rounded-full px-3 py-1 hover:bg-gray-300"
                                onClick={() =>
                                    setIndiceRubricaActual((prev) => (prev < rubricas.length - 1 ? prev + 1 : 0))
                                }
                            >
                                ➡
                            </button>
                        </div>
                    </>
                )}

                {/* Tabla + Perfil */}
                <div className="flex gap-8 items-start">
                    {/* Tabla */}
                    <div className="w-[60%]">
                        {loading ? (
                            <p>Cargando Convocatorias...</p>
                        ) : (
                            <>
                                {/* Encabezado tipo grid */}
                                <div className="grid grid-cols-8 bg-[#E5F2FA] text-[#0A2E5C] font-semibold py-2 px-4 rounded">
                                    <span>Nombre</span>
                                    <span>ID</span>
                                    <span>Emisor</span>
                                    <span>Inscritos</span>
                                    <span>Máx. jueces</span>
                                    <span>Rúbrica</span>
                                    <span>Acciones</span>
                                </div>

                                {/* Lista de convocatorias zzz */}
                                {convocatoriasFiltradas.map((convocatoria) => (
                                    <div
                                        key={convocatoria.id}
                                        className="grid grid-cols-7 bg-white px-4 py-3 rounded shadow-sm hover:bg-[#f1f9ff] cursor-pointer"
                                        onClick={async () => {
                                            setSelectedConvocatoria(convocatoria);
                                            console.log("Convocatoria seleccionada:", convocatoria);
                                            setMostrarUsuarios(false);
                                            handleSeleccionarConvocatoria(convocatoria);
                                            try {
                                                const res = await fetch(
                                                    `http://localhost:8080/api/convocatorias/${convocatoria.id}/inscritos`,
                                                    {
                                                        headers: {
                                                            Authorization: `Bearer ${localStorage.getItem("token")}`,
                                                        },
                                                    }
                                                );
                                                const data = await res.json();
                                                setUsuariosInscritos(data);
                                            } catch (e) {
                                                console.error("❌ Error al obtener usuarios inscritos");
                                                setUsuariosInscritos([]);
                                            }
                                        }}
                                    >
                                        <span>{convocatoria.nombre}</span>
                                        <span>{convocatoria.id}</span>
                                        <span>{convocatoria.emisor}</span>
                                        <span>{inscritosPorConvocatoria[convocatoria.id] ?? "Cargando..."}</span>
                                        <span>{convocatoria.maximoJueces ?? "-"}</span>
                                        <span>{convocatoria.rubrica?.nombre ?? "Default"}</span>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setModoEdicion(true);
                                                    setFaseSeleccionada(convocatoria.faseTipoId || null);
                                                    setNuevaConvocatoria({
                                                        ...convocatoria,
                                                        archivoPdfUrl: convocatoria.archivoPdfUrl,
                                                    });
                                                    if (convocatoria.archivoPdfUrl) {
                                                        setVistaPreviaPDF(convocatoria.archivoPdfUrl);
                                                    }
                                                    setArchivoPDF(null);
                                                    setMensajeError("");
                                                    setMostrarModalAgregar(true);

                                                    if (convocatoria.fechaPublicacion)
                                                        setFechaPublicacion(new Date(convocatoria.fechaPublicacion));
                                                    if (convocatoria.fechaAperturaRegistro)
                                                        setFechaAperturaRegistro(
                                                            new Date(convocatoria.fechaAperturaRegistro)
                                                        );
                                                    if (convocatoria.fechaCierreRegistro)
                                                        setFechaCierreRegistro(
                                                            new Date(convocatoria.fechaCierreRegistro)
                                                        );
                                                    if (convocatoria.fechaInicioFase)
                                                        setFechaInicioFase(new Date(convocatoria.fechaInicioFase));
                                                    if (convocatoria.fechaCierreFase)
                                                        setFechaCierreFase(new Date(convocatoria.fechaCierreFase));
                                                    if (convocatoria.fechaInicioEvaluacion)
                                                        setFechaInicioEvaluacion(
                                                            new Date(convocatoria.fechaInicioEvaluacion)
                                                        );
                                                    if (convocatoria.fechaCierreEvaluacion)
                                                        setFechaCierreEvaluacion(
                                                            new Date(convocatoria.fechaCierreEvaluacion)
                                                        );
                                                    if (convocatoria.fechaPublicacionResultados)
                                                        setFechaPublicacionResultados(
                                                            new Date(convocatoria.fechaPublicacionResultados)
                                                        );
                                                    if (convocatoria.fechaCierreOficial)
                                                        setFechaCierreOficial(
                                                            new Date(convocatoria.fechaCierreOficial)
                                                        );
                                                }}
                                            >
                                                <Pencil size={16} className="text-blue-600" />
                                            </button>

                                            {/* Botón Eliminar */}
                                            <button
                                                onClick={async (e) => {
                                                    e.stopPropagation();
                                                    const confirmar = confirm(`¿Eliminar "${convocatoria.nombre}"?`);
                                                    if (!confirmar) return;

                                                    try {
                                                        const res = await fetch(
                                                            `http://localhost:8080/api/convocatorias/${convocatoria.id}`,
                                                            {
                                                                method: "DELETE",
                                                            }
                                                        );
                                                        if (res.ok) {
                                                            if (selectedConvocatoria?.id === convocatoria.id) {
                                                                setSelectedConvocatoria(null);
                                                            }
                                                            await fetchConvocatorias();
                                                        } else {
                                                            setModalInfo({
                                                                mostrar: true,
                                                                titulo: "Error al eliminar",
                                                                descripcion:
                                                                    "No se pudo eliminar el elemento. Intenta nuevamente más tarde.",
                                                            });
                                                        }
                                                    } catch (err) {
                                                        console.error("❌ Error de red al eliminar", err);
                                                    }
                                                }}
                                            >
                                                <Trash2 size={16} className="text-red-600" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </>
                        )}
                    </div>
                    {mostrarModalRubrica && (
                        <div className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm flex justify-center items-center z-50">
                            <div className="bg-white p-6 rounded-md shadow-lg w-full max-w-xl">
                                <h2 className="text-xl font-semibold mb-4">
                                    {rubricaAEditar ? "Editar Rúbrica" : "Crear Nueva Rúbrica"}
                                </h2>

                                <input
                                    type="text"
                                    placeholder="Nombre"
                                    className="w-full border px-3 py-2 rounded mb-3"
                                    value={nuevaRubrica.nombre}
                                    onChange={(e) => setNuevaRubrica({...nuevaRubrica, nombre: e.target.value})}
                                />

                                <textarea
                                    placeholder="Descripción"
                                    className="w-full border px-3 py-2 rounded mb-3"
                                    value={nuevaRubrica.descripcion}
                                    onChange={(e) =>
                                        setNuevaRubrica({
                                            ...nuevaRubrica,
                                            descripcion: e.target.value,
                                        })
                                    }
                                />

                                <input
                                    type="number"
                                    placeholder="Puntaje Máximo"
                                    className="w-full border px-3 py-2 rounded mb-4"
                                    value={nuevaRubrica.puntajeMaximo ?? ""}
                                    onChange={(e) =>
                                        setNuevaRubrica({
                                            ...nuevaRubrica,
                                            puntajeMaximo: parseInt(e.target.value) || 0,
                                        })
                                    }
                                />

                                <h4 className="font-semibold mb-2">Criterios:</h4>
                                {nuevaRubrica.criterios.map((c, i) => (
                                    <div key={i} className="mb-4 border border-gray-300 p-2 rounded">
                                        <input
                                            type="text"
                                            placeholder="Nombre del criterio"
                                            className="w-full border px-2 py-1 rounded mb-1"
                                            value={c.nombre}
                                            onChange={(e) => handleCriterioChange(i, "nombre", e.target.value)}
                                        />
                                        <input
                                            type="text"
                                            placeholder="Descripción"
                                            className="w-full border px-2 py-1 rounded mb-1"
                                            value={c.descripcion}
                                            onChange={(e) => handleCriterioChange(i, "descripcion", e.target.value)}
                                        />
                                        <input
                                            type="number"
                                            placeholder="Puntaje Máximo"
                                            className="w-full border px-2 py-1 rounded"
                                            value={c.puntajeMaximo}
                                            onChange={(e) =>
                                                handleCriterioChange(i, "puntajeMaximo", parseInt(e.target.value))
                                            }
                                        />
                                    </div>
                                ))}

                                <button
                                    className="bg-gray-200 text-sm text-gray-800 px-3 py-1 rounded hover:bg-gray-300 mb-4"
                                    onClick={() =>
                                        setNuevaRubrica({
                                            ...nuevaRubrica,
                                            criterios: [
                                                ...nuevaRubrica.criterios,
                                                {nombre: "", descripcion: "", puntajeMaximo: 0},
                                            ],
                                        })
                                    }
                                >
                                    ➕ Agregar criterio
                                </button>

                                <div className="flex justify-end gap-3">
                                    <button
                                        className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400"
                                        onClick={() => {
                                            setMostrarModalRubrica(false);
                                            setRubricaAEditar(null);
                                        }}
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                                        onClick={async () => {
                                            const url = rubricaAEditar
                                                ? `http://localhost:8080/api/rubricas/${rubricaAEditar.id}`
                                                : "http://localhost:8080/api/rubricas";
                                            const method = rubricaAEditar ? "PUT" : "POST";

                                            const res = await fetch(url, {
                                                method,
                                                headers: {"Content-Type": "application/json"},
                                                body: JSON.stringify(nuevaRubrica),
                                            });

                                            if (res.ok) {
                                                setModalInfo({
                                                    mostrar: true,
                                                    titulo: rubricaAEditar ? "Rúbrica actualizada" : "Rúbrica creada",
                                                    descripcion: rubricaAEditar
                                                        ? "La rúbrica ha sido actualizada correctamente."
                                                        : "La rúbrica ha sido creada exitosamente.",
                                                });

                                                setMostrarModalRubrica(false);
                                                setRubricaAEditar(null);
                                                setNuevaRubrica({
                                                    nombre: "",
                                                    descripcion: "",
                                                    puntajeMaximo: 0,
                                                    criterios: [{nombre: "", descripcion: "", puntajeMaximo: 0}],
                                                });
                                                await fetchConvocatorias(); // o fetchRubricas si tienes función separada
                                            } else {
                                                setModalInfo({
                                                    mostrar: true,
                                                    titulo: "Error al guardar la rúbrica",
                                                    descripcion:
                                                        "Ocurrió un problema al intentar guardar la rúbrica. Intenta nuevamente.",
                                                });
                                            }
                                        }}
                                    >
                                        Guardar
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

          {/* Perfil lateral */}
          {selectedConvocatoria && (
            <div className="w-[40%] max-h-[calc(100vh-100px)] overflow-y-auto">
              <h3 className="text-2xl font-bold text-[#0A2E5C] mb-4">
                Detalles de la Convocatoria
              </h3>

              {/* INFORMACIÓN GENERAL */}
              {/* FASE ACTUAL CON DISEÑO DESTACADO */}
              <div
                className={`border-l-4 ${faseInfo.color} p-4 rounded-xl shadow-sm mb-6`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-sm font-semibold">Fase actual</span>
                    <h2 className="text-lg font-bold">{faseInfo.texto}</h2>
                  </div>
                  {selectedConvocatoria.faseTipoId !== 7 && (
                    <button
                      onClick={avanzarFase}
                      className={`px-5 py-2 text-sm rounded-lg shadow font-medium transition cursor-pointer ${getBotonColor(
                        selectedConvocatoria.faseTipoId
                      )}`}
                    >
                      Forzar avance de fase
                    </button>
                  )}
                </div>
              </div>

              {/* INFORMACIÓN GENERAL CON ICONOS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-700">
                <div className="flex items-start gap-2">
                  <Tag className="w-4 h-4 mt-[2px]" />
                  <div>
                    <strong>Nombre:</strong> {selectedConvocatoria.nombre}
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Tag className="w-4 h-4 mt-[2px]" />
                  <div>
                    <strong>ID:</strong> {selectedConvocatoria.id}
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <User className="w-4 h-4 mt-[2px]" />
                  <div>
                    <strong>Emisor:</strong> {selectedConvocatoria.emisor}
                  </div>
                </div>

                {selectedConvocatoria.area && (
                  <div className="flex items-start gap-2">
                    <Layers className="w-4 h-4 mt-[2px]" />
                    <div>
                      <strong>Área:</strong>{" "}
                      {selectedConvocatoria.area.trim() || "Sin categoría"}
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-2">
                  <Calendar className="w-4 h-4 mt-[2px]" />
                  <div>
                    <strong>Fechas:</strong>{" "}
                    {selectedConvocatoria.fechaPublicacion} –{" "}
                    {selectedConvocatoria.fechaCierreOficial}
                  </div>
                </div>

                {selectedConvocatoria.anioEdicion && (
                  <div className="flex items-start gap-2">
                    <Calendar className="w-4 h-4 mt-[2px]" />
                    <div>
                      <strong>Año de edición:</strong>{" "}
                      {selectedConvocatoria.anioEdicion}
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-2">
                  <Eye className="w-4 h-4 mt-[2px]" />
                  <div>
                    <strong>Estado:</strong>{" "}
                    {calcularEstadoConvocatoria(selectedConvocatoria)}
                  </div>
                </div>

                <div className="flex items-start gap-2 col-span-2">
                  <Users className="w-4 h-4 mt-[2px]" />
                  <div>
                    <strong>Total inscritos:</strong>{" "}
                    {inscritosPorConvocatoria[selectedConvocatoria.id] ??
                      "Cargando..."}
                  </div>
                </div>

                {selectedConvocatoria.institucionOrganizadora && (
                  <div className="flex items-start gap-2 col-span-2">
                    <FileText className="w-4 h-4 mt-[2px]" />
                    <div>
                      <strong>Institución organizadora:</strong>{" "}
                      {selectedConvocatoria.institucionOrganizadora}
                    </div>
                  </div>
                )}

                {selectedConvocatoria.modalidad && (
                  <div className="flex items-start gap-2">
                    <Users className="w-4 h-4 mt-[2px]" />
                    <div>
                      <strong>Modalidad:</strong>{" "}
                      {selectedConvocatoria.modalidad === "individual"
                        ? "Individual"
                        : "Por equipos"}
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-2 col-span-2">
                  <FileText className="w-4 h-4 mt-[2px]" />
                  <div>
                    <strong>Rúbrica de evaluación asociada:</strong>{" "}
                    {selectedConvocatoria.rubrica?.nombre ||
                      "Sin rúbrica o no cargada"}
                  </div>
                </div>

                {selectedConvocatoria.maximoIntegrantes !== undefined && (
                  <div className="flex items-start gap-2">
                    <Users className="w-4 h-4 mt-[2px]" />
                    <div>
                      <strong>Máximo de integrantes:</strong>{" "}
                      {selectedConvocatoria.maximoIntegrantes}
                    </div>
                  </div>
                )}

                {selectedConvocatoria.maximoJueces !== undefined && (
                  <div className="flex items-start gap-2">
                    <Users className="w-4 h-4 mt-[2px]" />
                    <div>
                      <strong>Jueces requeridos:</strong>{" "}
                      {selectedConvocatoria.maximoJueces}
                    </div>
                  </div>
                )}

                {selectedConvocatoria.aclaracionesModalidad && (
                  <div className="flex items-start gap-2 col-span-2">
                    <FileText className="w-4 h-4 mt-[2px]" />
                    <div>
                      <strong>Aclaraciones sobre la modalidad:</strong>{" "}
                      {selectedConvocatoria.aclaracionesModalidad}
                    </div>
                  </div>
                )}

                {selectedConvocatoria.descripcion && (
                  <div className="flex items-start gap-2 col-span-2">
                    <FileText className="w-4 h-4 mt-[2px]" />
                    <div>
                      <strong>Descripción:</strong>{" "}
                      {selectedConvocatoria.descripcion}
                    </div>
                  </div>
                )}

                {(selectedConvocatoria.correoContacto ||
                  selectedConvocatoria.telefonoContacto) && (
                  <div className="col-span-2 mt-4">
                    <h4 className="font-semibold text-[#0A2E5C] mb-2">
                      📞 Contacto
                    </h4>
                    {selectedConvocatoria.correoContacto && (
                      <p className="flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        <strong>Correo:</strong>{" "}
                        {selectedConvocatoria.correoContacto}
                      </p>
                    )}
                    {selectedConvocatoria.telefonoContacto && (
                      <p className="flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        <strong>Teléfono:</strong>{" "}
                        {selectedConvocatoria.telefonoContacto}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* FECHAS ADICIONALES */}
              {(selectedConvocatoria.fechaPublicacion ||
                selectedConvocatoria.fechaAperturaRegistro ||
                selectedConvocatoria.fechaCierreRegistro ||
                selectedConvocatoria.fechaInicioFase ||
                selectedConvocatoria.fechaCierreFase ||
                selectedConvocatoria.fechaInicioEvaluacion ||
                selectedConvocatoria.fechaCierreEvaluacion ||
                selectedConvocatoria.fechaPublicacionResultados ||
                selectedConvocatoria.fechaCierreOficial) && (
                <div className="col-span-2 mt-6">
                  <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
                    <h4 className="text-xl font-bold text-[#0A2E5C] mb-4">
                      📅 Fechas de la convocatoria
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-6 text-sm text-gray-700">
                      {selectedConvocatoria.fechaPublicacion && (
                        <div className="flex items-start gap-2">
                          <span>📢</span>
                          <div>
                            <strong>Publicación:</strong>{" "}
                            {selectedConvocatoria.fechaPublicacion}
                          </div>
                        </div>
                      )}
                      {selectedConvocatoria.fechaAperturaRegistro && (
                        <div className="flex items-start gap-2">
                          <span>📝</span>
                          <div>
                            <strong>Apertura del Registro:</strong>{" "}
                            {selectedConvocatoria.fechaAperturaRegistro}
                          </div>
                        </div>
                      )}
                      {selectedConvocatoria.fechaCierreRegistro && (
                        <div className="flex items-start gap-2">
                          <span>🛑</span>
                          <div>
                            <strong>Cierre del Registro:</strong>{" "}
                            {selectedConvocatoria.fechaCierreRegistro}
                          </div>
                        </div>
                      )}
                      {selectedConvocatoria.fechaInicioFase && (
                        <div className="flex items-start gap-2">
                          <span>🚀</span>
                          <div>
                            <strong>Inicio de Fase:</strong>{" "}
                            {selectedConvocatoria.fechaInicioFase}
                          </div>
                        </div>
                      )}
                      {selectedConvocatoria.fechaCierreFase && (
                        <div className="flex items-start gap-2">
                          <span>🏁</span>
                          <div>
                            <strong>Cierre de Fase:</strong>{" "}
                            {selectedConvocatoria.fechaCierreFase}
                          </div>
                        </div>
                      )}
                      {selectedConvocatoria.fechaInicioEvaluacion && (
                        <div className="flex items-start gap-2">
                          <span>🔍</span>
                          <div>
                            <strong>Inicio de Evaluación:</strong>{" "}
                            {selectedConvocatoria.fechaInicioEvaluacion}
                          </div>
                        </div>
                      )}
                      {selectedConvocatoria.fechaCierreEvaluacion && (
                        <div className="flex items-start gap-2">
                          <span>✅</span>
                          <div>
                            <strong>Cierre de Evaluación:</strong>{" "}
                            {selectedConvocatoria.fechaCierreEvaluacion}
                          </div>
                        </div>
                      )}
                      {selectedConvocatoria.fechaPublicacionResultados && (
                        <div className="flex items-start gap-2">
                          <span>📄</span>
                          <div>
                            <strong>Publicación de Resultados:</strong>{" "}
                            {selectedConvocatoria.fechaPublicacionResultados}
                          </div>
                        </div>
                      )}
                      {selectedConvocatoria.fechaCierreOficial && (
                        <div className="flex items-start gap-2">
                          <span>📘</span>
                          <div>
                            <strong>Cierre Oficial:</strong>{" "}
                            {selectedConvocatoria.fechaCierreOficial}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* PDF */}
                    {selectedConvocatoria.archivoPdfUrl && (
                      <div className="mt-8 border-t pt-6">
                        <h4 className="font-semibold text-[#0A2E5C] mb-2">
                          📎 Archivo PDF
                        </h4>
                        <iframe
                          src={selectedConvocatoria.archivoPdfUrl}
                          title="PDF de convocatoria"
                          width="100%"
                          height="400px"
                          className="border rounded"
                        />
                        <a
                          href={selectedConvocatoria.archivoPdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 underline mt-2 inline-block"
                        >
                          Descargar PDF
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
          {modalConfirmacionVisible && (
            <div className="fixed inset-0 bg-[#0A2E5C]/10 backdrop-blur-sm z-50 flex items-center justify-center px-4">
              <div className="bg-white max-w-xl w-full p-8 rounded-3xl shadow-xl border-l-8 border-[#0A2E5C] text-center">
                <img
                  src="/success.svg"
                  alt="Confirmado"
                  className="w-12 h-12 mx-auto mb-4"
                />
                <h2 className="text-xl font-bold text-[#0A2E5C] mb-2">
                  La{" "}
                  {
                    getFaseTextoYColor(selectedConvocatoria.faseTipoId + 1)
                      .texto
                  }{" "}
                  de la convocatoria "
                  <strong>{selectedConvocatoria.nombre}</strong>" ha sido
                  establecida.
                </h2>

                <div className="mt-4 text-sm text-gray-700 text-left grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
                  <div>
                    <strong>Inicio de Fase:</strong>{" "}
                    {resumenFechas.fechaInicioFase}
                  </div>
                  <div>
                    <strong>Cierre de Fase:</strong>{" "}
                    {resumenFechas.fechaCierreFase}
                  </div>
                  <div>
                    <strong>Inicio de Evaluación:</strong>{" "}
                    {resumenFechas.fechaInicioEvaluacion}
                  </div>
                  <div>
                    <strong>Cierre de Evaluación:</strong>{" "}
                    {resumenFechas.fechaCierreEvaluacion}
                  </div>
                  <div>
                    <strong>Publicación de Resultados:</strong>{" "}
                    {resumenFechas.fechaPublicacionResultados}
                  </div>
                  <div>
                    <strong>Cierre Oficial:</strong>{" "}
                    {resumenFechas.fechaCierreOficial}
                  </div>
                </div>

                <button
                  onClick={() => setModalConfirmacionVisible(false)}
                  className="mt-6 bg-[#0A2E5C] hover:bg-[#083052] text-white px-6 py-2 rounded-lg shadow"
                >
                  Entendido
                </button>
              </div>
            </div>
          )}

          {modalVisible && (
            <div className="fixed inset-0 bg-[#0A2E5C]/10 backdrop-blur-sm z-50 flex items-center justify-center px-4">
              <div className="bg-white max-w-2xl w-full p-10 rounded-3xl shadow-xl border-l-8 border-[#0A2E5C] relative">
                <div className="flex flex-col items-center text-center">
                  <img
                    src="/icono-avance.svg"
                    alt="Avance de fase"
                    className="w-20 h-20 mb-6"
                  />

                  <h2 className="text-2xl font-bold text-[#0A2E5C] mb-4">
                    {modalTitulo}
                  </h2>

                  <div className="space-y-4 text-base text-gray-700 mb-8 w-full text-left">
                    {modalMensaje.map((msg, idx) => (
                      <div key={idx} className="flex items-start gap-3">
                        <div className="w-5 h-5 mt-[3px] text-[#0A2E5C]">
                          <svg fill="currentColor" viewBox="0 0 20 20">
                            <path d="M10 2a8 8 0 100 16 8 8 0 000-16zm.75 12h-1.5v-1.5h1.5V14zm0-3h-1.5V6h1.5v5z" />
                          </svg>
                        </div>
                        <p>{msg}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end gap-4 w-full mt-2">
                    <button
                      onClick={() => {
                        setModalVisible(false);
                        setCountdown(10);
                      }}
                      className="cursor-pointer px-5 py-2 text-sm text-gray-600 hover:underline"
                    >
                      Regresar
                    </button>

                    {!bloquearConfirmacion && (
                      <button
                        onClick={() => countdown === 0 && onConfirmAvance()}
                        disabled={countdown > 0}
                        className={`px-6 py-2 text-sm rounded-xl font-semibold transition shadow-md ${
                          countdown > 0
                            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                            : "bg-[#0A2E5C] hover:bg-[#083052] text-white cursor-pointer"
                        }`}
                      >
                        {countdown > 0
                          ? `Confirmar en ${countdown}s`
                          : "Confirmar avance"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {modalExito.visible && (
            <div className="fixed inset-0 bg-[#0A2E5C]/10 backdrop-blur-sm z-50 flex items-center justify-center px-4">
              <div className="bg-white max-w-xl w-full p-10 rounded-3xl shadow-xl border-l-8 border-[#0A2E5C] text-center">
                <img
                  src="/success.svg"
                  alt="Confirmado"
                  className="w-24 h-24 mx-auto mb-6"
                />
                <h2 className="text-2xl font-bold text-[#0A2E5C] mb-4">
                  Fase actualizada con éxito
                </h2>
                <p className="text-gray-700 text-base mb-8 max-w-lg mx-auto">
                  {modalExito.texto}
                </p>
                <button
                  onClick={() => {
                    setModalExito({ visible: false, texto: "" });

                    // ✅ Solo mostrar el modal de fechas si NO es fase final (4)
                    if ((selectedConvocatoria.faseTipoId ?? 0) < 3) {
                      setModalFechasVisible(true);
                    }
                  }}
                  className="bg-[#0A2E5C] hover:bg-[#083052] text-white px-6 py-2 text-sm rounded-lg shadow-md transition cursor-pointer"
                >
                  Entendido
                </button>
              </div>
            </div>
          )}
          {modalFechasVisible && (
            <div className="fixed inset-0 bg-[#0A2E5C]/10 backdrop-blur-sm z-50 flex items-center justify-center px-4">
              <div className="bg-white max-w-2xl w-full p-10 rounded-3xl shadow-xl border-l-8 border-[#0A2E5C]">
                <h2 className="text-2xl font-bold text-[#0A2E5C] mb-1 text-center">
                  Actualiza las fechas de la nueva fase
                </h2>
                <p className="text-center text-gray-500 mb-8">
                  {selectedConvocatoria.nombre} - Nuevas fechas para{" "}
                  {
                    getFaseTextoYColor(selectedConvocatoria.faseTipoId + 1)
                      .texto
                  }
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-gray-700 mb-6">
                  {[
                    ["fechaInicioFase", "Inicio de Fase"],
                    ["fechaCierreFase", "Cierre de Fase"],
                    ["fechaInicioEvaluacion", "Inicio de Evaluación"],
                    ["fechaCierreEvaluacion", "Cierre de Evaluación"],
                    ["fechaPublicacionResultados", "Publicación de Resultados"],
                    ["fechaCierreOficial", "Cierre Oficial"],
                  ].map(([campo, label]) => (
                    <div key={campo}>
                      <label className="font-medium">{label}</label>
                      <input
                        type="date"
                        value={fechasNuevaFase[campo]}
                        onChange={(e) =>
                          setFechasNuevaFase((prev) => ({
                            ...prev,
                            [campo]: e.target.value,
                          }))
                        }
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 mt-1"
                      />
                    </div>
                  ))}
                </div>

                <div className="flex justify-end gap-4">
                  <button
                    onClick={() => setModalFechasVisible(false)}
                    className="px-4 py-2 text-sm text-gray-600 hover:underline"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={guardarFechas}
                    className="bg-[#0A2E5C] hover:bg-[#083052] text-white px-6 py-2 text-sm rounded-lg shadow transition"
                  >
                    Guardar fechas
                  </button>
                </div>
              </div>
            </div>
          )}

          <ModalInfo
            mostrar={modalInfo.mostrar}
            titulo={modalInfo.titulo}
            descripcion={modalInfo.descripcion}
            onClose={() => setModalInfo({ ...modalInfo, mostrar: false })}
          />
          {mostrarModalAgregar && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
              <div className="bg-white rounded-lg shadow-2xl p-6 w-full max-w-3xl border border-gray-200 overflow-y-auto max-h-[90vh]">
                <h3 className="text-lg font-semibold text-[#0A2E5C] mb-4">
                  {modoEdicion
                    ? "Modificar Convocatoria"
                    : "Agregar Convocatoria"}
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <input
                    type="text"
                    placeholder="Nombre"
                    className="w-full border px-3 py-2 rounded col-span-2"
                    value={nuevaConvocatoria.nombre || ""}
                    onChange={(e) =>
                      setNuevaConvocatoria({
                        ...nuevaConvocatoria,
                        nombre: e.target.value,
                      })
                    }
                  />
                  <input
                    type="text"
                    placeholder="Emisor"
                    className="w-full border px-3 py-2 rounded col-span-2"
                    value={nuevaConvocatoria.emisor || ""}
                    onChange={(e) =>
                      setNuevaConvocatoria({
                        ...nuevaConvocatoria,
                        emisor: e.target.value,
                      })
                    }
                  />
                  <select
                    className="w-full border px-3 py-2 rounded col-span-2"
                    value={nuevaConvocatoria.modalidad || ""}
                    onChange={(e) => {
                      const nuevaModalidad = e.target.value;
                      setNuevaConvocatoria({
                        ...nuevaConvocatoria,
                        modalidad: nuevaModalidad,
                      });
                      setModalidadSeleccionada(nuevaModalidad.toLowerCase());
                    }}
                  >
                    <option value="">Selecciona una modalidad</option>
                    <option value="individual">Individual</option>
                    <option value="equipos">Equipos</option>
                  </select>
                  <select
                    className="w-full border px-3 py-2 rounded col-span-2"
                    value={faseSeleccionada || ""}
                    onChange={(e) =>
                      setFaseSeleccionada(Number(e.target.value))
                    }
                  >
                    <option value="">Selecciona una fase del evento</option>
                    {fasesDisponibles.map((fase) => (
                      <option key={fase.id} value={fase.id}>
                        {fase.nombre}
                      </option>
                    ))}
                  </select>

                                    <select
                                        className="w-full border px-3 py-2 rounded col-span-2"
                                        value={nuevaConvocatoria.area || ""}
                                        onChange={(e) =>
                                            setNuevaConvocatoria({
                                                ...nuevaConvocatoria,
                                                area: e.target.value,
                                            })
                                        }
                                    >
                                        <option value="" disabled>
                                            Selecciona tu especialidad
                                        </option>
                                        <option value="Ingeniería Biomédica">Ingeniería Biomédica</option>
                                        <option value="Ciencias de la Computación">Ciencias de la Computación</option>
                                        <option value="Ingeniería Eléctrica">Ingeniería Eléctrica</option>
                                        <option value="Inteligencia Artificial">Inteligencia Artificial</option>
                                        <option value="Educación">Educación</option>
                                        <option value="Medicina">Medicina</option>
                                        <option value="Matemáticas Aplicadas">Matemáticas Aplicadas</option>
                                        <option value="Física Médica">Física Médica</option>
                                    </select>

                  <select
                    className="w-full border px-3 py-2 rounded col-span-2"
                    value={nuevaConvocatoria.rubricaId || ""}
                    onChange={(e) =>
                      setNuevaConvocatoria({
                        ...nuevaConvocatoria,
                        rubricaId: parseInt(e.target.value),
                      })
                    }
                  >
                    <option value="">Selecciona una rúbrica</option>
                    {rubricas.map((rubrica) => (
                      <option key={rubrica.id} value={rubrica.id}>
                        {rubrica.nombre}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Estado"
                    className="w-full border px-3 py-2 rounded col-span-2"
                    value={nuevaConvocatoria.estado || ""}
                    onChange={(e) =>
                      setNuevaConvocatoria({
                        ...nuevaConvocatoria,
                        estado: e.target.value,
                      })
                    }
                  />
                  <input
                    type="number"
                    placeholder="Año de edición"
                    className="w-full border px-3 py-2 rounded col-span-2"
                    value={nuevaConvocatoria.anioEdicion || ""}
                    onChange={(e) =>
                      setNuevaConvocatoria({
                        ...nuevaConvocatoria,
                        anioEdicion: parseInt(e.target.value),
                      })
                    }
                  />
                  <textarea
                    placeholder="Descripción"
                    className="w-full border px-3 py-2 rounded col-span-2"
                    value={nuevaConvocatoria.descripcion || ""}
                    onChange={(e) =>
                      setNuevaConvocatoria({
                        ...nuevaConvocatoria,
                        descripcion: e.target.value,
                      })
                    }
                  />
                  <input
                    type="email"
                    placeholder="Correo de contacto"
                    className="w-full border px-3 py-2 rounded col-span-2"
                    value={nuevaConvocatoria.correoContacto || ""}
                    onChange={(e) =>
                      setNuevaConvocatoria({
                        ...nuevaConvocatoria,
                        correoContacto: e.target.value,
                      })
                    }
                  />
                  <input
                    type="text"
                    placeholder="Teléfono de contacto"
                    className="w-full border px-3 py-2 rounded col-span-2"
                    value={nuevaConvocatoria.telefonoContacto || ""}
                    onChange={(e) =>
                      setNuevaConvocatoria({
                        ...nuevaConvocatoria,
                        telefonoContacto: e.target.value,
                      })
                    }
                  />
                  <input
                    type="number"
                    placeholder="Máximo de integrantes"
                    className="w-full border px-3 py-2 rounded col-span-2"
                    value={nuevaConvocatoria.maximoIntegrantes || ""}
                    onChange={(e) =>
                      setNuevaConvocatoria({
                        ...nuevaConvocatoria,
                        maximoIntegrantes: parseInt(e.target.value),
                      })
                    }
                    disabled={modalidadSeleccionada !== "equipos"}
                  />
                  <input
                    type="number"
                    min={3}
                    max={5}
                    placeholder="Jueces Requeridos (3-5)"
                    className="w-full border px-3 py-2 rounded col-span-2"
                    value={nuevaConvocatoria.maximoJueces || ""}
                    onChange={(e) => {
                      const valor = parseInt(e.target.value);
                      if (valor >= 3 && valor <= 5) {
                        setMensajeError(""); // limpia el error si está dentro del rango
                        setNuevaConvocatoria({
                          ...nuevaConvocatoria,
                          maximoJueces: valor,
                        });
                      } else {
                        setMensajeError(
                          "El máximo de jueces debe ser entre 3 y 5."
                        );
                        setNuevaConvocatoria({
                          ...nuevaConvocatoria,
                          maximoJueces: undefined,
                        });
                      }
                    }}
                  />
                  <textarea
                    placeholder="Aclaraciones sobre la modalidad"
                    className="w-full border px-3 py-2 rounded col-span-2"
                    value={nuevaConvocatoria.aclaracionesModalidad || ""}
                    onChange={(e) =>
                      setNuevaConvocatoria({
                        ...nuevaConvocatoria,
                        aclaracionesModalidad: e.target.value,
                      })
                    }
                  />
                </div>
                <h4 className="text-sm font-semibold text-[#0A2E5C] col-span-2 mt-4">
                  Fechas Adicionales
                </h4>

                                <div className="grid grid-cols-2 gap-4 col-span-2 mt-2">
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">Fecha de Publicación</label>
                                        <DatePicker
                                            selected={fechaPublicacion}
                                            onChange={setFechaPublicacion}
                                            className="w-full border px-3 py-2 rounded"
                                            dateFormat="dd/MM/yyyy"
                                            placeholderText="dd/mm/aaaa"
                                            minDate={fechaPublicacion || new Date()}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">
                                            Fecha de Apertura del Registro
                                        </label>
                                        <DatePicker
                                            selected={fechaAperturaRegistro}
                                            onChange={setFechaAperturaRegistro}
                                            className="w-full border px-3 py-2 rounded"
                                            dateFormat="dd/MM/yyyy"
                                            placeholderText="dd/mm/aaaa"
                                            minDate={fechaPublicacion || new Date()}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">
                                            Fecha de Cierre del Registro
                                        </label>
                                        <DatePicker
                                            selected={fechaCierreRegistro}
                                            onChange={setFechaCierreRegistro}
                                            className="w-full border px-3 py-2 rounded"
                                            dateFormat="dd/MM/yyyy"
                                            placeholderText="dd/mm/aaaa"
                                            minDate={fechaAperturaRegistro || new Date()}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">
                                            Fecha de Inicio de Fase
                                        </label>
                                        <DatePicker
                                            selected={fechaInicioFase}
                                            onChange={setFechaInicioFase}
                                            className="w-full border px-3 py-2 rounded"
                                            dateFormat="dd/MM/yyyy"
                                            placeholderText="dd/mm/aaaa"
                                            minDate={fechaPublicacion || new Date()}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">
                                            Fecha de Cierre de Fase
                                        </label>
                                        <DatePicker
                                            selected={fechaCierreFase}
                                            onChange={setFechaCierreFase}
                                            className="w-full border px-3 py-2 rounded"
                                            dateFormat="dd/MM/yyyy"
                                            placeholderText="dd/mm/aaaa"
                                            minDate={fechaInicioFase || new Date()}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">
                                            Fecha de Inicio de Evaluación
                                        </label>
                                        <DatePicker
                                            selected={fechaInicioEvaluacion}
                                            onChange={setFechaInicioEvaluacion}
                                            className="w-full border px-3 py-2 rounded"
                                            dateFormat="dd/MM/yyyy"
                                            placeholderText="dd/mm/aaaa"
                                            minDate={fechaPublicacion || new Date()}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">
                                            Fecha de Cierre de Evaluación
                                        </label>
                                        <DatePicker
                                            selected={fechaCierreEvaluacion}
                                            onChange={setFechaCierreEvaluacion}
                                            className="w-full border px-3 py-2 rounded"
                                            dateFormat="dd/MM/yyyy"
                                            placeholderText="dd/mm/aaaa"
                                            minDate={fechaInicioEvaluacion || new Date()}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">
                                            Fecha de Publicación de Resultados
                                        </label>
                                        <DatePicker
                                            selected={fechaPublicacionResultados}
                                            onChange={setFechaPublicacionResultados}
                                            className="w-full border px-3 py-2 rounded"
                                            dateFormat="dd/MM/yyyy"
                                            placeholderText="dd/mm/aaaa"
                                            minDate={fechaPublicacion || new Date()}
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-xs text-gray-500 mb-1">
                                            Fecha de Cierre Oficial
                                        </label>
                                        <DatePicker
                                            selected={fechaCierreOficial}
                                            onChange={setFechaCierreOficial}
                                            className="w-full border px-3 py-2 rounded w-full"
                                            dateFormat="dd/MM/yyyy"
                                            placeholderText="dd/mm/aaaa"
                                            minDate={fechaPublicacion || new Date()}
                                        />
                                    </div>
                                </div>
                                <div className="col-span-2 mt-4">
                                    <label className="block text-sm text-gray-600 font-medium mb-1">
                                        Archivo PDF de la Convocatoria
                                    </label>
                                    <input
                                        type="file"
                                        accept="application/pdf"
                                        className="w-full border px-3 py-2 rounded"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                                const maxSizeInBytes = 5 * 1024 * 1024; // 5 MB
                                                if (file.size > maxSizeInBytes) {
                                                    setMensajeError(
                                                        "❌ El archivo es demasiado grande. Solo se permiten archivos menores a 5MB."
                                                    );
                                                    setArchivoPDF(null);
                                                    setVistaPreviaPDF(null);
                                                    return;
                                                }
                                                setArchivoPDF(file);
                                                setVistaPreviaPDF(URL.createObjectURL(file));
                                                setMensajeError(""); // Limpiar error si todo está bien
                                            }
                                        }}
                                    />
                                    {vistaPreviaPDF && (
                                        <div className="mt-2">
                                            <embed
                                                src={vistaPreviaPDF}
                                                type="application/pdf"
                                                width="100%"
                                                height="400px"
                                                className="rounded border"
                                            />
                                        </div>
                                    )}
                                </div>

                                <div className="col-span-2 mt-4">
                                    <label className="block text-sm text-gray-600 font-medium mb-1">
                                        Banner de la Convocatoria
                                    </label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="w-full border px-3 py-2 rounded"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                                setNuevaConvocatoria((prev) => ({
                                                    ...prev,
                                                    bannerFile: file,
                                                    bannerPreview: URL.createObjectURL(file),
                                                }));
                                                setMensajeError("");
                                            }
                                        }}
                                    />
                                    {/* Vista previa del banner si se seleccionó uno nuevo */}
                                    {nuevaConvocatoria.bannerPreview && (
                                        <img
                                            src={nuevaConvocatoria.bannerPreview}
                                            alt="Vista previa del banner"
                                            className="mt-2 rounded border max-h-52 object-contain"
                                        />
                                    )}
                                    {/* Banner actual si está en modo edición y no seleccionaste uno nuevo */}
                                    {!nuevaConvocatoria.bannerPreview && modoEdicion && nuevaConvocatoria.imagenUrl && (
                                        <img
                                            src={nuevaConvocatoria.imagenUrl}
                                            alt="Banner actual"
                                            className="mt-2 rounded border max-h-52 object-contain"
                                        />
                                    )}
                                </div>

                                {mensajeError && <p className="text-red-600 text-sm mt-2">{mensajeError}</p>}
                                <div className="flex justify-end gap-2 mt-6">
                                    <button
                                        onClick={() => {
                                            setMostrarModalAgregar(false);
                                            setModoEdicion(false);
                                        }}
                                        className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        className="px-4 py-2 bg-[#4FA2D4] text-white rounded hover:bg-[#3b90c3]"
                                        onClick={async () => {
                                            // Validaciones normales
                                            if (!nuevaConvocatoria.nombre || !nuevaConvocatoria.emisor) {
                                                setMensajeError("❌ Nombre y Emisor son obligatorios");
                                                return;
                                            }
                                            if (!fechaPublicacion || !fechaCierreOficial) {
                                                setMensajeError("❌ Las fechas son obligatorias");
                                                return;
                                            }
                                            if (
                                                nuevaConvocatoria.maximoJueces === undefined ||
                                                nuevaConvocatoria.maximoJueces < 3 ||
                                                nuevaConvocatoria.maximoJueces > 5
                                            ) {
                                                setMensajeError("❌ El número de jueces debe estar entre 3 y 5.");
                                                return;
                                            }
                                            if (!validarFechas()) return;

                                            try {
                                                // 1. Subir banner a Supabase si hay
                                                let bannerUrl = nuevaConvocatoria.imagenUrl || "";
                                                if (nuevaConvocatoria.bannerFile) {
                                                    const nombreUnico = `banner_${Date.now()}_${
                                                        nuevaConvocatoria.bannerFile.name
                                                    }`;
                                                    const {data, error} = await supabase.storage
                                                    .from("banners-convocatorias")
                                                    .upload(nombreUnico, nuevaConvocatoria.bannerFile, {upsert: false});

                                                    if (error) {
                                                        setMensajeError(
                                                            "❌ Error al subir el banner: " + error.message
                                                        );
                                                        return;
                                                    }

                                                    // Obtener la URL pública del archivo subido
                                                    const {data: publicUrlData} = supabase.storage
                                                    .from("banners-convocatorias")
                                                    .getPublicUrl(nombreUnico);
                                                    bannerUrl = publicUrlData.publicUrl;
                                                }

                                                // 2. Armar el JSON a enviar (incluyendo imagenUrl)
                                                const bodyToSend = {
                                                    ...nuevaConvocatoria,
                                                    area: nuevaConvocatoria.area,
                                                    rubricaId: nuevaConvocatoria.rubricaId,
                                                    maximoJueces: nuevaConvocatoria.maximoJueces,
                                                    fechaPublicacion: fechaPublicacion?.toISOString().split("T")[0],
                                                    fechaAperturaRegistro: fechaAperturaRegistro
                                                    ?.toISOString()
                                                    .split("T")[0],
                                                    fechaCierreRegistro: fechaCierreRegistro
                                                    ?.toISOString()
                                                    .split("T")[0],
                                                    fechaInicioFase: fechaInicioFase?.toISOString().split("T")[0],
                                                    fechaCierreFase: fechaCierreFase?.toISOString().split("T")[0],
                                                    fechaInicioEvaluacion: fechaInicioEvaluacion
                                                    ?.toISOString()
                                                    .split("T")[0],
                                                    fechaCierreEvaluacion: fechaCierreEvaluacion
                                                    ?.toISOString()
                                                    .split("T")[0],
                                                    fechaPublicacionResultados: fechaPublicacionResultados
                                                    ?.toISOString()
                                                    .split("T")[0],
                                                    fechaCierreOficial: fechaCierreOficial?.toISOString().split("T")[0],
                                                    faseTipoId: faseSeleccionada,
                                                    imagenUrl: bannerUrl, // <-- Aquí va la URL del banner
                                                };

                                                // 3. Prepara el FormData (igual que antes)
                                                const formData = new FormData();
                                                formData.append(
                                                    "datos",
                                                    new Blob([JSON.stringify(bodyToSend)], {type: "application/json"})
                                                );
                                                if (archivoPDF) {
                                                    formData.append("archivo", archivoPDF);
                                                }

                                                const url = modoEdicion
                                                    ? `http://localhost:8080/api/convocatorias/${nuevaConvocatoria.id}`
                                                    : "http://localhost:8080/api/convocatorias";
                                                const method = modoEdicion ? "PUT" : "POST";

                                                const res = await fetch(url, {
                                                    method,
                                                    body: formData,
                                                });

                                                if (res.ok) {
                                                    setMostrarModalAgregar(false);
                                                    setModoEdicion(false);
                                                    setSelectedConvocatoria(null);
                                                    setArchivoPDF(null);
                                                    setMensajeError("");
                                                    await fetchConvocatorias();
                                                    setModalInfo({
                                                        mostrar: true,
                                                        titulo: modoEdicion
                                                            ? "Convocatoria actualizada"
                                                            : "Convocatoria creada",
                                                        descripcion: modoEdicion
                                                            ? "La convocatoria se actualizó correctamente."
                                                            : "La convocatoria ha sido creada exitosamente.",
                                                    });
                                                } else {
                                                    const text = await res.text();
                                                    setMensajeError("❌ " + text);
                                                }
                                            } catch (err) {
                                                setMensajeError("❌ Error de red");
                                            }
                                        }}
                                    >
                                        {modoEdicion ? "Guardar cambios" : "Crear"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
