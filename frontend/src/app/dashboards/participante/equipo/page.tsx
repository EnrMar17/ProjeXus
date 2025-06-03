"use client";
import {useEffect, useState, useRef} from "react";
import {useRouter} from "next/navigation";
import {
    Home,
    Users,
    FileText,
    ClipboardList,
    UserCircle,
    Bell,
    Mail,
    Phone,
    Trash2,
    Upload,
    UserPlus,
    CheckCircle,
    LogIn,
    FilePlus,
} from "lucide-react";
import {jwtDecode} from "jwt-decode";
import {DndContext, closestCenter, useSensor, useSensors, PointerSensor} from "@dnd-kit/core";

import {SortableContext, verticalListSortingStrategy, useSortable, arrayMove} from "@dnd-kit/sortable";
import {CSS} from "@dnd-kit/utilities";
import ModalInfo from "@/components/ui/ModalInfo";
import ModalConfirm from "@/components/ui/ModalConfirm";

interface UsuarioInfo {
    correo: string;
    rol: string;
    nombres: string;
    apellidoPaterno: string;
    apellidoMaterno: string;
    verificacionDosPasos: boolean;
    institucionId?: number;
}

interface Integrante {
    id: number;
    nombre: string;
    email: string;
    edad: number;
    sexo: string;
    apodo?: string;
    rol?: string;
    imagenUrl?: string;
}

