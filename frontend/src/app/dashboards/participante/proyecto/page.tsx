"use client";

import {useEffect, useState, useRef} from "react";
import {useRouter} from "next/navigation";
import {jwtDecode} from "jwt-decode";
import {Home, Users, FileText, ClipboardList, UserCircle, Bell} from "lucide-react";

interface UsuarioInfo {
    correo: string;
    rol: string;
    nombres: string;
    apellidoPaterno: string;
    apellidoMaterno: string;
    verificacionDosPasos: boolean;
}

interface Proyecto {
    id?: number;
    titulo: string;
    categoria: string;
    impacto: string;
    resumen: string;
    palabrasClave: string;
    presupuesto: string;
    convocatoria: Convocatoria;
    institucion: string;
    fechaRegistro: string;
    estado: string;
    fase: {
        id: number;
        nombre: string;
    };
    correo: string;
    area_conocimiento: string;
    metodologia: string;
    impacto_social: string;
}

interface ProyectoUsuarioDTO {
    id: number;
    titulo: string;
    categoria: string;
    impacto: string;
    resumen: string;
    palabrasClave: string;
    presupuesto: string;
    institucion: string;
    fechaRegistro: string;
    estado: string;
    convocatoriaId?: number;
    convocatoriaNombre?: string;
}

interface Convocatoria {
    id: number;
    nombre: string;
    modalidad: string;
    estado: string;
    maximoIntegrantes?: number;
    faseNombre?: string;
    faseTipoId?: number;
}

interface Institucion {
    id: number;
    nombre: string;
}

const areasConocimiento = [
    "Ingeniería Biomédica",
    "Ciencias de la Computación",
    "Ingeniería Eléctrica",
    "Inteligencia Artificial",
    "Educación",
    "Medicina",
    "Matemáticas Aplicadas",
    "Física Médica",
];

