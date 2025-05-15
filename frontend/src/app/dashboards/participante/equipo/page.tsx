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
import {
    DndContext,
    closestCenter,
    useSensor,
    useSensors,
    PointerSensor,
} from "@dnd-kit/core";

import {
    SortableContext,
    verticalListSortingStrategy,
    useSortable,
    arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface UsuarioInfo {
    correo: string;
    rol: string;
    nombres: string;
    apellidoPaterno: string;
    apellidoMaterno: string;
    verificacionDosPasos: boolean;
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
    const [correoInvitado, setCorreoInvitado] = useState("");
    const [mostrarFormularioUnirse, setMostrarFormularioUnirse] = useState(false);
    const [codigoUnirse, setCodigoUnirse] = useState("");
    const [idLider, setIdLider] = useState<number | null>(null);
    const [idUsuario, setIdUsuario] = useState<number | null>(null);
    const maximoIntegrantes = parseInt(localStorage.getItem("maximoIntegrantesConvocatoria") || "4");
    const [proyectoId, setProyectoId] = useState<number | null>(null);
    const [editandoNombre, setEditandoNombre] = useState(false);
    const [nuevoNombreEquipo, setNuevoNombreEquipo] = useState(nombreEquipoCreado);

    useEffect(() => {
        fetch("http://localhost:8080/api/instituciones")
        .then((res) => res.json())
        .then((data) => setInstituciones(data))
        .catch((err) => console.error("Error al cargar instituciones:", err));
    }, []);

    const handleCrearEquipo = async () => {
        if (proyectoId) {
            const token = localStorage.getItem("token");
            if (!token) return alert("No autenticado");
            const decoded: any = jwtDecode(token);
            const usuarioId = decoded.id;

            try {
                const response = await fetch("http://localhost:8080/api/equipos/crear-para-proyecto", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        proyectoId: proyectoId, // ✅ Usa el estado, no vuelvas a leer el localStorage
                        nombreEquipo: nombreEquipo,
                        usuarioId: usuarioId,
                    }),
                });

                const text = await response.text();
                if (!response.ok) {
                    console.error("Error al crear equipo:", text);
                    alert("Error al crear equipo: " + text);
                    return;
                }

                alert("✅ Equipo creado y asociado correctamente al proyecto.");
                setMostrarFormulario(false);
                localStorage.removeItem("proyectoIdEquipo"); // limpiar referencia
                obtenerEquipo();
            } catch (error) {
                console.error("Error al crear equipo:", error);
                alert("Error del servidor");
            }
        } else {
            // 👉 Creación manual del equipo (sin proyecto asociado aún)
            if (!nombreEquipo || !institucion || !area || !integrantesMax) {
                alert("Completa todos los campos");
                return;
            }

            const token = localStorage.getItem("token");
            if (!token) return alert("No autenticado");
            const decoded: any = jwtDecode(token);

            try {
                const response = await fetch("http://localhost:8080/api/equipos", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        nombre: nombreEquipo,
                        institucion: institucion.toString(),
                        area,
                        integrantes: parseInt(integrantesMax),
                        usuarioId: decoded.id,
                    }),
                });

                const text = await response.text();

                if (!response.ok) {
                    console.error("Error al crear equipo:", text);
                    alert("Error al crear equipo: " + text);
                    return;
                }

                let data;
                try {
                    data = JSON.parse(text);
                } catch (parseError) {
                    console.error("No se pudo parsear JSON:", text);
                    alert("Respuesta no válida del servidor: " + text);
                    return;
                }

                console.log("Equipo creado exitosamente:", data);
                setNombreEquipoCreado(data.nombre);
                alert(`Equipo "${data.nombre}" creado correctamente con código de invitación: ${data.codInvitacion}`);
                setCodInvitacion(data.codInvitacion);
                await obtenerIntegrantes(data.id);
                setMostrarFormulario(false);
            } catch (error) {
                console.error("Error en la petición:", error);
                alert("Error del servidor");
            }
        }
    };

    const unirseAEquipo = async () => {
        if (!codigoUnirse) {
            alert("Ingresa un código de invitación.");
            return;
        }

        const token = localStorage.getItem("token");
        if (!token) return alert("No autenticado");

        const decoded: any = jwtDecode(token);

        try {
            const response = await fetch("http://localhost:8080/api/equipos/unirse", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    usuarioId: decoded.id,
                    codInvitacion: codigoUnirse,
                }),
            });

            const text = await response.text();

            if (response.ok) {
                alert("✅ Te has unido al equipo correctamente.");
                setMostrarFormularioUnirse(false);
                setCodigoUnirse("");
                obtenerEquipo(); // recargar información
            } else {
                alert("❌ Error al unirte: " + text);
            }
        } catch (error) {
            console.error("Error:", error);
            alert("Error del servidor.");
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

    const enviarInvitacion = async () => {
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
                setMostrarFormularioInvitacion(false);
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
            await obtenerIntegrantes(equipo.id);
        } catch (error) {
            console.error("Error al obtener equipo:", error);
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
                    verificacionDosPasos: decoded.verificacionDosPasos,
                });
                setIdUsuario(decoded.id);

                // 🔍 Verifica si hay un proyecto recién creado
                const proyectoIdGuardado = localStorage.getItem("proyectoIdEquipo");
                if (proyectoIdGuardado) {
                    setProyectoId(parseInt(proyectoIdGuardado)); // ✅ Guarda el ID en el estado
                    alert("Ahora puedes crear tu equipo para el proyecto.");
                    setMostrarFormulario(true);
                    localStorage.removeItem("proyectoIdEquipo");
                }

                obtenerEquipo();
            } catch (err) {
                console.error("Token inválido", err);
                logout();
            }
        } else {
            logout();
        }
    }, []);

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
        const {
            attributes,
            listeners,
            setNodeRef,
            transform,
            transition,
            isDragging,
        } = useSortable({ id: integrante.id });

        const style = {
            transform: CSS.Transform.toString(transform),
            transition,
            opacity: isDragging ? 0.5 : 1,
        };

        return (
            <tr
                style={style}
                onClick={() => !isDragging && onSelect(integrante)}
                className={`${seleccionado?.id === integrante.id
                    ? "bg-blue-100"
                    : isDragging
                        ? "bg-gray-100"
                        : "hover:bg-blue-50"
                    } cursor-pointer`}
            >
                <td className="px-5 py-3 flex items-center gap-3">
                    <span
                        ref={setNodeRef}
                        {...attributes}
                        {...listeners}
                        className={`cursor-grab select-none text-gray-400 hover:text-gray-600 ${isDragging ? "animate-bounce text-gray-700" : ""
                            }`}
                        title="Arrastrar para reordenar"
                    >
                        ☰
                    </span>
                    {integrante.nombre}
                    {integrante.id === idLider && (
                        <span className="ml-2 text-yellow-500 text-sm">👑</span>
                    )}
                </td>
                <td className="px-4 py-2">{integrante.email}</td>
                <td className="px-4 py-2">{integrante.edad}</td>
                <td className="px-4 py-2">{integrante.sexo}</td>
            </tr>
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

            <main className="flex-1 px-10 pt-8">
                <div className="flex justify-end mb-4 relative" ref={profileRef}>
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

                {integrantes.length > 0 ? (
                    <>
                        <div className="flex justify-between items-center mb-6">
                            {idUsuario === idLider && (
                                <div className="flex gap-4">
                                    <button className="bg-blue-100 text-blue-700 font-medium px-4 py-2 rounded flex items-center gap-2">
                                        <Upload size={16} /> Export CSV
                                    </button>
                                    <div className="relative">
                                        <button
                                            onClick={() => setMostrarFormularioInvitacion(!mostrarFormularioInvitacion)}
                                            className="bg-[#4FA2D4] hover:bg-[#3b90c3] text-white font-medium px-4 py-2 rounded flex items-center gap-2"
                                        >
                                            <UserPlus size={16} /> Invitar Participante
                                        </button>
                                        {mostrarFormularioInvitacion && (
                                            <div className="absolute z-20 mt-2 bg-white border border-gray-300 rounded shadow-lg p-4 w-64">
                                                <input
                                                    type="email"
                                                    value={correoInvitado}
                                                    onChange={(e) => setCorreoInvitado(e.target.value)}
                                                    placeholder="Correo del participante"
                                                    className="w-full border px-3 py-2 rounded mb-3 text-sm"
                                                />
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        onClick={() => setMostrarFormularioInvitacion(false)}
                                                        className="text-gray-600 text-sm hover:underline"
                                                    >
                                                        Cancelar
                                                    </button>
                                                    <button
                                                        onClick={enviarInvitacion}
                                                        className="bg-blue-600 text-white px-3 py-1 text-sm rounded hover:bg-blue-700"
                                                    >
                                                        Enviar
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    {/* Cambiar nombre */}
                                    <button
                                        onClick={() => setEditandoNombre(true)}
                                        className="flex items-center gap-1 px-4 py-2 text-sm bg-white text-blue-600 border border-blue-300 rounded hover:bg-blue-50 transition"
                                    >
                                        ✏️ Cambiar nombre
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col items-center gap-2 mb-8">
                            {editandoNombre ? (
                                <div className="flex gap-2 items-center">
                                    <input
                                        type="text"
                                        value={nuevoNombreEquipo}
                                        onChange={(e) => setNuevoNombreEquipo(e.target.value)}
                                        className="border border-gray-300 px-3 py-1 rounded w-64"
                                    />
                                    <button
                                        onClick={async () => {
                                            if (!nuevoNombreEquipo.trim()) return alert("El nombre no puede estar vacío.");
                                            try {
                                                const res = await fetch("http://localhost:8080/api/equipos/cambiar-nombre", {
                                                    method: "PUT",
                                                    headers: { "Content-Type": "application/json" },
                                                    body: JSON.stringify({
                                                        codInvitacion: codInvitacion,
                                                        nuevoNombre: nuevoNombreEquipo,
                                                    }),
                                                });
                                                const text = await res.text();
                                                if (!res.ok) return alert("Error: " + text);
                                                setNombreEquipoCreado(nuevoNombreEquipo);
                                                setEditandoNombre(false);
                                                alert("✅ Nombre actualizado.");
                                            } catch (err) {
                                                alert("Error de servidor.");
                                                console.error(err);
                                            }
                                        }}
                                        className="bg-green-600 text-white px-4 py-1 rounded hover:bg-green-700 text-sm"
                                    >
                                        Guardar
                                    </button>
                                    <button
                                        onClick={() => {
                                            setNuevoNombreEquipo(nombreEquipoCreado);
                                            setEditandoNombre(false);
                                        }}
                                        className="text-sm text-gray-600 hover:underline"
                                    >
                                        Cancelar
                                    </button>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <h1 className="text-3xl font-bold text-center">
                                        {nombreEquipoCreado || "Nombre del equipo"}
                                    </h1>
                                </div>
                            )}

                            <p className="text-sm text-gray-600">
                                Miembros actuales: <strong>{integrantes.length}</strong> / {maximoIntegrantes}
                            </p>
                        </div>

                        <div className="flex gap-10">
                            <div className="flex-1">
                                <DndContext
                                    sensors={sensors}
                                    collisionDetection={closestCenter}
                                    onDragEnd={(event) => {
                                        const { active, over } = event;
                                        if (active.id !== over?.id) {
                                            const oldIndex = integrantes.findIndex(i => i.id === active.id);
                                            const newIndex = integrantes.findIndex(i => i.id === over?.id);
                                            const newOrder = arrayMove(integrantes, oldIndex, newIndex);
                                            setIntegrantes(newOrder);

                                            // Mantener el perfil lateral sincronizado
                                            if (seleccionado) {
                                                const actualizado = newOrder.find(i => i.id === seleccionado.id);
                                                setSeleccionado(actualizado || null);
                                            }
                                        }
                                    }}
                                >
                                    <SortableContext
                                        items={integrantes.map(i => i.id)}
                                        strategy={verticalListSortingStrategy}
                                    >
                                        <table className="w-full text-sm text-gray-700 bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
                                            <thead className="bg-gray-100 text-[#0A2E5C] text-left">
                                                <tr>
                                                    <th className="px-5 py-3 font-semibold">Nombre</th>
                                                    <th className="px-5 py-3 font-semibold">Email</th>
                                                    <th className="px-5 py-3 font-semibold">Edad</th>
                                                    <th className="px-5 py-3 font-semibold">Sexo</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-200">
                                                {integrantes.map((int) => (
                                                    <SortableRow
                                                        key={int.id}
                                                        integrante={int}
                                                        seleccionado={seleccionado}
                                                        onSelect={setSeleccionado}
                                                    />
                                                ))}
                                            </tbody>
                                        </table>
                                    </SortableContext>
                                </DndContext>
                            </div>

                            {seleccionado && (
                                <div className="w-[300px] p-4 border-l border-gray-200">
                                    <div className="flex flex-col items-center">
                                        <img
                                            src={seleccionado.imagenUrl || "/avatar-default.png"}
                                            alt="perfil"
                                            className="w-24 h-24 rounded-full object-cover mb-3"
                                        />
                                        <p className="text-lg font-semibold text-center">{seleccionado.nombre}</p>
                                        {seleccionado.apodo && (
                                            <p className="text-sm text-gray-500">“{seleccionado.apodo}”</p>
                                        )}
                                        {seleccionado.rol && (
                                            <p className="text-sm text-gray-400">{seleccionado.rol}</p>
                                        )}

                                        <div className="flex gap-4 mt-4">
                                            <button className="p-2 bg-gray-100 rounded-full hover:bg-gray-200">
                                                <Mail size={18} />
                                            </button>
                                            <button className="p-2 bg-gray-100 rounded-full hover:bg-gray-200">
                                                <Phone size={18} />
                                            </button>
                                        </div>

                                        <div className="mt-6 text-sm text-gray-700 w-full">
                                            <p>
                                                <strong>Edad:</strong> {seleccionado.edad}
                                            </p>
                                            <p>
                                                <strong>Sexo:</strong>{" "}
                                                {seleccionado.sexo === "Male" ? "Masculino" : "Femenino"}
                                            </p>
                                        </div>
                                        {idUsuario === idLider && seleccionado?.id !== idUsuario && (
                                            <button
                                                className="mt-6 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 flex items-center gap-2"
                                                onClick={() => handleEliminarIntegrante(seleccionado.id)}
                                            >
                                                <Trash2 size={16} /> Quitar del equipo
                                            </button>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </>
                ) : mostrarFormulario ? (
                    <div className="max-w-md mx-auto mt-12 text-left bg-white shadow-md rounded-xl p-6">
                        <h2 className="text-xl font-semibold mb-4">Crear nuevo equipo</h2>
                        {proyectoId && (
                            <p className="text-sm text-gray-600 mb-2">
                                Creando equipo para el proyecto ID: {proyectoId}
                            </p>
                        )}
                        <input
                            type="text"
                            placeholder="Nombre del equipo"
                            value={nombreEquipo}
                            onChange={(e) => setNombreEquipo(e.target.value)}
                            className="w-full mb-3 border px-4 py-2 rounded"
                        />
                        <select
                            value={institucion}
                            onChange={(e) => setInstitucion(e.target.value)}
                            className="w-full mb-3 border px-4 py-2 rounded"
                        >
                            <option value="">Selecciona una institución</option>
                            {instituciones.map((inst) => (
                                <option key={inst.id} value={inst.id}>
                                    {inst.nombre}
                                </option>
                            ))}
                        </select>
                        <input
                            type="text"
                            placeholder="Área"
                            value={area}
                            onChange={(e) => setArea(e.target.value)}
                            className="w-full mb-3 border px-4 py-2 rounded"
                        />
                        <select
                            value={integrantesMax}
                            onChange={(e) => setIntegrantesMax(e.target.value)}
                            className="w-full mb-4 border px-4 py-2 rounded"
                        >
                            <option value="">Número de Integrantes</option>
                            <option value="2">2</option>
                            <option value="3">3</option>
                            <option value="4">4</option>
                        </select>
                        <div className="flex justify-end gap-2">
                            <button
                                className="bg-gray-500 text-white px-4 py-2 rounded"
                                onClick={() => setMostrarFormulario(false)}
                            >
                                Cancelar
                            </button>
                            <button className="bg-blue-600 text-white px-4 py-2 rounded" onClick={handleCrearEquipo}>
                                Crear
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="text-center mt-32 w-full">
                        <p className="text-2xl font-semibold text-gray-700 mb-2">Aún no formas parte de un equipo</p>
                        <p className="text-lg text-gray-600 mb-6">Únete a uno o crea el tuyo para comenzar</p>
                        <div className="flex justify-center gap-4">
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
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