export default function EquipoParticipante() {
    const router = useRouter();
    const [mostrarModal, setMostrarModal] = useState(false);
    const [tituloModal, setTituloModal] = useState("");
    const [descripcionModal, setDescripcionModal] = useState("");
    const [mensajeError, setMensajeError] = useState("");
    const [equipos, setEquipos] = useState<any[]>([]);
    const [equipoSeleccionado, setEquipoSeleccionado] = useState<any | null>(null);
    const [modalConfirmEliminar, setModalConfirmEliminar] = useState<{
        mostrar: boolean;
        integranteId: number | null;
    }>({mostrar: false, integranteId: null});
    const [modalInfo, setModalInfo] = useState({
        mostrar: false,
        titulo: "",
        descripcion: "",
    });
    const [modalConfirm, setModalConfirm] = useState({
        mostrar: false,
        equipoId: null,
        integranteId: null,
    });

    const mostrarModalInfo = (titulo: string, descripcion = "") => {
        setModalInfo({mostrar: true, titulo, descripcion});
    };

    const [activeTab, setActiveTab] = useState("Equipo");
    const [user, setUser] = useState<UsuarioInfo | null>(null);
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const [integrantes, setIntegrantes] = useState<Integrante[]>([]);
    const [seleccionado, setSeleccionado] = useState<Integrante | null>(null);
    const profileRef = useRef<HTMLDivElement>(null);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [nombreEquipo, setNombreEquipo] = useState("");
    const [institucion, setInstitucion] = useState("");
    const [area, setArea] = useState("");
    const [integrantesMax, setIntegrantesMax] = useState("");
    const [instituciones, setInstituciones] = useState<{id: number; nombre: string}[]>([]);
    const [nombreEquipoCreado, setNombreEquipoCreado] = useState("");
    const [codInvitacion, setCodInvitacion] = useState("");
    const [mostrarFormularioInvitacion, setMostrarFormularioInvitacion] = useState(false);
    const [mostrarFormularioUnirse, setMostrarFormularioUnirse] = useState(false);
    const [codigoUnirse, setCodigoUnirse] = useState("");
    const [idLider, setIdLider] = useState<number | null>(null);
    const [idUsuario, setIdUsuario] = useState<number | null>(null);
    const [proyectoId, setProyectoId] = useState<number | null>(null);
    const [editandoNombre, setEditandoNombre] = useState(false);
    const [nuevoNombreEquipo, setNuevoNombreEquipo] = useState(nombreEquipoCreado);
    const [proyectosUsuario, setProyectosUsuario] = useState<any[]>([]);
    const [proyectoSeleccionado, setProyectoSeleccionado] = useState<any | null>(null);
    const [maxIntegrantesPosibles, setMaxIntegrantesPosibles] = useState<number>(4);
    const [equipoId, setEquipoId] = useState<number | null>(null);
    const [maximoIntegrantes, setMaximoIntegrantes] = useState(4);
    const institucionNombre = instituciones.find((inst) => inst.id === user?.institucionId)?.nombre || "";
    const [modalInvitarAbierto, setModalInvitarAbierto] = useState(false);
    const [equipoAInvitar, setEquipoAInvitar] = useState<any | null>(null);
    const [correoInvitado, setCorreoInvitado] = useState("");
    const [modalTransferirLiderAbierto, setModalTransferirLiderAbierto] = useState(false);
    const [integranteSeleccionado, setIntegranteSeleccionado] = useState(null);
    const [equipoTransferencia, setEquipoTransferencia] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            const decoded: any = jwtDecode(token);
            fetch(`http://localhost:8080/api/usuarios/perfil?correo=${decoded.sub}`)
            .then((res) => res.json())
            .then((data) => {
                setUser({
                    ...data,
                    institucionId: data.institucionId || data.institucion_id,
                });
                setIdUsuario(data.id);
            });
        }
    }, []);

    useEffect(() => {
        if (typeof window !== "undefined") {
            const valor = localStorage.getItem("maximoIntegrantesConvocatoria");
            setMaximoIntegrantes(valor ? parseInt(valor) : 4);
        }
    }, []);

    useEffect(() => {
        // Cargar proyectos del usuario, solo los que sean "equipos" y NO tengan equipo asignado
        const token = localStorage.getItem("token");
        if (!token) return;
        const decoded: any = jwtDecode(token);
        fetch(`http://localhost:8080/api/proyectos?correo=${decoded.sub}`)
        .then((res) => res.json())
        .then((data) => {
            const proyectosDisponibles = data.filter(
                (p: any) => (!p.equipo || p.equipo === null) && p.convocatoria && p.convocatoria.modalidad === "equipos"
            );
            setProyectosUsuario(proyectosDisponibles);
        })
        .catch((err) => console.error("Error al cargar proyectos del usuario", err));
    }, []);

    const abrirTransferirLiderModal = (equipo) => {
        setEquipoTransferencia(equipo);
        setIntegranteSeleccionado(null);
        setModalTransferirLiderAbierto(true);
    };

    const transferirLider = async () => {
        if (!integranteSeleccionado || !equipoTransferencia) {
            mostrarModalInfo("⚠️ Acción requerida", "Selecciona un integrante para transferir el liderazgo.");
            return;
        }

        try {
            const response = await fetch("http://localhost:8080/api/equipos/transferir-liderazgo", {
                method: "PUT",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({
                    equipoId: equipoTransferencia.id,
                    nuevoLiderId: integranteSeleccionado.id,
                    actualLiderId: idUsuario,
                }),
            });

            const text = await response.text();
            if (response.ok) {
                mostrarModalInfo("✅ Liderazgo transferido", "El nuevo líder ha sido asignado correctamente.");
                setModalTransferirLiderAbierto(false);
                cargarEquipos();
            } else {
                mostrarModalInfo("❌ Error al transferir", text || "Ocurrió un error desconocido.");
            }
        } catch (error) {
            mostrarModalInfo("❌ Error del servidor", "No se pudo completar la operación.");
        }
    };

    const handleCrearEquipoAdaptado = async () => {
        if (!proyectoSeleccionado) {
            mostrarModalInfo("⚠️ Proyecto requerido", "Selecciona un proyecto válido para continuar.");
            return;
        }

        const token = localStorage.getItem("token");
        if (!token || !user) return;

        try {
            const response = await fetch("http://localhost:8080/api/equipos", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({
                    proyectoId: proyectoSeleccionado.id,
                    nombreEquipo,
                    usuarioId: user.id,
                    institucionId: user.institucionId,
                    area: proyectoSeleccionado.convocatoria.area,
                    convocatoriaId: proyectoSeleccionado.convocatoria.id,
                }),
            });

            const text = await response.text();
            if (!response.ok) {
                mostrarModalInfo("❌ Error al crear equipo", text || "Ocurrió un error desconocido.");
                return;
            }

            mostrarModalInfo("✅ Equipo creado correctamente", "Tu equipo ha sido registrado con éxito.");
            setMostrarFormulario(false);
            cargarEquipos();
        } catch (error) {
            mostrarModalInfo("❌ Error del servidor", "No se pudo completar la operación.");
        }
    };

    const abandonarEquipoConfirmado = async () => {
        const {equipoId, integranteId} = modalConfirm;
        try {
            const response = await fetch("http://localhost:8080/api/equipos/abandonar", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({equipoId, integranteId}),
            });

            const text = await response.text();
            if (!response.ok) {
                mostrarModalInfo("❌ Error al abandonar", text || "Ocurrió un problema.");
                return;
            }

            mostrarModalInfo("✅ Saliste del equipo", "Has abandonado el equipo correctamente.");
            cargarEquipos();
        } catch (error) {
            mostrarModalInfo("❌ Error del servidor", "No se pudo procesar tu solicitud.");
        } finally {
            setModalConfirm({mostrar: false, equipoId: null, integranteId: null});
        }
    };

    const abandonarEquipo = (equipoId, integranteId) => {
        setModalConfirm({mostrar: true, equipoId, integranteId});
    };

    const cargarEquipos = async () => {
        const token = localStorage.getItem("token");
        if (!token) return;
        const decoded: any = jwtDecode(token);
        const usuarioId = decoded.id;
        try {
            const res = await fetch(`http://localhost:8080/api/equipos/usuario/${usuarioId}`);
            const equiposBackend = await res.json();
            // Carga integrantes para cada equipo
            for (let equipo of equiposBackend) {
                const ints = await fetch(`http://localhost:8080/api/equipos/${equipo.id}/integrantes`).then((r) =>
                    r.json()
                );
                equipo.integrantes = ints;
            }
            setEquipos(equiposBackend);
        } catch (error) {
            console.error("Error al cargar equipos:", error);
        }
    };

    useEffect(() => {
        cargarEquipos();
    }, []);

    useEffect(() => {
        fetch("http://localhost:8080/api/instituciones")
        .then((res) => res.json())
        .then((data) => setInstituciones(data))
        .catch((err) => console.error("Error al cargar instituciones:", err));
    }, []);

    const abrirModalEliminar = async () => {
        if (!equipoId) {
            setMensajeError("ID de equipo no válido.");
            return;
        }

        try {
            const res = await fetch(`http://localhost:8080/api/equipos/${equipoId}/puedeEliminar`);
            const text = await res.text();

            let puedeEliminar = false;
            try {
                const json = JSON.parse(text);
                puedeEliminar = json.puedeEliminar;
            } catch (e) {
                setMensajeError("Respuesta inesperada del servidor.");
                setMostrarModal(true);
                return;
            }

            if (!puedeEliminar) {
                setMensajeError("Este equipo tiene un proyecto asociado y no puede eliminarse.");
            } else {
                setMensajeError(""); // Limpia mensaje si se puede
            }

            setMostrarModal(true); // Abre el modal igual, con o sin mensaje
        } catch (e) {
            setMensajeError("Error al verificar si se puede eliminar.");
            setMostrarModal(true);
        }
    };

    const handleEliminarEquipo = async () => {
        if (!equipoId) {
            setMensajeError("ID de equipo no válido.");
            return;
        }

        try {
            // 1️⃣ Consultar si puede eliminarse
            const checkRes = await fetch(`http://localhost:8080/api/equipos/${equipoId}/puedeEliminar`);
            const checkText = await checkRes.text();

            let puedeEliminar;
            try {
                const checkData = JSON.parse(checkText);
                puedeEliminar = checkData.puedeEliminar;
            } catch (error) {
                console.error("Respuesta no válida del servidor:", checkText);
                setMensajeError("Respuesta inesperada del servidor.");
                return;
            }

            if (!puedeEliminar) {
                setMensajeError("No se puede eliminar este equipo porque ya tiene un proyecto asociado.");
                return;
            }

            // 2️⃣ Si sí se puede, ahora sí eliminar
            const deleteRes = await fetch(`http://localhost:8080/api/equipos/${equipoId}`, {
                method: "DELETE",
            });

            const text = await deleteRes.text();
            if (!deleteRes.ok) {
                throw new Error(text);
            }

            mostrarModalInfo("✅ Equipo eliminado", "El equipo ha sido eliminado correctamente.");
            window.location.reload();
        } catch (error: any) {
            console.error("Error real:", error.message);
            setMensajeError(error.message || "Error al eliminar el equipo.");
        }
    };

    const handleEliminarIntegrante = (integranteId: number) => {
        setModalConfirmEliminar({mostrar: true, integranteId});
    };

    const confirmarEliminarIntegrante = async () => {
        const integranteId = modalConfirmEliminar.integranteId;
        if (!integranteId) return;

        try {
            const response = await fetch(`http://localhost:8080/api/equipos/eliminar-integrante`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({equipoId: codInvitacion, integranteId}),
            });

            const text = await response.text();

            if (response.ok) {
                mostrarModalInfo("✅ Integrante eliminado", "El integrante fue eliminado correctamente.");
                obtenerEquipo();
            } else {
                mostrarModalInfo("❌ Error al eliminar", text || "Ocurrió un problema.");
            }
        } catch (error) {
            console.error("Error al eliminar integrante:", error);
            mostrarModalInfo("❌ Error del servidor", "No se pudo procesar tu solicitud.");
        } finally {
            setModalConfirmEliminar({mostrar: false, integranteId: null});
        }
    };

    const enviarInvitacion = async (codInvitacion) => {
        if (!correoInvitado) {
            mostrarModalInfo("⚠️ Campo vacío", "Ingresa un correo para enviar la invitación.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoInvitado)) {
            mostrarModalInfo("❌ Correo no válido", "Asegúrate de ingresar un correo electrónico válido.");
            return;
        }

        try {
            const response = await fetch("http://localhost:8080/api/correo/invitar", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    correo: correoInvitado,
                    codInvitacion: codInvitacion,
                }),
            });

            const text = await response.text();
            if (response.ok) {
                mostrarModalInfo("✅ Invitación enviada", "El correo fue enviado correctamente.");
                setCorreoInvitado("");
                setModalInvitarAbierto(false);
            } else {
                mostrarModalInfo("❌ Error al enviar", text || "No se pudo completar la operación.");
            }
        } catch (error) {
            console.error("Error:", error);
            mostrarModalInfo("❌ Error del servidor", "No se pudo contactar con el servidor.");
        }
    };

    const obtenerEquipo = async () => {
        const token = localStorage.getItem("token");
        if (!token) return;

        const decoded: any = jwtDecode(token);
        const usuarioId = decoded.id;

        try {
            const response = await fetch(`http://localhost:8080/api/usuarios/${usuarioId}/equipo`, {
                headers: {
                    "Content-Type": "application/json",
                },
            });

            const text = await response.text();

            if (!response.ok) {
                console.log("El usuario no pertenece a ningún equipo.");
                return;
            }

            let equipo;
            try {
                equipo = JSON.parse(text);
            } catch (error) {
                console.error("Respuesta del servidor no es JSON válido:", text);
                return;
            }

            setIdLider(equipo.liderId);
            setNombreEquipoCreado(equipo.nombre);
            setCodInvitacion(equipo.codInvitacion);
            setEquipoId(equipo.id); // ✅ GUÁRDALO AQUÍ
            await obtenerIntegrantes(equipo.id);
        } catch (error) {
            console.error("Error al obtener equipo:", error);
        }
    };

    const invitarIntegrante = async (equipoId, correo) => {
        if (!correo) {
            mostrarModalInfo("⚠️ Campo vacío", "Ingresa un correo válido para enviar la invitación.");
            return;
        }

        try {
            const response = await fetch("http://localhost:8080/api/equipos/invitar", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({
                    equipoId,
                    email: correo,
                    rol: "MIEMBRO",
                }),
            });

            const text = await response.text();
            if (!response.ok) {
                mostrarModalInfo("❌ Error al invitar", text || "No se pudo completar la operación.");
                return;
            }

            mostrarModalInfo("✅ Invitación enviada", "La invitación fue enviada correctamente.");
        } catch (error) {
            mostrarModalInfo("❌ Error del servidor", "No se pudo contactar con el servidor.");
        }
    };

    const expulsarIntegrante = async (equipoId, integranteId) => {
        const token = localStorage.getItem("token");
        if (!token || !user) return;
        if (!window.confirm("¿Seguro que deseas expulsar a este integrante?")) return;

        try {
            const response = await fetch("http://localhost:8080/api/equipos/expulsar-integrante", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({
                    equipoId,
                    integranteId,
                    liderId: user.id,
                }),
            });
            const text = await response.text();
            if (!response.ok) {
                setModalInfo({
                    mostrar: true,
                    titulo: "Error al expulsar",
                    descripcion: `No se pudo expulsar al integrante. Detalles: ${text}`,
                });
                return;
            }
            setModalInfo({
                mostrar: true,
                titulo: "Integrante expulsado",
                descripcion: "El integrante ha sido removido correctamente del equipo.",
            });
            cargarEquipos();
        } catch (error) {
            setModalInfo({
                mostrar: true,
                titulo: "Error del servidor",
                descripcion: "Ocurrió un problema inesperado al intentar expulsar al integrante. Intenta más tarde.",
            });
        }
    };

    const unirseAEquipo = async () => {
        if (!codigoUnirse) {
            setModalInfo({
                mostrar: true,
                titulo: "Código requerido",
                descripcion: "Por favor, ingresa un código de invitación para unirte al equipo.",
            });
            return;
        }
        const token = localStorage.getItem("token");
        if (!token || !user) return;

        try {
            const response = await fetch("http://localhost:8080/api/equipos/unirse", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({
                    usuarioId: user.id,
                    codInvitacion: codigoUnirse,
                }),
            });
            const text = await response.text();
            if (!response.ok) {
                setModalInfo({
                    mostrar: true,
                    titulo: "Error al unirse al equipo",
                    descripcion: `No se pudo completar la solicitud. Detalles: ${text}`,
                });
                return;
            }
            setModalInfo({
                mostrar: true,
                titulo: "Unido al equipo",
                descripcion: "Te has unido al equipo correctamente. Ya puedes colaborar con tus compañeros.",
            });
            setMostrarFormularioUnirse(false);
            cargarEquipos();
        } catch (error) {
            setModalInfo({
                mostrar: true,
                titulo: "Error del servidor",
                descripcion:
                    "No se pudo completar la acción debido a un problema en el servidor. Intenta de nuevo más tarde.",
            });
        }
    };

    const obtenerIntegrantes = async (equipoId: number) => {
        try {
            const response = await fetch(`http://localhost:8080/api/equipos/${equipoId}/integrantes`);
            const text = await response.text();

            console.log("Respuesta cruda del backend:", text);

            if (!response.ok) throw new Error(text);

            const data = JSON.parse(text); // aquí está fallando
            const formateados = data.map((u: any) => ({
                id: u.id,
                nombre: `${u.nombres} ${u.apellidoPaterno}`,
                email: u.correo,
                edad: 0,
                sexo: u.sexo || "",
                imagenUrl: u.imagenUrl || "",
                rol: u.rol || "",
            }));
            setIntegrantes(formateados);
        } catch (err) {
            console.error("Error al obtener integrantes:", err);
        }
    };

    const logout = () => {
        localStorage.removeItem("token");
        router.push("/login");
    };

    const handleNavigate = (tab: string, path: string) => {
        setActiveTab(tab);
        router.push(path);
    };

    const abrirModalInvitar = (equipo) => {
        setEquipoAInvitar(equipo);
        setCorreoInvitado(""); // Limpia el campo al abrir el modal
        setModalInvitarAbierto(true);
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

    useEffect(() => {
        // Si el usuario ya está seteado pero no tiene institucionId, hacemos fetch al backend
        if (user && !user.institucionId && idUsuario) {
            fetch(`http://localhost:8080/api/usuarios/${idUsuario}`)
            .then((res) => res.json())
            .then((data) => {
                if (data && data.institucionId) {
                    setUser((prev) => ({
                        ...prev!,
                        institucionId: data.institucionId,
                    }));
                }
            })
            .catch((err) => {
                console.error("Error trayendo institucionId:", err);
            });
        }
        console.log("USER ACTUAL:", user);
    }, [user, idUsuario]);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5,
            },
        })
    );

    function SortableRow({
        integrante,
        seleccionado,
        onSelect,
    }: {
        integrante: Integrante;
        seleccionado: Integrante | null;
        onSelect: (int: Integrante) => void;
    }) {
        const {attributes, listeners, setNodeRef, transform, transition, isDragging} = useSortable({id: integrante.id});

        const style = {
            transform: CSS.Transform.toString(transform),
            transition,
            opacity: isDragging ? 0.5 : 1,
        };

        return (
            <tr
                style={style}
                onClick={() => !isDragging && onSelect(integrante)}
                className={`${
                    seleccionado?.id === integrante.id ? "bg-blue-100" : isDragging ? "bg-gray-100" : "hover:bg-blue-50"
                } cursor-pointer`}
            >
                <td className="px-5 py-3 flex items-center gap-3">
                    <span
                        ref={setNodeRef}
                        {...attributes}
                        {...listeners}
                        className={`cursor-grab select-none text-gray-400 hover:text-gray-600 ${
                            isDragging ? "animate-bounce text-gray-700" : ""
                        }`}
                        title="Arrastrar para reordenar"
                    >
                        ☰
                    </span>
                    {integrante.nombre}
                    {integrante.id === idLider && <span className="ml-2 text-yellow-500 text-sm">👑</span>}
                </td>
                <td className="px-4 py-2">{integrante.email}</td>
                <td className="px-4 py-2">{integrante.edad}</td>
                <td className="px-4 py-2">{integrante.sexo}</td>
            </tr>
        );
    }

    return (
        <div className="min-h-screen flex font-sans">
            <aside className="fixed top-0 left-0 w-60 h-screen bg-[#0A2E5C] text-white flex flex-col py-6 px-4 z-50">
                <div className="flex flex-col items-center mb-6">
                    <img src="/logo.png" alt="Logo" className="w-14 mt-4 mb-2" />
                    <h1 className="text-lg font-bold">ProjeXus</h1>
                </div>

                <nav className="flex flex-col space-y-2">
                    <button
                        onClick={() => handleNavigate("Inicio", "/dashboards/participante")}
                        className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
                            activeTab === "Inicio" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <Home size={20} /> Inicio
                    </button>
                    <button
                        onClick={() => handleNavigate("Convocatorias", "/dashboards/participante/convocatorias")}
                        className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
                            activeTab === "Convocatorias" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <FilePlus size={20} /> Convocatorias
                    </button>
                    <button
                        onClick={() => handleNavigate("Proyecto", "/dashboards/participante/proyecto")}
                        className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
                            activeTab === "Proyecto" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <FileText size={20} /> Proyecto
                    </button>
                    <button
                        onClick={() => handleNavigate("Equipo", "/dashboards/participante/equipo")}
                        className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
                            activeTab === "Equipo" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <Users size={20} /> Equipo
                    </button>

                    <button
                        onClick={() => handleNavigate("Evaluaciones", "/dashboards/participante/evaluaciones")}
                        className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
                            activeTab === "Evaluaciones" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <CheckCircle size={20} /> Evaluaciones
                    </button>
                </nav>
            </aside>

            <main className="flex-1 p-10 relative ml-60">
                <div className="flex items-center justify-end gap-4 mb-6 relative" ref={profileRef}>
                    <button
                        onClick={() => setShowProfileMenu(!showProfileMenu)}
                        className="cursor-pointer bg-[#4FA2D4] text-white p-2 rounded-full hover:bg-[#3b90c3]"
                    >
                        <UserCircle size={24} />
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
                                    onClick={() => router.push("/perfil")}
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

                {equipos.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {equipos.map((equipo) => (
                            <div key={equipo.id} className="rounded-xl shadow-md bg-white p-6 border flex flex-col">
                                <div className="flex items-center gap-3 mb-2">
                                    <h2 className="text-xl font-bold">{equipo.nombre}</h2>
                                    {equipo.liderId === idUsuario && (
                                        <span className="ml-2 text-yellow-500 text-lg">👑 Líder</span>
                                    )}
                                    {equipo.rol && (
                                        <span className="ml-2 px-2 py-1 rounded bg-blue-100 text-blue-700 text-xs">
                                            {equipo.rol}
                                        </span>
                                    )}
                                </div>
                                <div className="mb-2 text-gray-600">
                                    Proyecto: <b>{equipo.nombreProyecto || "Sin proyecto"}</b>
                                </div>
                                <div className="mb-2 text-gray-600">
                                    Código de invitación: <b>{equipo.codInvitacion}</b>
                                </div>
                                {/* Integrantes */}
                                <div>
                                    <span className="text-gray-600">Integrantes:</span>
                                    <ul className="mt-2">
                                        {equipo.integrantes.map((int) => (
                                            <li key={int.id} className="flex items-center gap-2">
                                                <img
                                                    src={int.imagenUrl || "/avatar-default.png"}
                                                    className="w-6 h-6 rounded-full"
                                                />
                                                {int.nombre}{" "}
                                                {int.rol === "LIDER" && <span className="text-yellow-500">👑</span>}
                                                <span className="ml-2 text-xs text-gray-500">{int.rol}</span>
                                                {equipo.liderId === idUsuario && int.id !== idUsuario && (
                                                    <button
                                                        onClick={() => expulsarIntegrante(equipo.id, int.id)}
                                                        className="ml-2 text-red-600 hover:underline"
                                                    >
                                                        Expulsar
                                                    </button>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                {/* Acciones */}
                                {equipo.liderId === idUsuario && (
                                    <div className="flex gap-2 mt-4">
                                        {String(equipo.liderId) === String(idUsuario) && (
                                            <button
                                                onClick={() => abrirModalInvitar(equipo)}
                                                className="bg-blue-600 text-white px-3 py-1 rounded"
                                            >
                                                Invitar
                                            </button>
                                        )}
                                        <button
                                            onClick={() => abrirTransferirLiderModal(equipo)}
                                            className="bg-yellow-500 text-white px-3 py-1 rounded"
                                        >
                                            Transferir líder
                                        </button>
                                    </div>
                                )}
                                {equipo.integrantes.map((int) => (
                                    <li key={int.id} className="flex items-center gap-2">
                                        {/* ... avatar y nombre ... */}
                                        {int.id === user.id && int.rol !== "LIDER" && (
                                            <button
                                                onClick={() => abandonarEquipo(equipo.id, user.id)}
                                                className="ml-2 text-red-600 hover:underline"
                                            >
                                                Abandonar equipo
                                            </button>
                                        )}
                                    </li>
                                ))}
                            </div>
                        ))}
                    </div>
                ) : mostrarFormulario ? (
                    <div className="max-w-md mx-auto mt-12 text-left bg-white shadow-md rounded-xl p-6">
                        <h2 className="text-xl font-semibold mb-4">Crear nuevo equipo</h2>

                        {/* PROYECTO */}
                        {proyectoId ? (
                            <div className="mb-3">
                                <label className="block text-gray-700 mb-1">Proyecto</label>
                                <input
                                    type="text"
                                    value={
                                        proyectosUsuario.find((p) => p.id === proyectoId)?.titulo ||
                                        `Proyecto ID: ${proyectoId}`
                                    }
                                    disabled
                                    className="w-full mb-3 border px-4 py-2 rounded bg-gray-100"
                                />
                            </div>
                        ) : (
                            <div className="mb-3">
                                <label className="block text-gray-700 mb-1">Selecciona un proyecto</label>
                                <select
                                    value={proyectoSeleccionado?.id || ""}
                                    onChange={(e) => {
                                        const proyecto = proyectosUsuario.find(
                                            (p) => p.id === parseInt(e.target.value)
                                        );
                                        setProyectoSeleccionado(proyecto || null);
                                        setMaxIntegrantesPosibles(proyecto?.convocatoria?.maximoIntegrantes || 4);
                                        setArea(proyecto?.convocatoria?.area || "");
                                    }}
                                    className="w-full border px-4 py-2 rounded"
                                >
                                    <option value="">Selecciona un proyecto</option>
                                    {proyectosUsuario.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.titulo} ({p.convocatoria.nombre})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {/* NOMBRE DEL EQUIPO */}
                        <div className="mb-3">
                            <label className="block text-gray-700 mb-1">Nombre del equipo</label>
                            <input
                                type="text"
                                value={nombreEquipo}
                                onChange={(e) => setNombreEquipo(e.target.value)}
                                className="w-full border px-4 py-2 rounded"
                                placeholder="Escribe un nombre"
                            />
                        </div>

                        {/* ÁREA */}
                        <div className="mb-3">
                            <label className="block text-gray-700 mb-1">Área</label>
                            <input
                                type="text"
                                value={area}
                                onChange={(e) => setArea(e.target.value)}
                                className="w-full border px-4 py-2 rounded"
                                placeholder="Ej: Ciencias, Ingeniería, etc."
                                disabled={!!proyectoSeleccionado}
                            />
                        </div>

                        {/* INSTITUCIÓN */}
                        <div className="mb-3">
                            <label className="block text-gray-700 mb-1">Institución</label>
                            <input
                                type="text"
                                value={institucionNombre}
                                disabled
                                className="w-full border px-4 py-2 rounded bg-gray-100"
                                placeholder="Institución"
                            />
                        </div>

                        {/* NÚMERO DE INTEGRANTES */}
                        <div className="mb-4">
                            <label className="block text-gray-700 mb-1">Número de integrantes</label>
                            <select
                                value={integrantesMax}
                                onChange={(e) => setIntegrantesMax(e.target.value)}
                                className="w-full border px-4 py-2 rounded"
                            >
                                <option value="">Selecciona</option>
                                {Array.from(
                                    {
                                        length:
                                            (proyectoId
                                                ? proyectosUsuario.find((p) => p.id === proyectoId)?.convocatoria
                                                      ?.maximoIntegrantes
                                                : maxIntegrantesPosibles) - 1,
                                    },
                                    (_, i) => i + 2 // desde 2 hasta el máximo permitido
                                ).map((num) => (
                                    <option key={num} value={num}>
                                        {num}
                                    </option>
                                ))}
                            </select>
                            <p className="text-xs text-gray-500 mt-1">
                                Máximo permitido por la convocatoria:{" "}
                                <b>
                                    {proyectoId
                                        ? proyectosUsuario.find((p) => p.id === proyectoId)?.convocatoria
                                              ?.maximoIntegrantes
                                        : maxIntegrantesPosibles}
                                </b>
                            </p>
                        </div>

                        {/* BOTONES */}
                        <div className="flex justify-end gap-2">
                            <button
                                className="bg-gray-500 text-white px-4 py-2 rounded"
                                onClick={() => setMostrarFormulario(false)}
                            >
                                Cancelar
                            </button>
                            <button
                                className="bg-blue-600 text-white px-4 py-2 rounded"
                                onClick={handleCrearEquipoAdaptado}
                                disabled={
                                    !nombreEquipo || !area || !integrantesMax || (!proyectoId && !proyectoSeleccionado)
                                }
                            >
                                Crear
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="max-w-2xl mx-auto mt-24 bg-white border border-gray-200 shadow-2xl rounded-3xl px-10 py-12 text-center animate-fade-in-down">
                        <Users className="mx-auto w-16 h-16 text-projexus-blue mb-5" />

                        <h2 className="text-2xl font-bold text-[#1C3F6A] mb-3">Aún no formas parte de un equipo</h2>

                        <p className="text-sm text-gray-600 mb-6">
                            Puedes unirte con un código de invitación o crear un equipo si ya tienes un proyecto
                            registrado con modalidad <strong>equipos</strong>.
                        </p>

                        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                            {/* Botón: Unirse a equipo */}
                            <div className="relative">
                                <button
                                    onClick={() => setMostrarFormularioUnirse(!mostrarFormularioUnirse)}
                                    className="bg-[#4FA2D4] hover:bg-[#3e8cbf] text-white px-5 py-2.5 rounded-md flex items-center gap-2 transition cursor-pointer"
                                >
                                    <LogIn size={18} /> Unirse a equipo
                                </button>

                                {mostrarFormularioUnirse && (
                                    <div className="absolute mt-2 z-20 bg-white border border-gray-200 rounded-xl shadow-xl p-5 w-72 animate-fade-in-down">
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Ingresa el código de invitación
                                        </label>
                                        <input
                                            type="text"
                                            value={codigoUnirse}
                                            onChange={(e) => setCodigoUnirse(e.target.value)}
                                            placeholder="Código de invitación"
                                            className="w-full border border-gray-300 px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-projexus-blue mb-4"
                                        />
                                        <div className="flex justify-between">
                                            <button
                                                onClick={() => setMostrarFormularioUnirse(false)}
                                                className="px-4 py-2 text-sm rounded-md font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition"
                                            >
                                                Cancelar
                                            </button>
                                            <button
                                                onClick={unirseAEquipo}
                                                className="px-4 py-2 text-sm rounded-md font-medium bg-projexus-blue text-white hover:bg-projexus-dark transition"
                                            >
                                                Unirse
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Botón: Agregar equipo */}
                            <button
                                onClick={() => {
                                    if (proyectosUsuario.length === 0) {
                                        setTituloModal("No hay proyectos");
                                        setDescripcionModal(
                                            "Para crear un equipo necesitas tener un proyecto en modalidad 'equipos'."
                                        );
                                        setMostrarModal(true);
                                        return;
                                    }
                                    setMostrarFormulario(true);
                                }}
                                className={`px-5 py-2.5 rounded-md flex items-center gap-2 transition ${
                                    proyectosUsuario.length === 0
                                        ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                                        : "bg-projexus-blue text-white hover:bg-projexus-dark"
                                }`}
                                disabled={proyectosUsuario.length === 0}
                            >
                                <UserCircle size={18} /> Agregar equipo
                            </button>
                        </div>
                    </div>
                )}
            </main>

            <ModalInfo
                mostrar={modalInfo.mostrar}
                titulo={modalInfo.titulo}
                descripcion={modalInfo.descripcion}
                onCerrar={() => setModalInfo({...modalInfo, mostrar: false})}
            />
            {modalInvitarAbierto && (
                <div className="fixed z-50 inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                    <div className="bg-white rounded-lg p-8 w-96 relative">
                        <button
                            className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
                            onClick={() => setModalInvitarAbierto(false)}
                        >
                            ×
                        </button>
                        <h3 className="text-lg font-semibold mb-4">Invitar integrante</h3>
                        <input
                            type="email"
                            placeholder="Correo del integrante"
                            value={correoInvitado}
                            onChange={(e) => setCorreoInvitado(e.target.value)}
                            className="border rounded w-full px-3 py-2 mb-4"
                        />
                        <button
                            className="bg-blue-600 text-white px-4 py-2 rounded w-full"
                            onClick={() => enviarInvitacion(equipoAInvitar.codInvitacion)}
                        >
                            Enviar invitación
                        </button>
                    </div>
                </div>
            )}
            <ModalConfirm
                mostrar={modalConfirm.mostrar}
                titulo="¿Estás seguro?"
                descripcion="Al abandonar el equipo perderás tu participación en él."
                onCancelar={() =>
                    setModalConfirm({
                        mostrar: false,
                        equipoId: null,
                        integranteId: null,
                    })
                }
                onConfirmar={abandonarEquipoConfirmado}
            />

            {modalTransferirLiderAbierto && (
                <div className="fixed z-50 inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                    <div className="bg-white rounded-lg p-8 w-96 relative">
                        <button
                            className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
                            onClick={() => setModalTransferirLiderAbierto(false)}
                        >
                            ×
                        </button>
                        <h3 className="text-lg font-semibold mb-4">Transferir liderazgo</h3>
                        <select
                            className="w-full border rounded px-3 py-2 mb-4"
                            value={integranteSeleccionado ? integranteSeleccionado.id : ""}
                            onChange={(e) => {
                                const seleccionado = equipoTransferencia.integrantes.find(
                                    (int) => int.id === Number(e.target.value)
                                );
                                setIntegranteSeleccionado(seleccionado);
                            }}
                        >
                            <option value="">Selecciona un integrante</option>
                            {equipoTransferencia.integrantes
                            .filter((int) => int.id !== equipoTransferencia.liderId)
                            .map((int) => (
                                <option key={int.id} value={int.id}>
                                    {int.nombre}
                                </option>
                            ))}
                        </select>
                        <button
                            className="bg-yellow-500 text-white px-4 py-2 rounded w-full"
                            onClick={transferirLider}
                            disabled={!integranteSeleccionado}
                        >
                            Confirmar transferencia
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
