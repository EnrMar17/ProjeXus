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
} from "lucide-react";
import {jwtDecode} from "jwt-decode";
import {DndContext, closestCenter, useSensor, useSensors, PointerSensor} from "@dnd-kit/core";

import {SortableContext, verticalListSortingStrategy, useSortable, arrayMove} from "@dnd-kit/sortable";
import {CSS} from "@dnd-kit/utilities";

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
    const [mensajeError, setMensajeError] = useState("");
    const [equipos, setEquipos] = useState<any[]>([]);
    const [equipoSeleccionado, setEquipoSeleccionado] = useState<any | null>(null);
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
            alert("Selecciona un integrante para transferir el liderazgo.");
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
                alert("Liderazgo transferido correctamente.");
                setModalTransferirLiderAbierto(false);
                cargarEquipos();
            } else {
                alert("Error: " + text);
            }
        } catch (error) {
            alert("Error del servidor.");
        }
    };

    const handleCrearEquipoAdaptado = async () => {
        if (!proyectoSeleccionado) {
            alert("Selecciona un proyecto válido.");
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
                    convocatoriaId: proyectoSeleccionado.convocatoria.id, // <-- AGREGA ESTO
                    // No mandes integrantes aquí, el backend agrega el líder automáticamente
                }),
            });

            const text = await response.text();
            if (!response.ok) {
                alert("Error al crear equipo: " + text);
                return;
            }
            alert("✅ Equipo creado correctamente.");
            setMostrarFormulario(false);
            cargarEquipos();
        } catch (error) {
            alert("Error del servidor");
        }
    };

    const abandonarEquipo = async (equipoId, integranteId) => {
        if (!window.confirm("¿Seguro que quieres abandonar el equipo?")) return;
        try {
            const response = await fetch("http://localhost:8080/api/equipos/abandonar", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({equipoId, integranteId}),
            });
            const text = await response.text();
            if (!response.ok) {
                alert("Error al abandonar: " + text);
                return;
            }
            alert("Has abandonado el equipo correctamente.");
            cargarEquipos(); // Refresca lista
        } catch (error) {
            alert("Error del servidor.");
        }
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

            alert("Equipo eliminado correctamente.");
            window.location.reload();
        } catch (error: any) {
            console.error("Error real:", error.message);
            setMensajeError(error.message || "Error al eliminar el equipo.");
        }
    };

    const handleEliminarIntegrante = async (integranteId: number) => {
        if (!confirm("¿Estás seguro de que quieres eliminar a este integrante del equipo?")) return;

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
                alert("Integrante eliminado correctamente.");
                obtenerEquipo(); // refrescar lista
            } else {
                alert("Error al eliminar integrante: " + text);
            }
        } catch (error) {
            console.error("Error al eliminar integrante:", error);
            alert("Error del servidor.");
        }
    };

    const enviarInvitacion = async (codInvitacion) => {
        if (!correoInvitado) {
            alert("Ingresa un correo.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoInvitado)) {
            alert("Correo no válido.");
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
                alert("✅ Invitación enviada correctamente.");
                setCorreoInvitado("");
                setModalInvitarAbierto(false);
            } else {
                alert("❌ Error al enviar invitación: " + text);
            }
        } catch (error) {
            console.error("Error:", error);
            alert("Error del servidor.");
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
        if (!correo) return alert("Ingresa un correo válido.");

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
                alert("Error al invitar: " + text);
                return;
            }
            alert("✅ Invitación enviada.");
        } catch (error) {
            alert("Error del servidor.");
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
                alert("Error al expulsar: " + text);
                return;
            }
            alert("Integrante expulsado correctamente.");
            cargarEquipos();
        } catch (error) {
            alert("Error del servidor.");
        }
    };

    const unirseAEquipo = async () => {
        if (!codigoUnirse) {
            alert("Ingresa un código de invitación.");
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
                alert("Error al unirse: " + text);
                return;
            }
            alert("Te has unido al equipo correctamente.");
            setMostrarFormularioUnirse(false);
            cargarEquipos();
        } catch (error) {
            alert("Error del servidor.");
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
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Inicio" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <Home size={20} /> Inicio
                    </button>
                    <button
                        onClick={() => handleNavigate("Equipo", "/dashboards/participante/equipo")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Equipo" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <Users size={20} /> Equipo
                    </button>
                    <button
                        onClick={() => handleNavigate("Proyecto", "/dashboards/participante/proyecto")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Proyecto" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <FileText size={20} /> Proyecto
                    </button>
                    <button
                        onClick={() => handleNavigate("Evaluaciones", "/dashboards/participante/evaluaciones")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Evaluaciones" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <ClipboardList size={20} /> Evaluaciones
                    </button>
                    <button
                        onClick={() => handleNavigate("Convocatorias", "/dashboards/participante/convocatorias")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Convocatorias" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <ClipboardList size={20} /> Convocatorias
                    </button>
                </nav>
            </aside>

            <main className="flex-1 p-10 relative ml-60">
                <div className="flex items-center justify-end gap-4 mb-6 relative" ref={profileRef}>
                    <button
                        onClick={() => setShowProfileMenu(!showProfileMenu)}
                        className="bg-[#4FA2D4] text-white p-2 rounded-full hover:bg-[#3b90c3]"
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
                    <div className="text-center mt-32 w-full">
                        <p className="text-2xl font-semibold text-gray-700 mb-2">Aún no formas parte de un equipo</p>
                        <p className="text-lg text-gray-600 mb-6">Únete a uno o crea el tuyo para comenzar</p>
                        <div className="flex justify-center gap-4">
                            {/* Botón para unirse a equipo */}
                            <div className="relative">
                                <button
                                    onClick={() => setMostrarFormularioUnirse(!mostrarFormularioUnirse)}
                                    className="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600"
                                >
                                    Unirse a equipo
                                </button>
                                {mostrarFormularioUnirse && (
                                    <div className="absolute mt-2 z-20 bg-white border border-gray-300 rounded shadow-lg p-4 w-64">
                                        <input
                                            type="text"
                                            value={codigoUnirse}
                                            onChange={(e) => setCodigoUnirse(e.target.value)}
                                            placeholder="Código de invitación"
                                            className="w-full border px-3 py-2 rounded mb-3 text-sm"
                                        />
                                        <div className="flex justify-end gap-2">
                                            <button
                                                onClick={() => setMostrarFormularioUnirse(false)}
                                                className="text-gray-600 text-sm hover:underline"
                                            >
                                                Cancelar
                                            </button>
                                            <button
                                                onClick={unirseAEquipo}
                                                className="bg-gray-700 text-white px-3 py-1 text-sm rounded hover:bg-gray-800"
                                            >
                                                Unirse
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Botón para agregar equipo - solo si hay proyectos disponibles */}
                            <button
                                onClick={() => {
                                    if (proyectosUsuario.length === 0) {
                                        alert(
                                            "No tienes proyectos elegibles para crear un equipo. Crea primero un proyecto en modalidad 'equipos'."
                                        );
                                        return;
                                    }
                                    setMostrarFormulario(true);
                                }}
                                className={`px-6 py-2 rounded text-white ${
                                    proyectosUsuario.length === 0
                                        ? "bg-gray-300 cursor-not-allowed"
                                        : "bg-blue-600 hover:bg-blue-700"
                                }`}
                                disabled={proyectosUsuario.length === 0}
                            >
                                Agregar equipo
                            </button>
                        </div>
                        {proyectosUsuario.length === 0 && (
                            <p className="text-sm text-red-500 mt-4">
                                No tienes proyectos disponibles para crear un equipo. Crea primero un proyecto en
                                modalidad "equipos".
                            </p>
                        )}
                    </div>
                )}
            </main>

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