export default function ProyectoParticipante() {
    const router = useRouter();
    const [user, setUser] = useState<UsuarioInfo | null>(null);
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const [activeTab, setActiveTab] = useState("Proyecto");
    const [proyecto, setProyecto] = useState<Proyecto | null>(null);
    const [formularioVisible, setFormularioVisible] = useState(false);
    const [nuevoProyecto, setNuevoProyecto] = useState<Partial<Proyecto>>({});
    const [instituciones, setInstituciones] = useState<Institucion[]>([]);
    const [convocatorias, setConvocatorias] = useState<Convocatoria[]>([]);
    const [convocatoriasInscrito, setConvocatoriasInscrito] = useState<Convocatoria[]>([]);
    const [mostrarFormularioEliminar, setMostrarFormularioEliminar] = useState(false);
    const [proyectoAEliminar, setProyectoAEliminar] = useState<string>("");
    const profileRef = useRef<HTMLDivElement>(null);
    const [proyectoExpandidoId, setProyectoExpandidoId] = useState<number | null>(null);
    const [mostrarPrevisualizacion, setMostrarPrevisualizacion] = useState(false);
    const [editandoProyectoId, setEditandoProyectoId] = useState<number | null>(null);
    const [modalidadPreseleccionada, setModalidadPreseleccionada] = useState<string | null>(null);
    const [bloquearConvocatoria, setBloquearConvocatoria] = useState(false);
    const [proyectoId, setProyectoId] = useState(null);
    const [usuarioId, setUsuarioId] = useState<number | null>(null);
    const [proyectosUsuario, setProyectosUsuario] = useState<ProyectoUsuarioDTO[]>([]);

    const convocatoriasUsadas = proyectosUsuario.map((p) => p.convocatoria);
    const convocatoriasDisponibles = editandoProyectoId
        ? convocatorias
        : convocatorias.filter((conv) => !convocatoriasUsadas.includes(conv.nombre));

    const [historialVisible, setHistorialVisible] = useState(false);
    const [historialCambios, setHistorialCambios] = useState([]);
    const [proyectoSeleccionado, setProyectoSeleccionado] = useState(null);

    const obtenerHistorial = async (idProyecto) => {
        try {
            const response = await fetch(`http://localhost:8080/api/proyectos/${idProyecto}/historial`);
            const data = await response.json();
            setHistorialCambios(data);
            setHistorialVisible(true);
        } catch (error) {
            console.error("Error al obtener historial:", error);
        }
    };

    const handleIntentarAgregar = () => {
        if (proyectosUsuario.length > 0) {
            alert("Ya tienes un proyecto registrado. Solo puedes tener uno.");
            return;
        }
        setFormularioVisible(true);
    };

    const handleGuardarComoBorrador = async () => {
        if (!user) return;

        const convocatoriaId = convocatoriasInscrito.find((c) => c.nombre === nuevoProyecto.convocatoria?.nombre)?.id;
        const convocatoriaSeleccionada = convocatoriasInscrito.find(
            (c) => c.nombre === nuevoProyecto.convocatoria?.nombre
        );
        const datosProyecto = {
            ...nuevoProyecto,
            convocatoria: {id: convocatoriaSeleccionada?.id},
            institucion: nuevoProyecto.institucion || "Sin institución",
            fechaRegistro: new Date().toLocaleDateString("es-MX"),
            estado: "Borrador",
            correo: user.correo,
            fase: {
                id: convocatoriaSeleccionada?.faseTipoId,
                nombre: convocatoriaSeleccionada?.faseNombre,
            },
        };

        try {
            let response;
            if (editandoProyectoId) {
                // 🔁 Actualizar proyecto existente
                response = await fetch(`http://localhost:8080/api/proyectos/${editandoProyectoId}`, {
                    method: "PUT",
                    headers: {"Content-Type": "application/json"},
                    body: JSON.stringify({...datosProyecto, id: editandoProyectoId}),
                });
            } else {
                // 🆕 Crear nuevo borrador
                const token = localStorage.getItem("token");
                response = await fetch("http://localhost:8080/api/proyectos", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(datosProyecto),
                });
            }

            if (!response.ok) {
                const errorText = await response.text();
                console.error("Error al guardar borrador:", errorText);
                throw new Error("Error al guardar el borrador: " + errorText);
            }

            const proyectoGuardado = await response.json();
            const nuevosProyectos = editandoProyectoId
                ? proyectosUsuario.map((p) => (p.id === editandoProyectoId ? proyectoGuardado : p))
                : [...proyectosUsuario, proyectoGuardado];

            setProyectosUsuario(nuevosProyectos);
            setFormularioVisible(false);
            setMostrarPrevisualizacion(false);
            setNuevoProyecto({});
            setEditandoProyectoId(null);
            alert("Proyecto guardado como borrador");
        } catch (error) {
            console.error("Error guardando borrador:", error);
            alert("Hubo un error al guardar el borrador");
        }
    };

    const obtenerConvocatoriasInscrito = async () => {
        const token = localStorage.getItem("token");

        if (!token) {
            console.error("❌ No hay token disponible en localStorage");
            return;
        }

        try {
            console.log("🧪 Enviando token:", token);

            const response = await fetch("http://localhost:8080/api/convocatorias/mis-inscripciones", {
                method: "GET", // ✅ Declarado explícitamente
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error("❌ Error status:", response.status);
                console.error("❌ Error message:", errorText);
                return;
            }

            const data = await response.json();
            console.log("✅ Convocatorias inscritas:", data);
            setConvocatoriasInscrito(data);
        } catch (error) {
            console.error("❌ Error al obtener convocatorias inscritas", error);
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

    const handleActualizarProyecto = async () => {
        if (!user || !editandoProyectoId) {
            alert("No hay proyecto seleccionado para editar.");
            return;
        }
        const convocatoriaSeleccionada = convocatoriasInscrito.find(
            (c) => c.nombre === nuevoProyecto.convocatoria?.nombre
        );

        const proyectoActualizado = {
            ...nuevoProyecto,
            id: editandoProyectoId,
            correo: user.correo,
            fechaRegistro: new Date().toLocaleDateString("es-MX"), // Opcional: actualiza fecha si necesario
            estado:
                convocatoriasDisponibles.find((c) => c.nombre === nuevoProyecto.convocatoria?.nombre)?.estado ||
                "Activo",
            convocatoria: {
                id: convocatoriaSeleccionada?.id,
            },
            fase: {
                id: convocatoriaSeleccionada?.faseTipoId,
                nombre: convocatoriaSeleccionada?.faseNombre,
            },
        };

        try {
            const response = await fetch(`http://localhost:8080/api/proyectos/${editandoProyectoId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(proyectoActualizado),
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error("Error al actualizar proyecto:", errorText);
                alert("Error al actualizar el proyecto.");
                return;
            }

            const actualizado = await response.json();

            // Actualiza lista local
            const nuevosProyectos = proyectosUsuario.map((p) => (p.id === editandoProyectoId ? actualizado : p));
            setProyectosUsuario(nuevosProyectos);

            // Limpieza
            setFormularioVisible(false);
            setNuevoProyecto({});
            setEditandoProyectoId(null);
            alert("Proyecto actualizado con éxito.");
        } catch (error) {
            console.error("Error de red al actualizar:", error);
            alert("Error de red al actualizar el proyecto.");
        }
    };

    const handleGuardar = async () => {
        if (!user) return;

        // ✅ Verificar inscripción a la convocatoria seleccionada
        const inscrito = convocatoriasInscrito.some((conv) => conv.nombre === nuevoProyecto.convocatoria?.nombre);

        if (!inscrito) {
            alert("No estás inscrito en esta convocatoria. Debes inscribirte primero.");
            return;
        }

        const proyectoCompleto = {
            ...nuevoProyecto,
            convocatoriaId: convocatoriasInscrito.find((c) => c.nombre === nuevoProyecto.convocatoria?.nombre)?.id,
            institucion: nuevoProyecto.institucion || "Sin institución",
            fechaRegistro: new Date().toLocaleDateString(),
            estado: convocatorias.find((c) => c.nombre === nuevoProyecto.convocatoria?.nombre)?.estado || "Sin estado",
            correo: user?.correo || "",
        };

        try {
            const token = localStorage.getItem("token");

            const response = await fetch("http://localhost:8080/api/proyectos", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(proyectoCompleto),
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error("Error status:", response.status);
                console.error("Error message:", errorText);
                throw new Error("Error al guardar el proyecto");
            }

            const proyectoGuardado = await response.json();
            setProyecto(proyectoGuardado);
            setProyectosUsuario([...proyectosUsuario, proyectoGuardado]);
            setFormularioVisible(false);

            // ✅ Guardar el ID del proyecto y el máximo de integrantes en localStorage
            localStorage.setItem("proyectoIdEquipo", proyectoGuardado.id.toString());
            const maxIntegrantes =
                convocatorias.find((c) => c.nombre === proyectoGuardado.convocatoria)?.maximoIntegrantes || 4;
            localStorage.setItem("maximoIntegrantesConvocatoria", maxIntegrantes.toString());

            // ✅ Opcional: dejar el ID disponible en el estado también si lo necesitas más adelante
            // setProyectoId(proyectoGuardado.id);

            // ✅ Confirmar y redireccionar
            alert("¡Proyecto registrado exitosamente! Ahora crea tu equipo.");
            router.push("/dashboards/participante/equipo");
        } catch (error) {
            console.error("Error guardando proyecto:", error);
            alert("Error al guardar el proyecto");
        }
    };

    useEffect(() => {
        const convocatoriaGuardada = localStorage.getItem("convocatoriaSeleccionada");
        if (convocatoriaGuardada) {
            const convocatoria = JSON.parse(convocatoriaGuardada);
            setNuevoProyecto({
                ...nuevoProyecto,
                convocatoria: convocatoria, // ✅ pasa todo el objeto Convocatoria
            });
            setModalidadPreseleccionada(convocatoria.modalidad); // esto está bien
            setBloquearConvocatoria(true);
            setFormularioVisible(true);
            localStorage.removeItem("convocatoriaSeleccionada");
        }
    }, []);

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (token) {
            try {
                const decoded = jwtDecode(token);
                setUser({
                    correo: decoded.sub,
                    rol: decoded.rol,
                    nombres: decoded.nombres,
                    apellidoPaterno: decoded.apellidoPaterno,
                    apellidoMaterno: decoded.apellidoMaterno,
                    verificacionDosPasos: decoded.verificacionDosPasos,
                });
                setUsuarioId(decoded.id); // Guarda el id
            } catch (err) {
                console.error("Token inválido", err);
                logout();
            }
        } else {
            logout();
        }

        obtenerConvocatoriasInscrito();

        fetch("http://localhost:8080/api/convocatorias")
        .then((res) => res.json())
        .then((data) => setConvocatorias(data))
        .catch((err) => console.error("Error al cargar convocatorias", err));

        fetch("http://localhost:8080/api/instituciones")
        .then((res) => res.json())
        .then((data) => setInstituciones(data))
        .catch((err) => console.error("Error al cargar instituciones", err));
    }, []);

    useEffect(() => {
        if (usuarioId) {
            fetch(`http://localhost:8080/api/proyectos/usuario/${usuarioId}`)
            .then((res) => res.json())
            .then((proyectos) => {
                if (Array.isArray(proyectos)) {
                    setProyectosUsuario(proyectos);
                } else {
                    setProyectosUsuario([]);
                    console.error("El backend no regresó un array:", proyectos);
                }
            })
            .catch((err) => {
                setProyectosUsuario([]);
                console.error("Error al cargar proyectos del usuario", err);
            });
        }
    }, [usuarioId]);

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
                            activeTab === "Inicio" ? "bg-[#4FA2D4]" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <Home size={20} /> Inicio
                    </button>
                    <button
                        onClick={() => handleNavigate("Equipo", "/dashboards/participante/equipo")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Equipo" ? "bg-[#4FA2D4]" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <Users size={20} /> Equipo
                    </button>
                    <button
                        onClick={() => handleNavigate("Proyecto", "/dashboards/participante/proyecto")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Proyecto" ? "bg-[#4FA2D4]" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <FileText size={20} /> Proyecto
                    </button>
                    <button
                        onClick={() => handleNavigate("Evaluaciones", "/dashboards/participante/evaluaciones")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${
                            activeTab === "Evaluaciones" ? "bg-[#4FA2D4]" : "hover:bg-[#1C3F6A]"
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

                {proyectosUsuario.length === 0 && !formularioVisible && (
                    <div className="text-center mt-32">
                        <p className="text-2xl font-semibold text-gray-700 mb-2">
                            ¡Ups! Parece que no tienes ningún proyecto creado aún.
                        </p>
                        <p className="text-lg text-gray-600 mb-6">¡Agrega uno ahora!</p>
                        <button
                            onClick={() => {
                                setFormularioVisible(true);
                                setBloquearConvocatoria(false); // ✅ Habilita el combobox
                                setNuevoProyecto({}); // ✅ Limpia cualquier dato anterior
                            }}
                            className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600"
                        >
                            Agregar
                        </button>
                    </div>
                )}

                {formularioVisible && (
                    <div className="max-w-4xl mx-auto mt-8">
                        <h2 className="text-3xl font-bold text-[#2E2E2E] mb-6">
                            {editandoProyectoId ? "Editar proyecto" : "Agregar proyecto"}
                        </h2>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <input
                                type="text"
                                placeholder="Título"
                                className="border px-3 py-2 rounded"
                                value={nuevoProyecto.titulo || ""}
                                onChange={(e) => setNuevoProyecto({...nuevoProyecto, titulo: e.target.value})}
                            />

                            <input
                                type="text"
                                placeholder="Categoría"
                                className="border px-3 py-2 rounded"
                                value={nuevoProyecto.categoria || ""}
                                onChange={(e) => setNuevoProyecto({...nuevoProyecto, categoria: e.target.value})}
                            />

                            <input
                                type="text"
                                placeholder="Impacto"
                                className="border px-3 py-2 rounded"
                                value={nuevoProyecto.impacto || ""}
                                onChange={(e) => setNuevoProyecto({...nuevoProyecto, impacto: e.target.value})}
                            />
                            <select
                                className="border px-3 py-2 rounded"
                                value={nuevoProyecto.area_conocimiento || ""}
                                onChange={(e) =>
                                    setNuevoProyecto({...nuevoProyecto, area_conocimiento: e.target.value})
                                }
                            >
                                <option value="">Selecciona un área de conocimiento</option>
                                {areasConocimiento.map((area) => (
                                    <option key={area} value={area}>
                                        {area}
                                    </option>
                                ))}
                            </select>
                            <input
                                type="text"
                                placeholder="Palabras Clave"
                                className="border px-3 py-2 rounded"
                                value={nuevoProyecto.palabrasClave || ""}
                                onChange={(e) => setNuevoProyecto({...nuevoProyecto, palabrasClave: e.target.value})}
                            />

                            <input
                                type="text"
                                placeholder="Presupuesto"
                                className="border px-3 py-2 rounded"
                                value={nuevoProyecto.presupuesto || ""}
                                onChange={(e) => setNuevoProyecto({...nuevoProyecto, presupuesto: e.target.value})}
                            />

                            <select
                                className="border px-3 py-2 rounded"
                                value={
                                    convocatoriasInscrito.find((c) => c.nombre === nuevoProyecto.convocatoria?.nombre)
                                        ?.id || ""
                                }
                                onChange={(e) => {
                                    const selectedId = parseInt(e.target.value);
                                    const selectedConv = convocatoriasInscrito.find((c) => c.id === selectedId);
                                    setNuevoProyecto({
                                        ...nuevoProyecto,
                                        convocatoria: selectedConv || undefined,
                                    });
                                }}
                                disabled={bloquearConvocatoria} // ✅ Solo se bloquea si viene desde el botón
                            >
                                <option value="">Selecciona una convocatoria</option>
                                {convocatoriasInscrito.map((conv) => (
                                    <option key={conv.id} value={conv.id}>
                                        {conv.nombre}
                                    </option>
                                ))}
                            </select>

                            <input
                                type="text"
                                placeholder="Modalidad"
                                className="border px-3 py-2 rounded"
                                value={nuevoProyecto.convocatoria?.modalidad || ""}
                                readOnly
                            />
                            <select
                                className="border px-3 py-2 rounded"
                                value={nuevoProyecto.institucion || ""}
                                onChange={(e) => setNuevoProyecto({...nuevoProyecto, institucion: e.target.value})}
                            >
                                <option value="">Selecciona una institución</option>
                                {instituciones.map((inst) => (
                                    <option key={inst.id} value={inst.nombre}>
                                        {inst.nombre}
                                    </option>
                                ))}
                            </select>

                            <textarea
                                placeholder="Resumen"
                                className="col-span-2 border px-3 py-2 rounded h-24"
                                value={nuevoProyecto.resumen || ""}
                                onChange={(e) => setNuevoProyecto({...nuevoProyecto, resumen: e.target.value})}
                            />

                            <textarea
                                placeholder="Metodología"
                                className="col-span-2 border px-3 py-2 rounded h-24"
                                value={nuevoProyecto.metodologia || ""}
                                onChange={(e) => setNuevoProyecto({...nuevoProyecto, metodologia: e.target.value})}
                            />

                            <textarea
                                placeholder="Impacto Social"
                                className="col-span-2 border px-3 py-2 rounded h-24"
                                value={nuevoProyecto.impacto_social || ""}
                                onChange={(e) => setNuevoProyecto({...nuevoProyecto, impacto_social: e.target.value})}
                            />
                        </div>

                        {/* Botones (Agregar / Actualizar) */}
                        {editandoProyectoId ? (
                            <div className="mt-6 flex justify-between gap-4">
                                <button
                                    onClick={() => setMostrarPrevisualizacion(true)}
                                    className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600"
                                >
                                    Previsualizar
                                </button>
                                <button
                                    onClick={handleGuardarComoBorrador}
                                    className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
                                >
                                    Guardar como borrador
                                </button>
                                <button
                                    onClick={handleActualizarProyecto}
                                    className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
                                >
                                    Actualizar proyecto
                                </button>
                                <button
                                    onClick={() => setFormularioVisible(false)}
                                    className="bg-gray-300 text-gray-800 px-4 py-2 rounded hover:bg-gray-400"
                                >
                                    Cancelar
                                </button>
                            </div>
                        ) : (
                            <div className="mt-6 flex justify-between gap-4">
                                <button
                                    onClick={() => setMostrarPrevisualizacion(true)}
                                    className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600"
                                >
                                    Previsualizar
                                </button>
                                <button
                                    onClick={handleGuardarComoBorrador}
                                    className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
                                >
                                    Guardar como borrador
                                </button>
                                <button
                                    onClick={() => {
                                        setFormularioVisible(false);
                                        setNuevoProyecto({});
                                        setEditandoProyectoId(null);
                                    }}
                                    className="bg-gray-300 text-gray-800 px-4 py-2 rounded hover:bg-gray-400"
                                >
                                    Cancelar
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {mostrarPrevisualizacion && (
                    <div className="mt-10 p-6 bg-white rounded-xl shadow border max-w-4xl mx-auto">
                        <h3 className="text-xl font-bold text-[#0A2E5C] mb-4">Previsualización del Proyecto</h3>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <p>
                                <strong>Título:</strong> {nuevoProyecto.titulo}
                            </p>
                            <p>
                                <strong>Categoría:</strong> {nuevoProyecto.categoria}
                            </p>
                            <p>
                                <strong>Impacto:</strong> {nuevoProyecto.impacto}
                            </p>
                            <p>
                                <strong>Área de conocimiento:</strong> {nuevoProyecto.area_conocimiento}
                            </p>
                            <p>
                                <strong>Palabras clave:</strong> {nuevoProyecto.palabrasClave}
                            </p>
                            <p>
                                <strong>Presupuesto:</strong> {nuevoProyecto.presupuesto}
                            </p>
                            <p>
                                <strong>Convocatoria:</strong> {nuevoProyecto.convocatoria?.nombre}
                            </p>
                            <p>
                                <strong>Modalidad:</strong> {nuevoProyecto.convocatoria?.modalidad}
                            </p>
                            <p>
                                <strong>Institución:</strong> {nuevoProyecto.institucion}
                            </p>
                        </div>
                        <div className="mt-4">
                            <p>
                                <strong>Resumen:</strong>
                            </p>
                            <p className="text-gray-700">{nuevoProyecto.resumen}</p>
                        </div>
                        <div className="mt-4">
                            <p>
                                <strong>Metodología:</strong>
                            </p>
                            <p className="text-gray-700">{nuevoProyecto.metodologia}</p>
                        </div>
                        <div className="mt-4">
                            <p>
                                <strong>Impacto social:</strong>
                            </p>
                            <p className="text-gray-700">{nuevoProyecto.impacto_social}</p>
                        </div>

                        <div className="flex justify-end gap-4 mt-6">
                            <button
                                onClick={handleGuardar}
                                className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
                            >
                                Confirmar y Enviar
                            </button>
                            <button
                                onClick={() => setMostrarPrevisualizacion(false)}
                                className="bg-gray-300 text-gray-800 px-6 py-2 rounded hover:bg-gray-400"
                            >
                                Volver a editar
                            </button>
                        </div>
                    </div>
                )}

                {proyectosUsuario.length > 0 && !formularioVisible && (
                    <>
                        {/* Tarjetas de proyectos */}
                        <div className="grid grid-cols-1 gap-6 mt-12">
                            {proyectosUsuario.map((p) => (
                                <div key={p.id} className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
                                    <div className="grid grid-cols-2 gap-6 text-sm">
                                        <div>
                                            <h2 className="text-2xl font-bold text-[#0A2E5C] mb-4">{p.titulo}</h2>
                                            <h3 className="font-semibold">Resumen del Proyecto</h3>
                                            <p className="text-gray-700 mt-1">{p.resumen}</p>

                                            <h4 className="font-semibold mt-4">Palabras Clave</h4>
                                            <p className="text-gray-700 mt-1">{p.palabrasClave}</p>

                                            {/* Si tu backend no regresa fase o estado, puedes omitir estas dos */}
                                            {/* <h4 className="font-semibold mt-4">Fase Actual</h4>
                            <p>
                                <strong>Fase:</strong> {p.faseNombre || "Sin fase registrada"}
                            </p> */}
                                            <h4 className="font-semibold mt-4">Estado del Proyecto</h4>
                                            <p
                                                className={`font-medium ${
                                                    p.estado === "Borrador"
                                                        ? "text-yellow-500"
                                                        : p.estado === "Cerrado"
                                                        ? "text-red-500"
                                                        : "text-green-600"
                                                }`}
                                            >
                                                {p.estado} ●
                                            </p>
                                        </div>

                                        <div>
                                            <p>
                                                <strong>Categoría:</strong> {p.categoria}
                                            </p>
                                            <p>
                                                <strong>Institución:</strong> {p.institucion}
                                            </p>
                                            <p>
                                                <strong>Fecha registro:</strong> {p.fechaRegistro}
                                            </p>
                                            <p>
                                                <strong>Presupuesto:</strong> {p.presupuesto}
                                            </p>
                                            <p>
                                                <strong>Impacto:</strong> {p.impacto}
                                            </p>
                                            <p>
                                                <strong>Convocatoria:</strong> {p.convocatoriaNombre}
                                            </p>
                                        </div>
                                    </div>
                                    {["Borrador", "Abierta", "En revisión"].includes(p.estado) && (
                                        <div className="mt-4 flex flex-wrap items-center gap-4">
                                            <button
                                                onClick={() => {
                                                    setFormularioVisible(true);
                                                    setNuevoProyecto({
                                                        ...p,
                                                        convocatoria: convocatorias.find(
                                                            (c) => c.nombre === p.convocatoria?.nombre
                                                        ),
                                                    });
                                                    setEditandoProyectoId(p.id);
                                                }}
                                                className="bg-indigo-500 text-white px-4 py-2 rounded hover:bg-indigo-600"
                                            >
                                                Editar
                                            </button>

                                            <button
                                                onClick={() => {
                                                    setProyectoSeleccionado(p);
                                                    obtenerHistorial(p.id);
                                                }}
                                                className="text-sm text-blue-600 hover:underline"
                                            >
                                                Ver historial
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        {/* Botones generales fuera de la tarjeta */}
                        <div className="flex gap-4 mt-6">
                            {/* Botón Agregar */}

                            {proyectosUsuario.length === 0 ? (
                                <button
                                    onClick={handleIntentarAgregar}
                                    className="bg-blue-500 text-white px-8 py-3 rounded hover:bg-blue-600 transition"
                                >
                                    Agregar
                                </button>
                            ) : (
                                <button
                                    disabled
                                    className="bg-gray-300 text-gray-500 px-8 py-3 rounded cursor-not-allowed"
                                    title="Solo puedes registrar un proyecto. Edita o elimina el actual si deseas cambiarlo."
                                >
                                    Agregar
                                </button>
                            )}

                            <button
                                onClick={() => setMostrarFormularioEliminar((prev) => !prev)}
                                className="bg-red-500 text-white px-5 py-2 rounded hover:bg-red-600"
                            >
                                Eliminar proyecto
                            </button>
                        </div>
                    </>
                )}

                {mostrarFormularioEliminar && (
                    <div className="mt-4">
                        <label className="block mb-2 text-sm text-gray-700">Selecciona el proyecto a eliminar:</label>
                        <select
                            className="border px-3 py-2 rounded w-full max-w-sm"
                            onChange={(e) => setProyectoAEliminar(e.target.value)}
                            value={proyectoAEliminar}
                        >
                            <option value="">-- Selecciona --</option>
                            {proyectosUsuario.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.titulo}
                                </option>
                            ))}
                        </select>

                        <button
                            onClick={async () => {
                                if (!proyectoAEliminar) return alert("Selecciona un proyecto primero");
                                const confirmar = confirm("¿Estás seguro de que deseas eliminar este proyecto?");
                                if (confirmar) {
                                    try {
                                        const res = await fetch(
                                            `http://localhost:8080/api/proyectos/${proyectoAEliminar}`,
                                            {
                                                method: "DELETE",
                                            }
                                        );

                                        if (!res.ok) throw new Error("Error al eliminar el proyecto");

                                        alert("Proyecto eliminado exitosamente");
                                        setProyectoAEliminar("");
                                        setMostrarFormularioEliminar(false);

                                        // Recargar proyectos actualizados
                                        const proyectosRes = await fetch(
                                            `http://localhost:8080/api/proyectos?correo=${user?.correo}`
                                        );
                                        const proyectosActualizados = await proyectosRes.json();
                                        setProyectosUsuario(proyectosActualizados);
                                    } catch (err) {
                                        console.error("Error eliminando proyecto:", err);
                                        alert("Hubo un error al eliminar el proyecto.");
                                    }
                                }
                            }}
                            className="mt-3 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                        >
                            Confirmar eliminación
                        </button>
                    </div>
                )}
                {historialVisible && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
                        <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto shadow-lg">
                            <h2 className="text-xl font-bold mb-4">Historial de cambios del proyecto</h2>
                            {historialCambios.length === 0 ? (
                                <p>No hay cambios registrados.</p>
                            ) : (
                                <ul className="divide-y divide-gray-200">
                                    {historialCambios.map((cambio, index) => (
                                        <li key={index} className="py-2">
                                            <p>
                                                <strong>Campo:</strong> {cambio.campoModificado}
                                            </p>
                                            <p>
                                                <strong>Antes:</strong> {cambio.valorAnterior || "—"}
                                            </p>
                                            <p>
                                                <strong>Después:</strong> {cambio.valorNuevo || "—"}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                <strong>Fecha:</strong> {new Date(cambio.fechaCambio).toLocaleString()}
                                            </p>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            <div className="mt-4 text-right">
                                <button
                                    onClick={() => setHistorialVisible(false)}
                                    className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                                >
                                    Cerrar
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
