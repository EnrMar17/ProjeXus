// src/lib/api.ts
// URL base del backend. En Vercel se define NEXT_PUBLIC_BACKEND_URL (sin "/" al final).
const url = process.env.NEXT_PUBLIC_BACKEND_URL;

if (!url && process.env.NODE_ENV === "production") {
  console.warn("NEXT_PUBLIC_BACKEND_URL no está definida: se usará http://localhost:8080");
}

export const API_URL = (url || "http://localhost:8080").replace(/\/$/, "");
