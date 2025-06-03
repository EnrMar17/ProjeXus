"use client";

import {useEffect, useState, useRef} from "react";
import {useRouter} from "next/navigation";
import {jwtDecode} from "jwt-decode";
import ModalInfo from "@/components/ui/ModalInfo";
import InputIcon from "@/components/ui/InputIcon";
import TextareaIcon from "@/components/ui/TextareaIcon";
import {supabase} from "@/lib/supabase";

import {
    Home,
    Users,
    FileText,
    ClipboardList,
    UserCircle,
    Bell,
    CheckCircle,
    FilePlus,
    Tag,
    Target,
    Layers,
    Type,
    DollarSign,
    Building2,
    BookOpenText,
    BookOpen,
    ListChecks,
} from "lucide-react";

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

interface ProyectoDetalleDTO {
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
    correo: string;
    areaConocimiento: string;
    metodologia: string;
    impactoSocial: string;
    documentos: string; // URL PDF
    // Puedes traer solo los campos de Convocatoria que te interesan:
    convocatoria: {
        id: number;
        nombre: string;
        modalidad: string;
        estado: string;
        // ...agrega lo que necesitas mostrar
    };
    // Si necesitas mostrar datos del equipo, agrégalo igual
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
    const [convocatoriaActiva, setConvocatoriaActiva] = useState(false);

    const [mostrarFormularioEliminar, setMostrarFormularioEliminar] = useState(false);
    const [proyectoAEliminar, setProyectoAEliminar] = useState<string>("");
    const profileRef = useRef<HTMLDivElement>(null);
    const [mostrarPrevisualizacion, setMostrarPrevisualizacion] = useState(false);
    const [editandoProyectoId, setEditandoProyectoId] = useState<number | null>(null);
    const [modalInfo, setModalInfo] = useState({
        mostrar: false,
        titulo: "",
        descripcion: "",
    });
    const [modalConfirm, setModalConfirm] = useState({
        mostrar: false,
        mensaje: "",
        onConfirm: () => {},
    });
    const [modalidadPreseleccionada, setModalidadPreseleccionada] = useState<string | null>(null);
    const [bloquearConvocatoria, setBloquearConvocatoria] = useState(false);
    const [proyectoId, setProyectoId] = useState(null);
    const [usuarioId, setUsuarioId] = useState<number | null>(null);
    const [proyectosUsuario, setProyectosUsuario] = useState<ProyectoUsuarioDTO[]>([]);
    const [mostrarAdvertencia, setMostrarAdvertencia] = useState(false);

    const convocatoriasUsadas = proyectosUsuario.map((p) => p.convocatoria);
    const convocatoriasDisponibles = editandoProyectoId
        ? convocatorias
        : convocatorias.filter((conv) => !convocatoriasUsadas.includes(conv.nombre));

    const [historialVisible, setHistorialVisible] = useState(false);
    const [historialCambios, setHistorialCambios] = useState([]);
    const [proyectoSeleccionado, setProyectoSeleccionado] = useState(null);
    const [mostrarModal, setMostrarModal] = useState(false);
    const [tituloModal, setTituloModal] = useState("");
    const [descripcionModal, setDescripcionModal] = useState("");
    const [archivoPDF, setArchivoPDF] = useState<File | null>(null);
    const [pdfURL, setPdfURL] = useState<string | null>(null);
    const [proyectoDetalle, setProyectoDetalle] = useState<ProyectoDetalleDTO | null>(null);
    const [mostrarDetalle, setMostrarDetalle] = useState(false);
    const [proyectoExpandidoId, setProyectoExpandidoId] = useState<number | null>(null);
    const [detalleExpandido, setDetalleExpandido] = useState<ProyectoDetalleDTO | null>(null);
    const [cargandoDetalle, setCargandoDetalle] = useState(false);

    const handleExpandirTarjeta = async (id: number) => {
        if (proyectoExpandidoId === id) {
            // Si ya está expandida, cierra
            setProyectoExpandidoId(null);
            setDetalleExpandido(null);
            return;
        }
        setCargandoDetalle(true);
        setProyectoExpandidoId(id);
        try {
            const response = await fetch(`http://localhost:8080/api/proyectos/${id}/detalle`);
            if (!response.ok) throw new Error("Error al obtener detalle");
            const data = await response.json();
            setDetalleExpandido(data);
        } catch {
            alert("No se pudo obtener el detalle del proyecto");
            setDetalleExpandido(null);
            setProyectoExpandidoId(null);
        } finally {
            setCargandoDetalle(false);
        }
    };

