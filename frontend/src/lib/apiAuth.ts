// src/lib/apiAuth.ts
// Agrega "Authorization: Bearer <token>" a TODAS las llamadas al backend (fetch y axios)
// y manda al login si el backend responde 401 (token ausente, inválido o vencido).
import axios from "axios";

const API_URL = (process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8080").replace(/\/$/, "");

// Rutas donde un 401 es una respuesta normal (credenciales incorrectas, etc.): no redirigir.
const RUTAS_SIN_REDIRECCION = [
  "/api/usuarios/login",
  "/api/usuarios/verificar-codigo",
  "/api/usuarios/verificar-codigo-directo",
  "/api/usuarios/recuperar-contrasena",
  "/api/usuarios/restablecer-contrasena",
];

// Páginas donde no tiene sentido redirigir al login.
const PAGINAS_PUBLICAS = /^\/(login|registro|ya-registrado|verificar|soporte|convocatorias)(\/|$)/;

// Caché en memoria solo para listas que casi no cambian (evita repetir la misma descarga en cada pantalla).
const URL_RESUMEN_INSTITUCIONES = `${API_URL}/api/instituciones/resumen`;
const TTL_CACHE_MS = 10 * 60 * 1000;
let cacheInstituciones: { guardado: number; status: number; tipo: string; cuerpo: string } | null = null;

let instalado = false;

const esApi = (url: string) => url.startsWith(API_URL);

const obtenerToken = (): string | null => {
  try {
    return localStorage.getItem("token");
  } catch {
    return null;
  }
};

const sinRedireccion = (url: string) =>
  RUTAS_SIN_REDIRECCION.some((ruta) => url.startsWith(API_URL + ruta));

function sesionInvalida(url: string) {
  if (sinRedireccion(url)) return;
  const path = window.location.pathname;
  if (path === "/" || PAGINAS_PUBLICAS.test(path)) return;
  try {
    localStorage.removeItem("token");
  } catch {
    /* sin acceso a localStorage */
  }
  window.location.href = "/login";
}

export function instalarAuthApi() {
  if (instalado || typeof window === "undefined") return;
  instalado = true;

  // ----- fetch -----
  const fetchOriginal = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (!esApi(url)) return fetchOriginal(input, init);

    const metodo = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();

    // Cualquier escritura sobre instituciones invalida el caché.
    if (metodo !== "GET" && url.startsWith(`${API_URL}/api/instituciones`)) cacheInstituciones = null;

    const esListaCacheable = metodo === "GET" && url === URL_RESUMEN_INSTITUCIONES;
    if (esListaCacheable && cacheInstituciones && Date.now() - cacheInstituciones.guardado < TTL_CACHE_MS) {
      return new Response(cacheInstituciones.cuerpo, {
        status: cacheInstituciones.status,
        headers: { "Content-Type": cacheInstituciones.tipo },
      });
    }

    const token = obtenerToken();
    let nuevoInit = init;
    if (token) {
      const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined));
      if (!headers.has("Authorization")) headers.set("Authorization", `Bearer ${token}`);
      nuevoInit = { ...init, headers };
    }

    const respuesta = await fetchOriginal(input, nuevoInit);
    if (respuesta.status === 401) sesionInvalida(url);

    if (esListaCacheable && respuesta.ok) {
      const cuerpo = await respuesta.clone().text();
      cacheInstituciones = {
        guardado: Date.now(),
        status: respuesta.status,
        tipo: respuesta.headers.get("Content-Type") ?? "application/json",
        cuerpo,
      };
    }
    return respuesta;
  };

  // ----- axios -----
  axios.interceptors.request.use((config) => {
    const url = (config.baseURL ?? "") + (config.url ?? "");
    const token = obtenerToken();
    if (token && esApi(url) && !config.headers?.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });
  axios.interceptors.response.use(
    (respuesta) => respuesta,
    (error) => {
      const url: string = (error?.config?.baseURL ?? "") + (error?.config?.url ?? "");
      if (error?.response?.status === 401 && esApi(url)) sesionInvalida(url);
      return Promise.reject(error);
    }
  );
}
