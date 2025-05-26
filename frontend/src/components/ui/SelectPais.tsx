"use client";

import Select, { components } from "react-select";

interface Pais {
  nombre: string;
  codigo: string; // ISO 3166-1 alpha-2
}

interface Props {
  onChange: (pais: string) => void;
  valorSeleccionado: string;
}

const paises: { nombre: string; codigo: string }[] = [
  { nombre: "Afganistán", codigo: "af" },
  { nombre: "Alemania", codigo: "de" },
  { nombre: "Arabia Saudita", codigo: "sa" },
  { nombre: "Argentina", codigo: "ar" },
  { nombre: "Australia", codigo: "au" },
  { nombre: "Austria", codigo: "at" },
  { nombre: "Bangladés", codigo: "bd" },
  { nombre: "Bélgica", codigo: "be" },
  { nombre: "Bolivia", codigo: "bo" },
  { nombre: "Brasil", codigo: "br" },
  { nombre: "Canadá", codigo: "ca" },
  { nombre: "Chile", codigo: "cl" },
  { nombre: "China", codigo: "cn" },
  { nombre: "Colombia", codigo: "co" },
  { nombre: "Corea del Norte", codigo: "kp" },
  { nombre: "Corea del Sur", codigo: "kr" },
  { nombre: "Costa Rica", codigo: "cr" },
  { nombre: "Cuba", codigo: "cu" },
  { nombre: "Dinamarca", codigo: "dk" },
  { nombre: "Ecuador", codigo: "ec" },
  { nombre: "Egipto", codigo: "eg" },
  { nombre: "El Salvador", codigo: "sv" },
  { nombre: "Emiratos Árabes Unidos", codigo: "ae" },
  { nombre: "España", codigo: "es" },
  { nombre: "Estados Unidos", codigo: "us" },
  { nombre: "Etiopía", codigo: "et" },
  { nombre: "Filipinas", codigo: "ph" },
  { nombre: "Finlandia", codigo: "fi" },
  { nombre: "Francia", codigo: "fr" },
  { nombre: "Grecia", codigo: "gr" },
  { nombre: "Guatemala", codigo: "gt" },
  { nombre: "Haití", codigo: "ht" },
  { nombre: "Honduras", codigo: "hn" },
  { nombre: "Hungría", codigo: "hu" },
  { nombre: "India", codigo: "in" },
  { nombre: "Indonesia", codigo: "id" },
  { nombre: "Irak", codigo: "iq" },
  { nombre: "Irán", codigo: "ir" },
  { nombre: "Irlanda", codigo: "ie" },
  { nombre: "Islandia", codigo: "is" },
  { nombre: "Israel", codigo: "il" },
  { nombre: "Italia", codigo: "it" },
  { nombre: "Jamaica", codigo: "jm" },
  { nombre: "Japón", codigo: "jp" },
  { nombre: "Jordania", codigo: "jo" },
  { nombre: "Kazajistán", codigo: "kz" },
  { nombre: "Kenia", codigo: "ke" },
  { nombre: "Letonia", codigo: "lv" },
  { nombre: "Líbano", codigo: "lb" },
  { nombre: "Libia", codigo: "ly" },
  { nombre: "Lituania", codigo: "lt" },
  { nombre: "Malasia", codigo: "my" },
  { nombre: "Marruecos", codigo: "ma" },
  { nombre: "México", codigo: "mx" },
  { nombre: "Nicaragua", codigo: "ni" },
  { nombre: "Nigeria", codigo: "ng" },
  { nombre: "Noruega", codigo: "no" },
  { nombre: "Nueva Zelanda", codigo: "nz" },
  { nombre: "Pakistán", codigo: "pk" },
  { nombre: "Panamá", codigo: "pa" },
  { nombre: "Paraguay", codigo: "py" },
  { nombre: "Países Bajos", codigo: "nl" },
  { nombre: "Perú", codigo: "pe" },
  { nombre: "Polonia", codigo: "pl" },
  { nombre: "Portugal", codigo: "pt" },
  { nombre: "Puerto Rico", codigo: "pr" },
  { nombre: "Qatar", codigo: "qa" },
  { nombre: "Reino Unido", codigo: "gb" },
  { nombre: "República Checa", codigo: "cz" },
  { nombre: "República Dominicana", codigo: "do" },
  { nombre: "Rumania", codigo: "ro" },
  { nombre: "Rusia", codigo: "ru" },
  { nombre: "Senegal", codigo: "sn" },
  { nombre: "Serbia", codigo: "rs" },
  { nombre: "Singapur", codigo: "sg" },
  { nombre: "Sudáfrica", codigo: "za" },
  { nombre: "Suecia", codigo: "se" },
  { nombre: "Suiza", codigo: "ch" },
  { nombre: "Siria", codigo: "sy" },
  { nombre: "Tailandia", codigo: "th" },
  { nombre: "Taiwán", codigo: "tw" },
  { nombre: "Túnez", codigo: "tn" },
  { nombre: "Turquía", codigo: "tr" },
  { nombre: "Ucrania", codigo: "ua" },
  { nombre: "Uruguay", codigo: "uy" },
  { nombre: "Uzbekistán", codigo: "uz" },
  { nombre: "Venezuela", codigo: "ve" },
  { nombre: "Vietnam", codigo: "vn" },
  { nombre: "Yemen", codigo: "ye" },
  { nombre: "Zambia", codigo: "zm" },
  { nombre: "Zimbabue", codigo: "zw" },
];

export default function SelectPais({ onChange, valorSeleccionado }: Props) {
  const opciones = paises.map((pais) => ({
    value: pais.nombre,
    label: pais.nombre,
    codigo: pais.codigo,
  }));

  const valorActual =
    opciones.find((op) => op.value === valorSeleccionado) || null;

  const customOption = (props: any) => {
    const { data, innerRef, innerProps } = props;
    return (
      <div
        ref={innerRef}
        {...innerProps}
        className="flex items-center px-3 py-2 hover:bg-gray-100"
      >
        <img
          src={`https://flagcdn.com/w20/${data.codigo}.png`}
          alt={data.label}
          className="w-5 h-3 rounded-sm mr-2"
        />
        <span className="text-sm">{data.label}</span>
      </div>
    );
  };

  const customSingleValue = (props: any) => {
    const { data } = props;
    return (
      <components.SingleValue {...props}>
        <div className="flex items-center">
          <img
            src={`https://flagcdn.com/w20/${data.codigo}.png`}
            alt={data.label}
            className="w-5 h-3 rounded-sm mr-2"
          />
          {data.label}
        </div>
      </components.SingleValue>
    );
  };

  return (
    <div className="col-span-1">
      <Select
        options={opciones}
        value={valorActual}
        onChange={(opcion) => onChange(opcion?.value || "")}
        placeholder="Selecciona un país"
        isClearable
        components={{ Option: customOption, SingleValue: customSingleValue }}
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
  );
}