    const handleEditarProyecto = async (proyectoId: number) => {
        try {
            const response = await fetch(`http://localhost:8080/api/proyectos/${proyectoId}/detalle`);
            if (!response.ok) throw new Error("Error al obtener detalle");
            const detalle = await response.json();

            // Llenar todos los campos del formulario
            setNuevoProyecto({
                id: detalle.id,
                titulo: detalle.titulo,
                categoria: detalle.categoria,
                impacto: detalle.impacto,
                area_conocimiento: detalle.areaConocimiento,
                palabrasClave: detalle.palabrasClave,
                presupuesto: detalle.presupuesto,
                resumen: detalle.resumen,
                metodologia: detalle.metodologia,
                institucion: detalle.institucion,
                fechaRegistro: detalle.fechaRegistro,
                estado: detalle.estado,
                convocatoria:
                    convocatoriasInscrito.find((c) => c.id === detalle.convocatoria.id) || detalle.convocatoria,
                documentos: detalle.documentos, // url del PDF
            });
            setPdfURL(detalle.documentos || null); // vista previa del PDF ya cargado
            setFormularioVisible(true);
            setEditandoProyectoId(proyectoId);
        } catch (err) {
            alert("Error cargando el proyecto para editar.");
        }
    };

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
            setModalInfo({
                mostrar: true,
                titulo: "Ya tienes un proyecto registrado",
                descripcion: "Solo puedes registrar un proyecto por convocatoria.",
            });
            return;
        }

        setFormularioVisible(true);
    };

    const subirPDFyObtenerURL = async () => {
        if (!archivoPDF) return null;
        // Usa user.correo o un ID único para evitar colisiones
        const nombreArchivo = `proyectos/${user.correo}_${Date.now()}.pdf`;
        const {data, error} = await supabase.storage
        .from("proyectos") // <--- Asegúrate que el bucket se llame así
        .upload(nombreArchivo, archivoPDF, {cacheControl: "3600", upsert: false});

        if (error) {
            setModalInfo({
                mostrar: true,
                titulo: "Error al subir PDF",
                descripcion: "No se pudo subir el archivo PDF: " + error.message,
            });
            return null;
        }

        // Obtiene la URL pública
        const {data: urlData} = supabase.storage.from("proyectos").getPublicUrl(nombreArchivo);

        return urlData?.publicUrl || null;
    };

    /*type InputIconProps = {
        icon: React.ReactNode;
        placeholder: string;
        value: string;
        onChange?: (value: string) => void;
        readOnly?: boolean;
    };*/

    /*function InputIcon({icon, placeholder, value, onChange, readOnly = false}) {
        console.log("Render InputIcon");
        return (
            <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">{icon}</div>
                <input
                    type="text"
                    placeholder={placeholder}
                    className={`w-full pl-11 pr-4 py-3 border ${
                        readOnly ? "bg-gray-100" : "bg-white"
                    } border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]`}
                    value={value ?? ""}
                    onChange={(e) => {
                        if (onChange && !readOnly) {
                            onChange(e.target.value);
                        }
                    }}
                    readOnly={readOnly}
                />
            </div>
        );
    }*/

    function SelectIcon({icon, value, onChange, options, placeholder, readOnly = false, disabled = false}) {
        return (
            <div className="relative">
                <div className="absolute left-3 top-3.5 text-gray-400">{icon}</div>
                <select
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]"
                    value={value || ""}
                    onChange={(e) => !readOnly && !disabled && onChange?.(e.target.value)}
                    disabled={readOnly || disabled} // <----- AQUÍ debe ir tu disabled
                >
                    <option value="">{placeholder}</option>
                    {options.map((opt) => (
                        <option key={opt.value || opt} value={opt.value || opt}>
                            {opt.label || opt}
                        </option>
                    ))}
                </select>
            </div>
        );
    }

    /*function TextareaIcon({icon, placeholder, value, onChange}) {
        return (
            <div className="relative">
                <div className="absolute left-3 top-3.5 text-gray-400">{icon}</div>
                <textarea
                    placeholder={placeholder}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg h-32 focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]"
                    value={value || ""}
                    onChange={(e) => onChange(e.target.value)}
                />
            </div>
        );
    }*/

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
            setEditandoProyectoId(null);
            setNuevoProyecto({});
            setModalInfo({
                mostrar: true,
                titulo: "Proyecto guardado como borrador",
                descripcion: "Tu proyecto se ha guardado correctamente.",
            });
        } catch (error) {
            setModalInfo({
                mostrar: true,
                titulo: "Error al guardar",
                descripcion: "Ocurrió un problema al intentar guardar tu borrador. Intenta de nuevo.",
            });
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
                method: "GET",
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

            // 🔍 Aquí evaluamos si hay alguna convocatoria inscrita
            if (Array.isArray(data) && data.length > 0) {
                setConvocatoriaActiva(true);
            } else {
                setConvocatoriaActiva(false);
            }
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
        if (!usuarioId) return;
        console.log("Usuario ID: ", usuarioId);
        fetch(`http://localhost:8080/api/usuarios/institucion-por-usuario/${usuarioId}`)
        .then((res) => res.text())
        .then((nombreInstitucion) => {
            setNuevoProyecto((prev) => {
                const actualizado = {...prev, institucion: nombreInstitucion};
                console.log("🚀 Institución en estado:", actualizado.institucion); // ← AHORA SÍ
                return actualizado;
            });
        })

        .catch((err) => console.error("❌ Error al obtener nombre de institución", err));
    }, [usuarioId]);

    useEffect(() => {
        const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");
        if (usuario?.institucion && !nuevoProyecto.institucion) {
            setNuevoProyecto((prev) => ({
                ...prev,
                institucion: usuario.institucion,
            }));
        }

        obtenerConvocatoriasInscrito();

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
            setEditandoProyectoId(null);
            alert("Proyecto actualizado con éxito.");
        } catch (error) {
            console.error("Error de red al actualizar:", error);
            alert("Error de red al actualizar el proyecto.");
        }
    };

    const handleGuardar = async () => {
        if (!user) return;

        // Verificar inscripción a la convocatoria seleccionada
        const inscrito = convocatoriasInscrito.some((conv) => conv.nombre === nuevoProyecto.convocatoria?.nombre);
        if (!inscrito) {
            alert("No estás inscrito en esta convocatoria. Debes inscribirte primero.");
            return;
        }

        // 🚩 Verifica que hayas subido el archivo
        if (!archivoPDF) {
            alert("Por favor, adjunta el archivo PDF del proyecto.");
            return;
        }

        let urlPDF = "";
        try {
            // 1. Subir el PDF a Supabase Storage
            const nombreArchivo = `${user.correo.replace(/[^a-zA-Z0-9]/g, "_")}_${Date.now()}.pdf`;
            const {data, error} = await supabase.storage
            .from("proyectos-pdfs")
            .upload(nombreArchivo, archivoPDF, {contentType: "application/pdf"});

            if (error) throw error;

            // 2. Obtener URL pública
            const {data: publicUrlData} = supabase.storage.from("proyectos-pdfs").getPublicUrl(nombreArchivo);

            urlPDF = publicUrlData?.publicUrl;
            if (!urlPDF) throw new Error("No se pudo obtener la URL pública del PDF.");
        } catch (err) {
            alert("❌ Error al subir el PDF: " + (err?.message || err));
            return;
        }

        const convocatoriaSeleccionada = convocatoriasInscrito.find(
            (c) => c.id === (nuevoProyecto.convocatoria?.id || nuevoProyecto.convocatoria)
        );

        console.log("Convocatoria seleccionada:", convocatoriaSeleccionada);

        const proyectoCompleto = {
            ...nuevoProyecto,
            convocatoriaId: convocatoriaSeleccionada?.id,
            faseTipoId: convocatoriaSeleccionada?.faseTipoId, // <-- Aquí lo garantizas
            institucion: nuevoProyecto.institucion || "Sin institución",
            fechaRegistro: new Date().toLocaleDateString(),
            estado: convocatoriaSeleccionada?.estado || "Sin estado",
            correo: user?.correo || "",
            documentoPdfUrl: urlPDF,
        };

        console.log("proyectoCompleto a enviar:", proyectoCompleto);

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

            // Guardar el ID del proyecto y el máximo de integrantes en localStorage
            localStorage.setItem("proyectoIdEquipo", proyectoGuardado.id.toString());
            const maxIntegrantes =
                convocatorias.find((c) => c.nombre === proyectoGuardado.convocatoria)?.maximoIntegrantes || 4;
            localStorage.setItem("maximoIntegrantesConvocatoria", maxIntegrantes.toString());

            // Confirmar y redireccionar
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

            setNuevoProyecto((prev) => ({
                ...prev,
                convocatoria: convocatoria,
            }));

            setModalidadPreseleccionada(convocatoria.modalidad);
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

    const validarCampos = () => {
        const {
            titulo,
            categoria,
            impacto,
            area_conocimiento,
            palabrasClave,
            presupuesto,
            resumen,
            metodologia,
            institucion,
            convocatoria,
        } = nuevoProyecto;

        return (
            titulo?.trim() &&
            categoria?.trim() &&
            impacto?.trim() &&
            area_conocimiento?.trim() &&
            palabrasClave?.trim() &&
            presupuesto?.trim() &&
            resumen?.trim() &&
            metodologia?.trim() &&
            institucion?.trim() &&
            convocatoria?.id // ✅ esto valida que exista una convocatoria válida
        );
    };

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
                            activeTab === "Inicio" ? "bg-[#4FA2D4]" : "hover:bg-[#1C3F6A]"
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
                            activeTab === "Proyecto" ? "bg-[#4FA2D4]" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <FileText size={20} /> Proyecto
                    </button>
                    <button
                        onClick={() => handleNavigate("Equipo", "/dashboards/participante/equipo")}
                        className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
                            activeTab === "Equipo" ? "bg-[#4FA2D4]" : "hover:bg-[#1C3F6A]"
                        }`}
                    >
                        <Users size={20} /> Equipo
                    </button>

                    <button
                        onClick={() => handleNavigate("Evaluaciones", "/dashboards/participante/evaluaciones")}
                        className={`flex items-center gap-2 px-4 py-2 rounded cursor-pointer ${
                            activeTab === "Evaluaciones" ? "bg-[#4FA2D4]" : "hover:bg-[#1C3F6A]"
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
                        className="bg-[#4FA2D4] text-white p-2 rounded-full cursor-pointer hover:bg-[#3b90c3]"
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

                {!convocatoriaActiva ? (
                    <div className="flex flex-col items-center justify-center mt-24 px-6">
                        <div className="bg-white p-10 rounded-2xl shadow-xl max-w-2xl w-full text-center border border-[#D6ECF5]">
                            <div className="mb-6">
                                <img
                                    src="/projeXus-ilustracion.svg" // usa aquí una imagen institucional SVG o PNG decorativa
                                    alt="Ilustración convocatoria"
                                    className="mx-auto h-28"
                                />
                            </div>
                            <h1 className="text-3xl font-bold text-[#1C3F6A] mb-4">¡No tan rápido!</h1>
                            <p className="text-md text-gray-700 mb-6 px-6">
                                Para comenzar a crear tu proyecto, primero debes inscribirte a una convocatoria activa.
                                Explora las opciones disponibles y forma parte de una experiencia única en ProjeXus.
                            </p>
                            <button
                                onClick={() => router.push("/dashboards/participante/convocatorias")}
                                className="bg-[#4FA2D4] hover:bg-[#3e8cbf] text-white font-semibold py-3 px-6 rounded-full transition duration-300 cursor-pointer"
                            >
                                Ver convocatorias disponibles
                            </button>
                        </div>
                    </div>
                ) : proyectosUsuario.length === 0 && !formularioVisible ? (
                    <div className="flex flex-col items-center justify-center mt-24 px-6">
                        <div className="bg-white p-10 rounded-2xl shadow-xl max-w-3xl w-full text-center border border-gray-100">
                            {/* Imagen opcional arriba */}
                            <div className="mb-6">
                                <img
                                    src="/idealaunch.svg" // reemplaza con tu ilustración
                                    alt="Ilustración proyecto"
                                    className="mx-auto h-28"
                                />
                            </div>

                            <h2 className="text-3xl font-bold text-[#1C3F6A] mb-3">
                                ¡Aún no tienes un proyecto registrado!
                            </h2>
                            <p className="text-md text-gray-600 mb-6">
                                ¿Qué esperas? Comienza tu propuesta y hazla realidad con ProjeXus.
                            </p>

                            <button
                                onClick={() => {
                                    setFormularioVisible(true);
                                    setBloquearConvocatoria(false);

                                    setArchivoPDF(null);
                                    setPdfURL(null);

                                    // Solo reinicia si no estás editando
                                    if (!editandoProyectoId) {
                                        setNuevoProyecto((prev) => ({
                                            ...prev,
                                            titulo: "",
                                            categoria: "",
                                            impacto: "",
                                            area_conocimiento: "",
                                            palabrasClave: "",
                                            presupuesto: "",
                                            convocatoria: undefined,
                                            resumen: "",
                                            metodologia: "",
                                            impacto_social: "",
                                            // deja institucion como está
                                        }));
                                    }
                                }}
                                className="bg-[#4FA2D4] cursor-pointer hover:bg-[#3e8cbf] text-white px-8 py-3 rounded-full font-semibold transition duration-300 flex items-center justify-center gap-2 mx-auto"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-5 w-5"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                                </svg>
                                Crear proyecto
                            </button>
                        </div>
                    </div>
                ) : null}

                {formularioVisible && (
                    <div className="max-w-6xl mx-auto mt-10 bg-white shadow-2xl rounded-3xl px-12 py-12 border border-gray-100">
                        <h2 className="text-4xl font-bold text-[#1C3F6A] mb-10 text-center">
                            {editandoProyectoId ? "Editar proyecto" : "Registra tu proyecto"}
                        </h2>

                        {/* 📋 DATOS GENERALES */}
                        <h3 className="text-lg font-bold text-[#4FA2D4] mb-4 border-l-4 border-[#4FA2D4] pl-3">
                            Datos generales
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <InputIcon
                                icon={<FileText />}
                                placeholder="Título del proyecto"
                                value={nuevoProyecto.titulo || ""}
                                onChange={(v) => setNuevoProyecto((prev) => ({...prev, titulo: v}))}
                                readOnly={false}
                            />

                            <InputIcon
                                icon={<Tag />}
                                placeholder="Categoría"
                                value={nuevoProyecto.categoria || ""}
                                onChange={(v) => setNuevoProyecto((prev) => ({...prev, categoria: v}))}
                            />
                            <SelectIcon
                                icon={<Layers />}
                                value={nuevoProyecto.area_conocimiento || ""}
                                onChange={(v) => setNuevoProyecto((prev) => ({...prev, area_conocimiento: v}))}
                                options={areasConocimiento.map((area) => ({value: area, label: area}))}
                                placeholder="Área de conocimiento"
                            />
                            <InputIcon
                                icon={<Type />}
                                placeholder="Palabras clave"
                                value={nuevoProyecto.palabrasClave || ""}
                                onChange={(v) => setNuevoProyecto((prev) => ({...prev, palabrasClave: v}))}
                            />
                            <InputIcon
                                icon={<DollarSign />}
                                placeholder="Presupuesto estimado"
                                value={nuevoProyecto.presupuesto || ""}
                                onChange={(v) => setNuevoProyecto((prev) => ({...prev, presupuesto: v}))}
                            />
                        </div>

                        {/* 📂 CONVOCATORIA */}
                        <h3 className="text-lg font-bold text-[#4FA2D4] mt-12 mb-4 border-l-4 border-[#4FA2D4] pl-3">
                            Convocatoria
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <SelectIcon
                                icon={<ClipboardList />}
                                value={nuevoProyecto.convocatoria?.id || ""}
                                onChange={(v) => {
                                    const selected = convocatoriasInscrito.find((c) => c.id === parseInt(v));
                                    setNuevoProyecto((prev) => ({
                                        ...prev,
                                        convocatoria: selected,
                                    }));
                                }}
                                options={convocatoriasInscrito.map((c) => ({
                                    value: c.id,
                                    label: c.nombre,
                                }))}
                                placeholder="Selecciona una convocatoria"
                                disabled={!!editandoProyectoId} // ¡Así siempre estará bloqueado solo en edición!
                            />

                            <InputIcon
                                icon={<ClipboardList />}
                                placeholder="Modalidad"
                                value={
                                    nuevoProyecto.convocatoria?.modalidad === "equipos"
                                        ? "Convocatoria por equipos"
                                        : "Convocatoria individual"
                                }
                                readOnly={true}
                            />

                            <InputIcon
                                icon={<Building2 />}
                                placeholder="Institución"
                                value={nuevoProyecto.institucion || ""}
                                readOnly
                            />
                        </div>

                        {/* 🧾 CONTENIDO DEL PROYECTO */}
                        <h3 className="text-lg font-bold text-[#4FA2D4] mt-12 mb-4 border-l-4 border-[#4FA2D4] pl-3">
                            Contenido del proyecto
                        </h3>
                        <div className="grid grid-cols-1 gap-6">
                            <TextareaIcon
                                icon={<BookOpenText />}
                                placeholder="Resumen del proyecto"
                                value={nuevoProyecto.resumen || ""}
                                onChange={(v) => setNuevoProyecto((prev) => ({...prev, resumen: v}))}
                            />
                            <TextareaIcon
                                icon={<BookOpen />}
                                placeholder="Metodología"
                                value={nuevoProyecto.metodologia || ""}
                                onChange={(v) => setNuevoProyecto((prev) => ({...prev, metodologia: v}))}
                            />
                            <TextareaIcon
                                icon={<ListChecks />}
                                placeholder="Impacto social"
                                value={nuevoProyecto.impacto || ""}
                                onChange={(v) => setNuevoProyecto((prev) => ({...prev, impacto: v}))}
                            />
                        </div>

                        <div className="mt-10">
                            <label className="font-semibold text-[#4FA2D4] block mb-2">
                                📄 Archivo PDF del Proyecto <span className="text-red-500">*</span>
                            </label>

                            {/* Si hay PDF actual, se muestra vista previa y botón de descarga */}
                            {pdfURL && (
                                <>
                                    <span className="font-bold block mb-2">PDF actual:</span>
                                    <iframe
                                        src={pdfURL}
                                        className="w-full h-56 rounded border shadow"
                                        title="PDF cargado"
                                    />
                                    <a
                                        href={pdfURL}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-600 underline block mt-2"
                                    >
                                        Descargar PDF actual
                                    </a>
                                </>
                            )}
                            {/* Input para subir nuevo archivo */}
                            <input
                                type="file"
                                accept="application/pdf"
                                onChange={(e) => {
                                    const file = e.target.files?.[0] || null;
                                    setArchivoPDF(file);
                                    setPdfURL(file ? URL.createObjectURL(file) : pdfURL); // Para mostrar vista previa si suben uno nuevo
                                }}
                                className="block w-full text-gray-700 bg-white border border-gray-300 rounded-lg cursor-pointer focus:outline-none"
                            />
                            {/* Mensaje si hay archivo nuevo */}
                            {archivoPDF && (
                                <div className="mt-2">
                                    <span className="text-green-600 font-medium">
                                        Nuevo archivo seleccionado: {archivoPDF.name}
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Botones */}
                        <div className="mt-10 flex flex-wrap justify-end gap-4">
                            {!editandoProyectoId && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (validarCampos()) {
                                            setMostrarPrevisualizacion(true);
                                        } else {
                                            setTituloModal("Campos incompletos");
                                            setDescripcionModal(
                                                "Por favor, completa todos los campos obligatorios antes de continuar."
                                            );
                                            setMostrarModal(true);
                                        }
                                    }}
                                    className="bg-yellow-500 text-white px-5 py-2.5 rounded hover:bg-yellow-600 cursor-pointer transition"
                                >
                                    Previsualizar y Continuar
                                </button>
                            )}

                            {editandoProyectoId && (
                                <button
                                    onClick={handleActualizarProyecto}
                                    className="bg-[#275DAD] text-white px-6 py-2.5 rounded-md shadow hover:bg-[#1e4a91] transition duration-200 cursor-pointer"
                                >
                                    Actualizar proyecto
                                </button>
                            )}

                            <button
                                onClick={() => {
                                    setFormularioVisible(false);
                                    setEditandoProyectoId(null);
                                    setNuevoProyecto({});
                                }}
                                className="bg-gray-200 text-gray-800 px-6 py-2.5 rounded-md shadow hover:bg-gray-300 transition duration-200 cursor-pointer"
                            >
                                Cancelar
                            </button>
                        </div>
                    </div>
                )}

                {mostrarPrevisualizacion && (
                    <div className="fixed inset-0 bg-[#f7fafe]/80 flex items-center justify-center z-50 transition-all duration-300 ease-in-out animate-fade-in">
                        <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-5xl max-h-[90vh] overflow-y-auto border border-[#D1E3F8]">
                            <h2 className="text-3xl font-bold text-[#0A2E5C] text-center mb-6">
                                Confirmación de tu Proyecto
                            </h2>

                            {/* Secciones organizadas en dos columnas */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4 text-[15px] text-gray-700 leading-relaxed">
                                <p>
                                    <span className="font-semibold text-[#175A8B]">Título:</span> {nuevoProyecto.titulo}
                                </p>
                                <p>
                                    <span className="font-semibold text-[#175A8B]">Categoría:</span>{" "}
                                    {nuevoProyecto.categoria}
                                </p>
                                <p>
                                    <span className="font-semibold text-[#175A8B]">Área de conocimiento:</span>{" "}
                                    {nuevoProyecto.area_conocimiento}
                                </p>
                                <p>
                                    <span className="font-semibold text-[#175A8B]">Palabras clave:</span>{" "}
                                    {nuevoProyecto.palabrasClave}
                                </p>
                                <p>
                                    <span className="font-semibold text-[#175A8B]">Presupuesto:</span>{" "}
                                    {nuevoProyecto.presupuesto}
                                </p>
                                <p>
                                    <span className="font-semibold text-[#175A8B]">Convocatoria:</span>{" "}
                                    {nuevoProyecto.convocatoria?.nombre}
                                </p>
                                <p>
                                    <strong>Modalidad:</strong>{" "}
                                    {nuevoProyecto.convocatoria?.modalidad === "equipos"
                                        ? "Convocatoria por equipos"
                                        : "Convocatoria individual"}
                                </p>
                                <p>
                                    <span className="font-semibold text-[#175A8B]">Institución:</span>{" "}
                                    {nuevoProyecto.institucion}
                                </p>
                            </div>

                            {/* Campos largos */}
                            <div className="mt-6 space-y-5 text-gray-700 text-[15px]">
                                <div>
                                    <h4 className="text-[#175A8B] font-semibold">Resumen:</h4>
                                    <p className="whitespace-pre-wrap">{nuevoProyecto.resumen}</p>
                                </div>
                                <div>
                                    <h4 className="text-[#175A8B] font-semibold">Metodología:</h4>
                                    <p className="whitespace-pre-wrap">{nuevoProyecto.metodologia}</p>
                                </div>
                                <div>
                                    <h4 className="text-[#175A8B] font-semibold">Impacto social:</h4>
                                    <p className="whitespace-pre-wrap">{nuevoProyecto.impacto}</p>
                                </div>
                            </div>

                            {(archivoPDF || pdfURL) && (
                                <div className="mt-6">
                                    <h4 className="text-[#175A8B] font-semibold">Vista previa del PDF:</h4>
                                    <iframe
                                        src={archivoPDF ? URL.createObjectURL(archivoPDF) : pdfURL!}
                                        className="w-full h-64 rounded shadow"
                                    />
                                </div>
                            )}

                            {/* Botones */}

                            <div className="flex justify-end gap-4 mt-8">
                                <button
                                    type="button"
                                    onClick={handleGuardar} // ✅
                                    className="bg-yellow-500 text-white px-5 py-2.5 rounded hover:bg-yellow-600 cursor-pointer transition"
                                >
                                    Confirmar y Enviar
                                </button>

                                <button
                                    onClick={() => setMostrarPrevisualizacion(false)}
                                    className="bg-gray-200 text-gray-700 px-6 py-2.5 rounded-lg hover:bg-gray-300 transition font-medium cursor-pointer"
                                >
                                    Volver a editar
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {mostrarAdvertencia && (
                    <div className="fixed inset-0 bg-black bg-opacity-40 z-50 flex items-center justify-center">
                        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-lg w-full text-center animate-fade-in-down">
                            <h2 className="text-xl font-bold text-[#0A2E5C] mb-4">Proyecto incompleto</h2>
                            <p className="text-gray-700 mb-6">
                                Por favor, completa todos los campos antes de continuar con tu proyecto.
                            </p>
                            <button
                                onClick={() => setMostrarAdvertencia(false)}
                                className="bg-projexus-blue hover:bg-projexus-dark text-white px-6 py-2 rounded transition"
                            >
                                Entendido
                            </button>
                        </div>
                    </div>
                )}

                {proyectosUsuario.length > 0 && !formularioVisible && (
                    <>
                        {/* Tarjetas de proyectos */}
                        <div className="grid grid-cols-1 gap-6 mt-12">
                            {proyectosUsuario.map((p) => (
                                <div
                                    key={p.id}
                                    className={`bg-white rounded-2xl shadow-lg p-8 border border-gray-200 flex flex-col md:flex-row gap-10 transition-all duration-300 ${
                                        proyectoExpandidoId === p.id ? "ring-2 ring-[#4FA2D4]" : ""
                                    }`}
                                >
                                    <div className="flex-1 space-y-3">
                                        <h2 className="text-3xl font-bold text-[#0A2E5C] mb-4">{p.titulo}</h2>
                                        <div className="mb-3">
                                            <span className="font-bold">Resumen del Proyecto</span>
                                            <p className="text-gray-800 mt-1">{p.resumen}</p>
                                        </div>
                                        <div className="mt-4 flex flex-wrap gap-3">
                                            <button
                                                onClick={() => handleExpandirTarjeta(p.id)}
                                                className={`px-6 py-2 rounded-md shadow transition ${
                                                    proyectoExpandidoId === p.id
                                                        ? "bg-gray-300 text-gray-800"
                                                        : "bg-[#4FA2D4] text-white hover:bg-[#3370d4]"
                                                }`}
                                            >
                                                {proyectoExpandidoId === p.id ? "Ocultar detalles" : "Ver detalles"}
                                            </button>
                                            {/* Puedes dejar el botón de editar aquí si lo necesitas */}
                                            <button
                                                onClick={() => handleEditarProyecto(p.id)}
                                                className="bg-indigo-500 text-white px-6 py-2 rounded-md hover:bg-indigo-600 shadow transition"
                                            >
                                                Editar
                                            </button>
                                        </div>

                                        {/* Detalle expandido */}
                                        {proyectoExpandidoId === p.id &&
                                            (cargandoDetalle ? (
                                                <div className="py-10 text-center text-[#4FA2D4] font-bold">
                                                    Cargando detalles...
                                                </div>
                                            ) : (
                                                detalleExpandido && (
                                                    <div className="pt-8 border-t border-gray-200 mt-6 grid grid-cols-1 md:grid-cols-2 gap-8 text-[15px]">
                                                        <div>
                                                            <div>
                                                                <span className="font-bold">Categoría:</span>{" "}
                                                                {detalleExpandido.categoria}
                                                            </div>
                                                            <div>
                                                                <span className="font-bold">Impacto Social:</span>{" "}
                                                                {detalleExpandido.impacto}
                                                            </div>
                                                            <div>
                                                                <span className="font-bold">Área de conocimiento:</span>{" "}
                                                                {detalleExpandido.areaConocimiento}
                                                            </div>
                                                            <div>
                                                                <span className="font-bold">Palabras clave:</span>{" "}
                                                                {detalleExpandido.palabrasClave}
                                                            </div>
                                                            <div>
                                                                <span className="font-bold">Presupuesto:</span>{" "}
                                                                {detalleExpandido.presupuesto}
                                                            </div>
                                                            <div>
                                                                <span className="font-bold">Institución:</span>{" "}
                                                                {detalleExpandido.institucion}
                                                            </div>
                                                            <div>
                                                                <span className="font-bold">Fecha registro:</span>{" "}
                                                                {detalleExpandido.fechaRegistro}
                                                            </div>
                                                            <div>
                                                                <span className="font-bold">Estado:</span>{" "}
                                                                {detalleExpandido.estado}
                                                            </div>
                                                            <div>
                                                                <span className="font-bold">Convocatoria:</span>{" "}
                                                                {detalleExpandido.convocatoria?.nombre}
                                                            </div>
                                                            <div>
                                                                <span className="font-bold">Modalidad:</span>{" "}
                                                                {detalleExpandido.convocatoria?.modalidad === "equipos"
                                                                    ? "Equipos"
                                                                    : "Individual"}
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <div className="mb-2">
                                                                <span className="font-bold">Resumen:</span>
                                                                <p className="whitespace-pre-wrap">
                                                                    {detalleExpandido.resumen}
                                                                </p>
                                                            </div>
                                                            <div className="mb-2">
                                                                <span className="font-bold">Metodología:</span>
                                                                <p className="whitespace-pre-wrap">
                                                                    {detalleExpandido.metodologia}
                                                                </p>
                                                            </div>
                                                            {/* PDF */}
                                                            {detalleExpandido.documentos && (
                                                                <div className="mt-6">
                                                                    <span className="font-bold block mb-2">
                                                                        Documento PDF:
                                                                    </span>
                                                                    <iframe
                                                                        src={detalleExpandido.documentos}
                                                                        className="w-full h-56 rounded border shadow"
                                                                        title={`PDF del proyecto ${detalleExpandido.titulo}`}
                                                                    />
                                                                    <a
                                                                        href={detalleExpandido.documentos}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className="text-blue-600 underline block mt-2"
                                                                    >
                                                                        Descargar PDF
                                                                    </a>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                )
                                            ))}
                                    </div>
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
                <ModalInfo
                    mostrar={mostrarModal}
                    titulo={tituloModal}
                    descripcion={descripcionModal}
                    onCerrar={() => setMostrarModal(false)}
                />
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
                                        const token = localStorage.getItem("token");
                                        const res = await fetch(
                                            `http://localhost:8080/api/proyectos/${proyectoAEliminar}`,
                                            {
                                                method: "DELETE",
                                                headers: {
                                                    Authorization: `Bearer ${token}`,
                                                    "Content-Type": "application/json",
                                                },
                                            }
                                        );

                                        if (!res.ok) {
                                            const errorText = await res.text(); // 👈 muestra el mensaje real
                                            console.error("Error al eliminar proyecto:", errorText);
                                            throw new Error("Error al eliminar el proyecto");
                                        }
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

            {mostrarDetalle && proyectoDetalle && (
                <div className="fixed inset-0 z-50 bg-black bg-opacity-40 flex items-center justify-center">
                    <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-3xl max-h-[90vh] overflow-y-auto border border-[#D6ECF5]">
                        <h2 className="text-3xl font-bold text-[#1C3F6A] mb-6 text-center">{proyectoDetalle.titulo}</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6 text-gray-700 text-[15px]">
                            <div>
                                <div>
                                    <span className="font-bold">Categoría:</span> {proyectoDetalle.categoria}
                                </div>
                                <div>
                                    <span className="font-bold">Impacto:</span> {proyectoDetalle.impacto}
                                </div>
                                <div>
                                    <span className="font-bold">Área de conocimiento:</span>{" "}
                                    {proyectoDetalle.areaConocimiento}
                                </div>
                                <div>
                                    <span className="font-bold">Palabras clave:</span> {proyectoDetalle.palabrasClave}
                                </div>
                                <div>
                                    <span className="font-bold">Presupuesto:</span> {proyectoDetalle.presupuesto}
                                </div>
                                <div>
                                    <span className="font-bold">Institución:</span> {proyectoDetalle.institucion}
                                </div>
                                <div>
                                    <span className="font-bold">Fecha registro:</span> {proyectoDetalle.fechaRegistro}
                                </div>
                                <div>
                                    <span className="font-bold">Estado:</span> {proyectoDetalle.estado}
                                </div>
                                <div>
                                    <span className="font-bold">Convocatoria:</span>{" "}
                                    {proyectoDetalle.convocatoria?.nombre}
                                </div>
                                <div>
                                    <span className="font-bold">Modalidad:</span>{" "}
                                    {proyectoDetalle.convocatoria?.modalidad === "equipos" ? "Equipos" : "Individual"}
                                </div>
                            </div>
                            <div>
                                <div className="mb-2">
                                    <span className="font-bold">Resumen:</span>
                                    <p className="whitespace-pre-wrap">{proyectoDetalle.resumen}</p>
                                </div>
                                <div className="mb-2">
                                    <span className="font-bold">Metodología:</span>
                                    <p className="whitespace-pre-wrap">{proyectoDetalle.metodologia}</p>
                                </div>
                            </div>
                        </div>
                        {/* PDF */}
                        {proyectoDetalle.documentos && (
                            <div className="mt-8">
                                <span className="font-bold block mb-2">Documento PDF:</span>
                                <iframe
                                    src={proyectoDetalle.documentos}
                                    className="w-full h-72 rounded border shadow"
                                    title={`PDF del proyecto ${proyectoDetalle.titulo}`}
                                />
                                <a
                                    href={proyectoDetalle.documentos}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 underline block mt-2"
                                >
                                    Descargar PDF
                                </a>
                            </div>
                        )}

                        <div className="flex justify-end mt-6">
                            <button
                                className="bg-gray-200 text-gray-800 px-6 py-2 rounded hover:bg-gray-300"
                                onClick={() => setMostrarDetalle(false)}
                            >
                                Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
