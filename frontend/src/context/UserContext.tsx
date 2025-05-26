"use client";

import {createContext, useContext, useState, ReactNode} from "react";

interface UserContextType {
    nombres: string;
    apellidoPaterno: string;
    apellidoMaterno: string;
    correo: string;
    contrasena: string;
    rol: string;
    sexo: string;
    fechaNacimiento: string;
    telefono: string;
    direccion: string;
    pais: string;
    estado: string;
    ciudad: string;
    codigoPostal: string;
    institucionId: number | null;
    imagenUrl: string | null;
    archivoUrl: string;
    nombreArchivo: string;
    setArchivoUrl: (url: string) => void;
    setNombreArchivo: (nombre: string) => void;
    archivoTemporal: File | null;
    setArchivoTemporal: (file: File | null) => void;
    setNombres: (v: string) => void;
    setApellidoPaterno: (v: string) => void;
    setApellidoMaterno: (v: string) => void;
    setCorreo: (v: string) => void;
    setContrasena: (v: string) => void;
    setRol: (v: string) => void;
    setSexo: (v: string) => void;
    setFechaNacimiento: (v: string) => void;
    setTelefono: (v: string) => void;
    setDireccion: (v: string) => void;
    setPais: (v: string) => void;
    setEstado: (v: string) => void;
    setCiudad: (v: string) => void;
    setCodigoPostal: (v: string) => void;
    setInstitucionId: (v: number) => void;
    setImagenUrl: (v: string | null) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({children}: {children: ReactNode}) => {
    const [nombres, setNombres] = useState("");
    const [apellidoPaterno, setApellidoPaterno] = useState("");
    const [apellidoMaterno, setApellidoMaterno] = useState("");
    const [correo, setCorreo] = useState("");
    const [contrasena, setContrasena] = useState("");
    const [rol, setRol] = useState("participante");
    const [sexo, setSexo] = useState("");
    const [fechaNacimiento, setFechaNacimiento] = useState("");
    const [telefono, setTelefono] = useState("");
    const [direccion, setDireccion] = useState("");
    const [pais, setPais] = useState("");
    const [estado, setEstado] = useState("");
    const [ciudad, setCiudad] = useState("");
    const [codigoPostal, setCodigoPostal] = useState("");
    const [institucionId, setInstitucionId] = useState<number | null>(null);
    const [imagenUrl, setImagenUrl] = useState<string | null>(null);
    const [archivoUrl, setArchivoUrl] = useState("");
    const [nombreArchivo, setNombreArchivo] = useState("");
    const [archivoTemporal, setArchivoTemporal] = useState<File | null>(null);

    return (
        <UserContext.Provider
            value={{
                nombres,
                apellidoPaterno,
                apellidoMaterno,
                correo,
                contrasena,
                rol,
                sexo,
                fechaNacimiento,
                telefono,
                direccion,
                pais,
                estado,
                ciudad,
                codigoPostal,
                institucionId,
                imagenUrl,
                setNombres,
                setApellidoPaterno,
                setApellidoMaterno,
                setCorreo,
                setContrasena,
                setRol,
                setSexo,
                setFechaNacimiento,
                setTelefono,
                setDireccion,
                setPais,
                setEstado,
                setCiudad,
                setCodigoPostal,
                setInstitucionId,
                setImagenUrl,
                archivoUrl,
                nombreArchivo,
                setArchivoUrl,
                setNombreArchivo,
            }}
        >
            {children}
        </UserContext.Provider>
    );
};

export const useUser = () => {
    const context = useContext(UserContext);
    if (!context) {
        throw new Error("useUser debe usarse dentro de un UserProvider");
    }
    return context;
};
