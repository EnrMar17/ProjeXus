import { API_URL } from "@/lib/api";
import Certificado from "./Certificado";
import { notFound } from "next/navigation";

export async function generateMetadata({
  params,
}: {
  params: { clave: string };
}) {
  return {
    title: `Verificación de certificado ${params.clave} | ProjeXus`,
  };
}

async function getDatos(clave: string) {
  try {
    const res = await fetch(
      `${API_URL}/api/reconocimientos/verificar/${clave}`,
      { cache: "no-store" }
    );
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export default async function Page({ params }: { params: { clave: string } }) {
  const datos = await getDatos(params.clave);

  if (!datos) return notFound();

  return <Certificado datos={datos} />;
}
