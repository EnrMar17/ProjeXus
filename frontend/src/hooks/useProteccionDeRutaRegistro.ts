"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  datos: Record<string, any>;
  camposClave?: string[];
  onBloqueo?: () => void; // Función que se ejecuta si se intenta salir
  rutaPermitida?: string; // Ruta a la que se redirige si no hay datos
}

export function useProteccionDeRutaRegistro({
  datos,
  camposClave = ["correo", "nombres"],
  onBloqueo,
  rutaPermitida = "/registro",
}: Props) {
  const router = useRouter();
  const [bloqueado, setBloqueado] = useState(false);

  // 1. Validar que haya datos previos en sessionStorage
  useEffect(() => {
    const sessionData = JSON.parse(sessionStorage.getItem("registroUsuario") || "{}");
    const faltanCampos = camposClave.some((campo) => !sessionData[campo]);

    if (faltanCampos) {
      router.push(rutaPermitida);
    }
  }, []);

  // 2. Guardar automáticamente en sessionStorage cada vez que cambien los datos
  useEffect(() => {
    sessionStorage.setItem("registroUsuario", JSON.stringify(datos));
  }, [datos]);

  // 3. Bloquear navegación por recarga o cerrar pestaña
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!bloqueado) {
        e.preventDefault();
        e.returnValue = "";
        setBloqueado(true);
        onBloqueo?.();
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [bloqueado, onBloqueo]);

  // 4. Bloquear retroceso o navegación interna (tipo router.push o botón atrás)
  useEffect(() => {
    const handlePopState = () => {
      if (!bloqueado) {
        setBloqueado(true);
        onBloqueo?.();
        history.pushState(null, "", location.href); // evita que se salga
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [bloqueado, onBloqueo]);
}
