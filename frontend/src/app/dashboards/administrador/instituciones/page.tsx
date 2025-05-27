"use client";
import { useEffect, useState, useRef } from "react";
import { Plus, Pencil, Trash2, Home, Users2, FileText, Settings, BarChart2, UserCircle, SlidersHorizontal } from "lucide-react";
import Select from "react-select";
import { useRouter } from "next/navigation";
import { jwtDecode } from "jwt-decode";
import { estadosConDatos } from "./data/estadosConDatos_MX_completo";

interface Institucion {
    id?: number;
    nombre: string;
    tipo: string;
    subtipo: string;
    clave_identificacion: string;
    pais: string;
    estado: string;
    municipio: string;
    ciudad: string;
    colonia: string;
    calle: string;
    numero_exterior: string;
    numero_interior: string;
    codigo_postal: string;
    director_nombre: string;
    director_correo: string;
    director_telefono: string;
    afiliaciones: string;
    informacion_legal: string;
}

const tipos = ["Universidad", "Centro de Investigación", "Empresa", "Escuela"];
const subtipos = ["Pública", "Privada", "Autónoma"];
const paises = ["México"];

export default function InstitucionesPage() {
    const [instituciones, setInstituciones] = useState<Institucion[]>([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [editando, setEditando] = useState<Institucion | null>(null);
    const [search, setSearch] = useState("");
    const [form, setForm] = useState<Partial<Institucion>>({});
    const [user, setUser] = useState<any>(null);
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const profileRef = useRef<HTMLDivElement>(null);
    const router = useRouter();
    const [activeTab, setActiveTab] = useState("Instituciones");
    const [ciudadesDisponibles, setCiudadesDisponibles] = useState<string[]>([]);
    const [municipiosDisponibles, setMunicipiosDisponibles] = useState<string[]>([]);
    const [coloniasDisponibles, setColoniasDisponibles] = useState<string[]>([]);
    const [showPopup, setShowPopup] = useState(false);
    const [filtros, setFiltros] = useState({
        estado: "",
        ciudad: "",
        subtipo: "",
    });
    const [selectedInstitucion, setSelectedInstitucion] = useState<Institucion | null>(null);
    const [paginaActual, setPaginaActual] = useState(1);
    const elementosPorPagina = 10;

    useEffect(() => {
        fetchInstituciones();

        const token = localStorage.getItem("token");
        if (token) {
            try {
                const decoded: any = jwtDecode(token);
                setUser({
                    correo: decoded.sub,
                    nombres: decoded.nombres,
                    apellidoPaterno: decoded.apellidoPaterno,
                    apellidoMaterno: decoded.apellidoMaterno,
                });
            } catch {
                router.push("/login");
            }
        } else {
            router.push("/login");
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleClickOutside = (event: MouseEvent) => {
        if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
            setShowProfileMenu(false);
        }
    };

    const logout = () => {
        localStorage.removeItem("token");
        router.push("/login");
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleEstadoChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const estado = e.target.value;
        const datos = estadosConDatos[estado] || { ciudades: [], municipios: [], colonias: {} };

        setForm((prev) => ({
            ...prev,
            estado,
            ciudad: "",
            municipio: "",
            colonia: ""
        }));

        setCiudadesDisponibles(datos.ciudades);
        setMunicipiosDisponibles(datos.municipios);
        setColoniasDisponibles([]); // aún no se elige ciudad
    };

    const handleCiudadChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const ciudad = e.target.value;
        const estado = form.estado || "";
        const datos = estadosConDatos[estado];

        setForm((prev) => ({
            ...prev,
            ciudad,
            colonia: ""
        }));

        if (datos?.colonias[ciudad]) {
            setColoniasDisponibles(datos.colonias[ciudad]);
        } else {
            setColoniasDisponibles([]);
        }
    };

    const fetchInstituciones = async () => {
        const res = await fetch("http://localhost:8080/api/instituciones");
        const data = await res.json();
        setInstituciones(data);
    };

    const guardarInstitucion = async () => {
        if (!form.nombre || form.nombre.trim() === "") {
            alert("El nombre de la institución es obligatorio");
            return;
        }

        const camposFaltantes = {
            tipo: "",
            subtipo: "",
            clave_identificacion: "",
            pais: "",
            estado: "",
            municipio: "",
            ciudad: "",
            colonia: "",
            calle: "",
            numero_exterior: "",
            numero_interior: "",
            codigo_postal: "",
            director_nombre: "",
            director_correo: "",
            director_telefono: "",
            afiliaciones: "",
            informacion_legal: ""
        };

        const dataCompleta: Institucion = {
            ...camposFaltantes,
            ...form,
            nombre: form.nombre || "", // Asegura que "nombre" también esté presente
        };

        const url = editando
            ? `http://localhost:8080/api/instituciones/${editando.id}`
            : "http://localhost:8080/api/instituciones";

        const method = editando ? "PUT" : "POST";

        await fetch(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dataCompleta),
        });

        setForm({});
        setEditando(null);
        setModalVisible(false);
        fetchInstituciones();
        alert(editando ? "Institución actualizada correctamente" : "Institución agregada correctamente");
    };

    const eliminarInstitucion = async (id?: number) => {
        if (!id) return;

        const confirmacion = confirm("¿Estás seguro de que deseas eliminar esta institución?");
        if (!confirmacion) return;

        await fetch(`http://localhost:8080/api/instituciones/${id}`, {
            method: "DELETE",
        });
        fetchInstituciones();
    };

    const abrirModal = (institucion?: Institucion) => {
        setEditando(institucion || null);
        setForm(institucion || {});

        // Si hay institución (modo edición), cargar ciudades/municipios según el estado guardado
        if (institucion?.estado) {
            const datos = estadosConDatos[institucion.estado] || { ciudades: [], municipios: [], colonias: {} };
            setCiudadesDisponibles(datos.ciudades);
            setMunicipiosDisponibles(datos.municipios);
            setColoniasDisponibles(datos.colonias[institucion.ciudad] || []);
        } else {
            setCiudadesDisponibles([]);
            setMunicipiosDisponibles([]);
        }

        setModalVisible(true);
    };

    const handleNavigate = (tab: string, path: string) => {
        setActiveTab(tab);
        router.push(path);
    };
    const institucionesFiltradas = instituciones.filter((inst) => {
        const coincideBusqueda =
            inst.nombre.toLowerCase().includes(search.toLowerCase()) ||
            inst.tipo.toLowerCase().includes(search.toLowerCase());

        const coincideEstado = filtros.estado
            ? inst.estado?.toLowerCase().includes(filtros.estado.toLowerCase())
            : true;
        const coincideCiudad = filtros.ciudad
            ? inst.ciudad?.toLowerCase().includes(filtros.ciudad.toLowerCase())
            : true;
        const coincideSubtipo = filtros.subtipo
            ? inst.subtipo?.toLowerCase().includes(filtros.subtipo.toLowerCase())
            : true;

        return coincideBusqueda && coincideEstado && coincideCiudad && coincideSubtipo;
    });
    const inicio = (paginaActual - 1) * elementosPorPagina;
    const fin = inicio + elementosPorPagina;
    const institucionesPaginadas = institucionesFiltradas.slice(inicio, fin);
    const totalPaginas = Math.ceil(institucionesFiltradas.length / elementosPorPagina);
    useEffect(() => {
        setPaginaActual(1);
    }, [search, filtros.estado, filtros.ciudad, filtros.subtipo]);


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
                        className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Inicio" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                            }`}
                    >
                        <Home size={18} /> Inicio
                    </button>

                    <button
                        onClick={() => handleNavigate("Jueces", "/dashboards/administrador/jueces")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Jueces" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                            }`}
                    >
                        <Users2 size={18} /> Jueces
                    </button>

                    <button
                        onClick={() => handleNavigate("Proyectos", "/dashboards/administrador/proyectos")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Proyectos" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                            }`}
                    >
                        <FileText size={18} /> Proyectos
                    </button>

                    <button
                        onClick={() => handleNavigate("Equipos", "/dashboards/administrador/equipos")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Equipos" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                            }`}
                    >
                        <Users2 size={18} /> Equipos
                    </button>

                    <button
                        onClick={() => handleNavigate("Convocatorias", "/dashboards/administrador/convocatorias")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Convocatorias" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                            }`}
                    >
                        <Settings size={18} /> Convocatorias
                    </button>

                    <button
                        onClick={() => handleNavigate("Estadisticas", "/dashboards/administrador/estadisticas")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Estadisticas" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                            }`}
                    >
                        <BarChart2 size={18} /> Estadísticas
                    </button>

                    <button
                        onClick={() => handleNavigate("Usuarios", "/dashboards/administrador/usuarios")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Usuarios" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                            }`}
                    >
                        <UserCircle size={18} /> Usuarios
                    </button>
                    <button
                        onClick={() => handleNavigate("Usuarios", "/dashboards/administrador/instituciones")}
                        className={`flex items-center gap-2 px-4 py-2 rounded ${activeTab === "Instituciones" ? "bg-[#4FA2D4] text-white" : "hover:bg-[#1C3F6A]"
                            }`}
                    >
                        <UserCircle size={18} /> Instituciones
                    </button>
                </nav>
            </aside>

            {/* Contenido principal */}
            <main className="flex-1 p-10 relative ml-60">
                {/* Icono de usuario */}
                <div className="absolute top-6 right-6 z-20" ref={profileRef}>
                    <button
                        onClick={() => setShowProfileMenu(!showProfileMenu)}
                        className="bg-[#4FA2D4] text-white p-2 rounded-full hover:bg-[#3b90c3]"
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

                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-[#0A2E5C]">Instituciones</h2>
                </div>
                <div className="flex items-center gap-4 mb-6">
                    <input
                        type="text"
                        placeholder="Buscar por nombre o tipo"
                        className="border px-4 py-2 rounded w-80 shadow-sm"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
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
                            <label className="block text-sm font-medium text-gray-700 mb-1">Estado:</label>
                            <input
                                type="text"
                                className="border px-3 py-1 rounded w-full"
                                value={filtros.estado}
                                onChange={(e) => setFiltros({ ...filtros, estado: e.target.value })}
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Ciudad:</label>
                            <input
                                type="text"
                                className="border px-3 py-1 rounded w-full"
                                value={filtros.ciudad}
                                onChange={(e) => setFiltros({ ...filtros, ciudad: e.target.value })}
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Subtipo:</label>
                            <input
                                type="text"
                                className="border px-3 py-1 rounded w-full"
                                value={filtros.subtipo}
                                onChange={(e) => setFiltros({ ...filtros, subtipo: e.target.value })}
                            />
                        </div>

                        <div className="flex justify-end">
                            <button
                                onClick={() => setFiltros({ estado: "", ciudad: "", subtipo: "" })}
                                className="text-sm text-[#4FA2D4] hover:underline"
                            >
                                Limpiar filtros
                            </button>
                        </div>
                    </div>
                )}

                <div className="flex gap-2 mb-4">
                    <button
                        onClick={() => abrirModal()}
                        className="bg-[#4FA2D4] text-white px-4 py-2 rounded hover:bg-[#3b90c3]"
                    >
                        Agregar
                    </button>
                </div>

                <div className="flex gap-6 w-full">
                    {/* Lista de instituciones */}
                    <div className="w-2/3 space-y-2 max-h-[600px] overflow-y-auto pr-2">
                        <div className="grid grid-cols-5 bg-[#E5F2FA] text-[#0A2E5C] font-semibold py-2 px-4 rounded">
                            <span>Nombre</span>
                            <span>Tipo</span>
                            <span>Estado</span>
                            <span>Ciudad</span>
                            <span>Acciones</span>
                        </div>

                        {institucionesPaginadas.map((inst) => (
                            <div
                                key={inst.id}
                                className="grid grid-cols-5 bg-white px-4 py-3 rounded shadow-sm hover:bg-[#f1f9ff] cursor-pointer"
                                onClick={() => setSelectedInstitucion(inst)}
                            >
                                <span>{inst.nombre}</span>
                                <span>{inst.tipo}</span>
                                <span>{inst.estado}</span>
                                <span>{inst.ciudad}</span>
                                <div className="flex gap-2">
                                    <button onClick={(e) => { e.stopPropagation(); abrirModal(inst); }}>
                                        <Pencil size={16} className="text-blue-600" />
                                    </button>
                                    <button onClick={(e) => { e.stopPropagation(); eliminarInstitucion(inst.id); }}>
                                        <Trash2 size={16} className="text-red-600" />
                                    </button>
                                </div>
                            </div>
                        ))}

                    </div>
                    
                    {/* Panel lateral */}
                    {selectedInstitucion && (
                        <div className="w-1/3 bg-white rounded-lg shadow p-6 border border-gray-200 h-fit">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-xl font-semibold text-[#0A2E5C]">Detalles</h3>
                                <button onClick={() => setSelectedInstitucion(null)} className="text-sm text-blue-500 hover:underline">
                                    Cerrar
                                </button>
                            </div>
                            <div className="text-sm text-gray-800 space-y-2">
                                <p><strong>Nombre:</strong> {selectedInstitucion.nombre}</p>
                                <p><strong>Tipo:</strong> {selectedInstitucion.tipo}</p>
                                <p><strong>Subtipo:</strong> {selectedInstitucion.subtipo}</p>
                                <p><strong>Estado:</strong> {selectedInstitucion.estado}</p>
                                <p><strong>Ciudad:</strong> {selectedInstitucion.ciudad}</p>
                                <p><strong>Municipio:</strong> {selectedInstitucion.municipio}</p>
                                <p><strong>Colonia:</strong> {selectedInstitucion.colonia}</p>
                                <p><strong>Calle:</strong> {selectedInstitucion.calle}</p>
                                <p><strong>No. Ext:</strong> {selectedInstitucion.numero_exterior}</p>
                                <p><strong>No. Int:</strong> {selectedInstitucion.numero_interior}</p>
                                <p><strong>CP:</strong> {selectedInstitucion.codigo_postal}</p>
                                <p><strong>Director:</strong> {selectedInstitucion.director_nombre}</p>
                                <p><strong>Correo:</strong> {selectedInstitucion.director_correo}</p>
                                <p><strong>Teléfono:</strong> {selectedInstitucion.director_telefono}</p>
                                {selectedInstitucion.afiliaciones && <p><strong>Afiliaciones:</strong> {selectedInstitucion.afiliaciones}</p>}
                                {selectedInstitucion.informacion_legal && <p><strong>Info Legal:</strong> {selectedInstitucion.informacion_legal}</p>}
                            </div>
                        </div>
                    )}
                </div>
                {
                    modalVisible && (
                        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
                            <div className="bg-white p-6 rounded-md w-full max-w-3xl shadow-xl overflow-y-auto max-h-[90vh]">
                                <h3 className="text-xl font-semibold text-[#0A2E5C] mb-4">
                                    {editando ? "Editar Institución" : "Nueva Institución"}
                                </h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <label className="col-span-2">Nombre
                                        <input name="nombre" value={form.nombre || ""} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className="border px-3 py-2 rounded w-full" />
                                    </label>
                                    <label>Tipo
                                        <select name="tipo" value={form.tipo || ""} onChange={(e) => setForm({ ...form, tipo: e.target.value })} className="border px-3 py-2 rounded w-full">
                                            <option value="">Seleccionar</option>
                                            {tipos.map(t => <option key={t} value={t}>{t}</option>)}
                                        </select>
                                    </label>
                                    <label>Subtipo
                                        <select name="subtipo" value={form.subtipo || ""} onChange={(e) => setForm({ ...form, subtipo: e.target.value })} className="border px-3 py-2 rounded w-full">
                                            <option value="">Seleccionar</option>
                                            {subtipos.map(s => <option key={s} value={s}>{s}</option>)}
                                        </select>
                                    </label>
                                    <label>Clave identificación
                                        <input name="clave_identificacion" value={form.clave_identificacion || ""} onChange={handleChange} className="border px-3 py-2 rounded w-full" />
                                    </label>
                                    <label>País
                                        <select name="pais" value={form.pais || ""} onChange={handleChange} className="border px-3 py-2 rounded w-full">
                                            <option value="">Seleccionar</option>
                                            {paises.map(p => <option key={p} value={p}>{p}</option>)}
                                        </select>
                                    </label>
                                    <label>Estado
                                        <select name="estado" value={form.estado || ""} onChange={handleEstadoChange} className="border px-3 py-2 rounded w-full">
                                            <option value="">Seleccionar</option>
                                            {Object.keys(estadosConDatos).map((estado) => (
                                                <option key={estado} value={estado}>{estado}</option>
                                            ))}
                                        </select>
                                    </label>
                                    <label>Municipio
                                        <select name="municipio" value={form.municipio || ""} onChange={handleChange} className="border px-3 py-2 rounded w-full">
                                            <option value="">Seleccionar</option>
                                            {municipiosDisponibles.map((m) => (
                                                <option key={m} value={m}>{m}</option>
                                            ))}
                                        </select>
                                    </label>
                                    <label>Ciudad
                                        <select name="ciudad" value={form.ciudad || ""} onChange={handleCiudadChange} className="border px-3 py-2 rounded w-full">
                                            <option value="">Seleccionar</option>
                                            {ciudadesDisponibles.map((c) => (
                                                <option key={c} value={c}>{c}</option>
                                            ))}
                                        </select>
                                    </label>
                                    <label>Colonia
                                        <select name="colonia" value={form.colonia || ""} onChange={handleChange} className="border px-3 py-2 rounded w-full">
                                            <option value="">Seleccionar</option>
                                            {coloniasDisponibles.map((col) => (
                                                <option key={col} value={col}>{col}</option>
                                            ))}
                                        </select>
                                    </label>
                                    <label>Calle
                                        <input name="calle" value={form.calle || ""} onChange={handleChange} className="border px-3 py-2 rounded w-full" />
                                    </label>
                                    <label>No. Exterior
                                        <input name="numero_exterior" value={form.numero_exterior || ""} onChange={handleChange} className="border px-3 py-2 rounded w-full" />
                                    </label>
                                    <label>No. Interior
                                        <input name="numero_interior" value={form.numero_interior || ""} onChange={handleChange} className="border px-3 py-2 rounded w-full" />
                                    </label>
                                    <label>Código Postal
                                        <input name="codigo_postal" value={form.codigo_postal || ""} onChange={handleChange} className="border px-3 py-2 rounded w-full" />
                                    </label>
                                    <label>Nombre del Director
                                        <input name="director_nombre" value={form.director_nombre || ""} onChange={handleChange} className="border px-3 py-2 rounded w-full" />
                                    </label>
                                    <label>Correo del Director
                                        <input name="director_correo" value={form.director_correo || ""} onChange={handleChange} className="border px-3 py-2 rounded w-full" />
                                    </label>
                                    <label>Teléfono del Director
                                        <input name="director_telefono" value={form.director_telefono || ""} onChange={handleChange} className="border px-3 py-2 rounded w-full" />
                                    </label>
                                    <label className="col-span-2">Afiliaciones
                                        <textarea name="afiliaciones" value={form.afiliaciones || ""} onChange={handleChange} className="border px-3 py-2 rounded w-full" />
                                    </label>
                                    <label className="col-span-2">Información Legal
                                        <textarea name="informacion_legal" value={form.informacion_legal || ""} onChange={handleChange} className="border px-3 py-2 rounded w-full" />
                                    </label>
                                </div>
                                <div className="flex justify-end mt-6 gap-3">
                                    <button onClick={() => setModalVisible(false)} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400">Cancelar</button>
                                    <button onClick={guardarInstitucion} className="px-4 py-2 bg-[#4FA2D4] text-white rounded hover:bg-[#3b90c3]">
                                        Guardar
                                    </button>
                                </div>
                            </div>
                        </div>
                        
                    )
                }
            {/* Controles de paginación */}
                    <div className="w-2/3 mt-4 flex justify-center gap-4 items-center">
                        <button
                            onClick={() => setPaginaActual((prev) => Math.max(prev - 1, 1))}
                            disabled={paginaActual === 1}
                            className="px-4 py-1 bg-gray-200 text-gray-800 rounded disabled:opacity-50"
                        >
                            Anterior
                        </button>
                        <span className="text-[#0A2E5C] font-medium">
                            Página {paginaActual} de {totalPaginas}
                        </span>
                        <button
                            onClick={() => setPaginaActual((prev) => Math.min(prev + 1, totalPaginas))}
                            disabled={paginaActual === totalPaginas}
                            className="px-4 py-1 bg-gray-200 text-gray-800 rounded disabled:opacity-50"
                        >
                            Siguiente
                        </button>
                    </div>

            </main >
        </div >
    );
}
