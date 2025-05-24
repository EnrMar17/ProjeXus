"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import Image from "next/image";

interface Reconocimiento {
  nombre: string;
  tipo: string;
  convocatoria: string;
  fecha: string;
}

export default function Certificado({ datos }: { datos: Reconocimiento }) {
  const fecha = new Date(datos.fecha);
  const meses = [
    "enero",
    "febrero",
    "marzo",
    "abril",
    "mayo",
    "junio",
    "julio",
    "agosto",
    "septiembre",
    "octubre",
    "noviembre",
    "diciembre",
  ];
  const fechaLarga = `${fecha.getDate()} de ${
    meses[fecha.getMonth()]
  } de ${fecha.getFullYear()}`;

  return (
    <main className="min-h-screen bg-[#f7f9fc] flex flex-col items-center justify-center p-6">
      <div className="bg-white border border-[#0052cc] rounded-2xl shadow-xl p-10 max-w-2xl w-full text-center">
        <div className="mb-6">
          <Image
            src="/logo.png"
            alt="ProjeXus logo"
            width={70}
            height={70}
            className="mx-auto mb-4"
          />
          <h1 className="text-2xl md:text-3xl font-semibold text-[#003366]">
            Certificado válido por ProjeXus
          </h1>
        </div>
        <p className="text-lg text-gray-700">
          A nombre del{" "}
          <span className="font-bold text-[#003366]">C. {datos.nombre}</span>
        </p>
        <p className="text-lg text-gray-700">
          Por su participación en la convocatoria{" "}
          <span className="font-bold text-[#003366]">{datos.convocatoria}</span>
        </p>
        <p className="text-lg text-gray-700">
          Tipo de reconocimiento:{" "}
          <span className="font-bold text-[#003366]">{datos.tipo}</span>
        </p>
        <p className="text-lg text-gray-700">
          Fecha de emisión:{" "}
          <span className="font-bold text-[#003366]">{fechaLarga}</span>
        </p>
        <p className="text-sm text-gray-500 mt-4">
          Este documento ha sido generado y verificado por el sistema oficial de
          ProjeXus.
        </p>
        <Button
          className="mt-6 bg-[#0052cc] hover:bg-[#003fa3] text-white"
          onClick={() => (window.location.href = "/")}
        >
          Volver al inicio
        </Button>
      </div>
    </main>
  );
}
