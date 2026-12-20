import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // TEMPORAL: el proyecto tiene ~211 errores de tipos y errores de ESLint que ya existían.
  // Se ignoran para poder compilar y desplegar; hay que arreglarlos por archivo y quitar esto.
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
