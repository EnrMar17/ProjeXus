"use client";

import AsyncSelect from "react-select/async";
import { components } from "react-select";
import { useCallback, useState } from "react";
import ModalInfo from "@/components/ui/ModalInfo";

interface Institucion {
  id: number;
  nombre: string;
}

interface Props {
  instituciones: Institucion[];
  onChange: (opcion: Institucion | null) => void;
  valorSeleccionado: Institucion | null;
}

export default function SelectInstitucion({
  instituciones,
  onChange,
  valorSeleccionado,
}: Props) {
  const [mostrarModal, setMostrarModal] = useState(false);
  const [formulario, setFormulario] = useState({
    nombre: "",
    estado: "",
    ciudad: "",
    comentarios: "",
    correo: "",
  });
  const [modalInfo, setModalInfo] = useState({
    mostrar: false,
    titulo: "",
    descripcion: "",
  });

  const cargarOpciones = useCallback(
    (
      inputValue: string,
      callback: (options: { label: string; value: number }[]) => void
    ) => {
      const opcionesFiltradas = instituciones
        .filter((inst) =>
          inst.nombre.toLowerCase().includes(inputValue.toLowerCase())
        )
        .slice(0, 50)
        .map((inst) => ({
          value: inst.id,
          label: inst.nombre,
        }));
      callback(opcionesFiltradas);
    },
    [instituciones]
  );

  const CustomMenuList = (props: any) => {
    const hasOptions = props.children && props.children.length > 0;

    return (
      <components.MenuList {...props}>
        {hasOptions ? (
          props.children
        ) : (
          <div className="p-4 text-center text-gray-600 text-sm">
            <p className="mb-1">😕 No encontramos coincidencias.</p>
            <button
              onClick={() => setMostrarModal(true)}
              className="text-blue-600 underline hover:text-blue-800"
            >
              ¿Tu institución no aparece? Haz clic aquí para sugerirla
            </button>
          </div>
        )}
      </components.MenuList>
    );
  };

  return (
    <>
      <div className="col-span-2">
        <AsyncSelect
          cacheOptions
          defaultOptions
          loadOptions={cargarOpciones}
          value={
            valorSeleccionado
              ? { value: valorSeleccionado.id, label: valorSeleccionado.nombre }
              : null
          }
          onChange={(opcion) => {
            const seleccion =
              instituciones.find((inst) => inst.id === opcion?.value) || null;
            onChange(seleccion);
          }}
          placeholder="Escribe para buscar tu institución"
          components={{ MenuList: CustomMenuList }}
          isClearable
          className="text-sm"
          styles={{
            control: (base) => ({
              ...base,
              borderRadius: "0.375rem",
              borderColor: "#d1d5db",
              padding: "2px 4px",
              boxShadow: "none",
              "&:hover": { borderColor: "#9ca3af" },
              fontSize: "14px",
            }),
            menu: (base) => ({
              ...base,
              zIndex: 20,
            }),
          }}
        />
      </div>

      {/* ✅ MODAL BONITO */}
      {mostrarModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-white/30">
          <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-md border">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 text-center">
              Sugerir nueva institución
            </h2>
            <form className="space-y-3">
              <input
                type="text"
                placeholder="Nombre de la institución *"
                required
                className="w-full border border-gray-300 rounded px-3 py-2"
                value={formulario.nombre}
                onChange={(e) =>
                  setFormulario({ ...formulario, nombre: e.target.value })
                }
              />
              <input
                type="text"
                placeholder="Estado"
                className="w-full border border-gray-300 rounded px-3 py-2"
                value={formulario.estado}
                onChange={(e) =>
                  setFormulario({ ...formulario, estado: e.target.value })
                }
              />
              <input
                type="text"
                placeholder="Ciudad"
                className="w-full border border-gray-300 rounded px-3 py-2"
                value={formulario.ciudad}
                onChange={(e) =>
                  setFormulario({ ...formulario, ciudad: e.target.value })
                }
              />
              <textarea
                placeholder="¿Algo más que debamos saber?"
                className="w-full border border-gray-300 rounded px-3 py-2"
                rows={3}
                value={formulario.comentarios}
                onChange={(e) =>
                  setFormulario({ ...formulario, comentarios: e.target.value })
                }
              />
              <input
                type="email"
                placeholder="Correo (opcional)"
                className="w-full border border-gray-300 rounded px-3 py-2"
                value={formulario.correo}
                onChange={(e) =>
                  setFormulario({ ...formulario, correo: e.target.value })
                }
              />
              <div className="flex justify-end pt-2 gap-3">
                <button
                  type="button"
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded"
                  onClick={() => setMostrarModal(false)}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
                  onClick={(e) => {
                    e.preventDefault();
                    console.log("Sugerencia enviada:", formulario);
                    setModalInfo({
                      mostrar: true,
                      titulo: "¡Gracias por tu sugerencia!",
                      descripcion:
                        "La hemos recibido correctamente y será revisada por nuestro equipo.",
                    });
                    setFormulario({
                      nombre: "",
                      estado: "",
                      ciudad: "",
                      comentarios: "",
                      correo: "",
                    });
                    setMostrarModal(false);
                  }}
                >
                  Enviar sugerencia
                </button>
                <ModalInfo
                  mostrar={modalInfo.mostrar}
                  titulo={modalInfo.titulo}
                  descripcion={modalInfo.descripcion}
                  onClose={() => setModalInfo({ ...modalInfo, mostrar: false })}
                />
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
