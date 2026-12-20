// frontend/src/app/Providers.tsx
"use client";

import { SessionProvider } from "next-auth/react";
import { UserProvider } from "@/context/UserContext";
import { instalarAuthApi } from "@/lib/apiAuth";

// Se ejecuta al cargar el módulo en el navegador, antes de los efectos de los componentes hijos.
instalarAuthApi();

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <UserProvider>{children}</UserProvider>
    </SessionProvider>
  );
}
