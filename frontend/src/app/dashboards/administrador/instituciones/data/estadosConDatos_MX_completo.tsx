

export const estadosConDatos: {
  [estado: string]: {
    ciudades: string[];
    municipios: string[];
    colonias: {
      [ciudad: string]: string[];
    };
  };
} = {
  "Aguascalientes": {
    "ciudades": [
      "Aguascalientes",
      "Jesús María",
      "Calvillo"
    ],
    "municipios": [
      "Aguascalientes",
      "Jesús María",
      "Rincón de Romos"
    ],
    "colonias": {
      "Aguascalientes": [
        "Centro",
        "Jardines de la Asunción",
        "San Marcos"
      ],
      "Jesús María": [
        "El Llano",
        "Chichimeco",
        "Los Arquitos"
      ],
      "Calvillo": [
        "La Labor",
        "El Guayabo",
        "Malpaso"
      ]
    }
  },
  "Baja California": {
    "ciudades": [
      "Tijuana",
      "Mexicali",
      "Ensenada"
    ],
    "municipios": [
      "Tijuana",
      "Mexicali",
      "Ensenada"
    ],
    "colonias": {
      "Tijuana": [
        "Zona Río",
        "Otay",
        "La Mesa"
      ],
      "Mexicali": [
        "Centro Cívico",
        "Palaco",
        "Río Nuevo"
      ],
      "Ensenada": [
        "El Sauzal",
        "Chapultepec",
        "Maneadero"
      ]
    }
  },
  "Baja California Sur": {
    "ciudades": [
      "La Paz",
      "Cabo San Lucas",
      "San José del Cabo"
    ],
    "municipios": [
      "La Paz",
      "Los Cabos",
      "Comondú"
    ],
    "colonias": {
      "La Paz": [
        "Centro",
        "El Centenario",
        "Colina del Sol"
      ],
      "Cabo San Lucas": [
        "El Tezal",
        "Centro",
        "Brisas del Pacífico"
      ],
      "San José del Cabo": [
        "San José Viejo",
        "Centro",
        "Club Campestre"
      ]
    }
  },
  "Campeche": {
    "ciudades": [
      "Campeche",
      "Ciudad del Carmen",
      "Champotón"
    ],
    "municipios": [
      "Campeche",
      "Carmen",
      "Champotón"
    ],
    "colonias": {
      "Campeche": [
        "Centro",
        "Bellavista",
        "Santa Lucía"
      ],
      "Ciudad del Carmen": [
        "Justo Sierra",
        "Tila",
        "Pallás"
      ],
      "Champotón": [
        "La Joya",
        "El Aguacatal",
        "Centro"
      ]
    }
  },
  "Chiapas": {
    "ciudades": [
      "Tuxtla Gutiérrez",
      "San Cristóbal de las Casas",
      "Tapachula"
    ],
    "municipios": [
      "Tuxtla Gutiérrez",
      "San Cristóbal",
      "Tapachula"
    ],
    "colonias": {
      "Tuxtla Gutiérrez": [
        "Terán",
        "Patria Nueva",
        "Las Granjas"
      ],
      "San Cristóbal de las Casas": [
        "Centro",
        "San Ramón",
        "El Cerrillo"
      ],
      "Tapachula": [
        "Centro",
        "Colinas del Rey",
        "Las Américas"
      ]
    }
  },
  "Chihuahua": {
    "ciudades": [
      "Chihuahua",
      "Ciudad Juárez",
      "Delicias"
    ],
    "municipios": [
      "Chihuahua",
      "Juárez",
      "Delicias"
    ],
    "colonias": {
      "Chihuahua": [
        "Centro",
        "San Felipe",
        "Villa Juárez"
      ],
      "Ciudad Juárez": [
        "Campestre",
        "Infonavit Juárez Nuevo",
        "Centro"
      ],
      "Delicias": [
        "Carmen Serdán",
        "Laderas del Norte",
        "Delicias Centro"
      ]
    }
  },
  "CDMX": {
    "ciudades": [
      "Ciudad de México",
      "Coyoacán",
      "Iztapalapa",
      "Tlalpan"
    ],
    "municipios": [
      "Álvaro Obregón",
      "Benito Juárez",
      "Iztapalapa",
      "Coyoacán"
    ],
    "colonias": {
      "Ciudad de México": [
        "Roma Norte",
        "Juárez",
        "Narvarte"
      ],
      "Coyoacán": [
        "Del Carmen",
        "Copilco",
        "Ajusco"
      ],
      "Iztapalapa": [
        "Santa Cruz Meyehualco",
        "Cabeza de Juárez",
        "Los Ángeles"
      ],
      "Tlalpan": [
        "Tlalpan Centro",
        "Miguel Hidalgo",
        "San Andrés Totoltepec"
      ]
    }
  },
  "Coahuila": {
    "ciudades": [
      "Saltillo",
      "Torreón",
      "Piedras Negras"
    ],
    "municipios": [
      "Saltillo",
      "Torreón",
      "Piedras Negras"
    ],
    "colonias": {
      "Saltillo": [
        "Zona Centro",
        "República",
        "Morelos"
      ],
      "Torreón": [
        "San Isidro",
        "Las Fuentes",
        "Centro"
      ],
      "Piedras Negras": [
        "Doctores",
        "Lomas de la Villa",
        "Residencial"
      ]
    }
  },
  "Colima": {
    "ciudades": [
      "Colima",
      "Manzanillo",
      "Tecomán"
    ],
    "municipios": [
      "Colima",
      "Manzanillo",
      "Tecomán"
    ],
    "colonias": {
      "Colima": [
        "Centro",
        "El Diezmo",
        "La Albarrada"
      ],
      "Manzanillo": [
        "Las Brisas",
        "Santiago",
        "Salagua"
      ],
      "Tecomán": [
        "Centro",
        "Bayardo",
        "Real del Bosque"
      ]
    }
  },
  "Durango": {
    "ciudades": [
      "Durango",
      "Gómez Palacio",
      "Lerdo"
    ],
    "municipios": [
      "Durango",
      "Gómez Palacio",
      "Lerdo"
    ],
    "colonias": {
      "Durango": [
        "Centro",
        "Guadalupe Victoria",
        "El Refugio"
      ],
      "Gómez Palacio": [
        "Centro",
        "El Vergel",
        "Filadelfia"
      ],
      "Lerdo": [
        "San Isidro",
        "Las Cruces",
        "Centro"
      ]
    }
  },
  "Estado de México": {
    "ciudades": [
      "Toluca",
      "Ecatepec",
      "Naucalpan",
      "Nezahualcóyotl"
    ],
    "municipios": [
      "Toluca",
      "Ecatepec",
      "Naucalpan",
      "Nezahualcóyotl"
    ],
    "colonias": {
      "Toluca": [
        "Centro",
        "Santa Ana Tlapaltitlán",
        "La Magdalena"
      ],
      "Ecatepec": [
        "Ciudad Azteca",
        "San Cristóbal",
        "Jardines de Morelos"
      ],
      "Naucalpan": [
        "Satélite",
        "Lomas Verdes",
        "El Molinito"
      ],
      "Nezahualcóyotl": [
        "Las Águilas",
        "Perla Reforma",
        "El Sol"
      ]
    }
  },
  "Guanajuato": {
    "ciudades": [
      "León",
      "Irapuato",
      "Celaya"
    ],
    "municipios": [
      "León",
      "Irapuato",
      "Celaya"
    ],
    "colonias": {
      "León": [
        "Centro",
        "Obregón",
        "La Martinica"
      ],
      "Irapuato": [
        "Las Heras",
        "Floresta",
        "Jardines de Irapuato"
      ],
      "Celaya": [
        "Resurgimiento",
        "Del Parque",
        "Valle Hermoso"
      ]
    }
  },
  "Guerrero": {
    "ciudades": [
      "Acapulco",
      "Chilpancingo",
      "Iguala"
    ],
    "municipios": [
      "Acapulco",
      "Chilpancingo",
      "Iguala"
    ],
    "colonias": {
      "Acapulco": [
        "Coloso",
        "Mozimba",
        "Costa Azul"
      ],
      "Chilpancingo": [
        "Centro",
        "San Rafael",
        "Ignacio Manuel Altamirano"
      ],
      "Iguala": [
        "Tuxpan",
        "Adolfo López Mateos",
        "Centro"
      ]
    }
  },
  "Hidalgo": {
    "ciudades": [
      "Pachuca",
      "Tulancingo",
      "Tula"
    ],
    "municipios": [
      "Pachuca",
      "Tulancingo",
      "Tula de Allende"
    ],
    "colonias": {
      "Pachuca": [
        "Centro",
        "El Palmar",
        "Piracantos"
      ],
      "Tulancingo": [
        "La Morena",
        "Napateco",
        "Centro"
      ],
      "Tula": [
        "El Llano",
        "Centro",
        "San Lorenzo"
      ]
    }
  },
  "Jalisco": {
    "ciudades": [
      "Guadalajara",
      "Zapopan",
      "Tlaquepaque"
    ],
    "municipios": [
      "Guadalajara",
      "Zapopan",
      "Tlaquepaque"
    ],
    "colonias": {
      "Guadalajara": [
        "Americana",
        "Providencia",
        "Centro"
      ],
      "Zapopan": [
        "La Estancia",
        "Santa Margarita",
        "Ciudad Granja"
      ],
      "Tlaquepaque": [
        "Centro",
        "Las Huertas",
        "Revolución"
      ]
    }
  },
  "Michoacán": {
    "ciudades": [
      "Morelia",
      "Uruapan",
      "Zamora"
    ],
    "municipios": [
      "Morelia",
      "Uruapan",
      "Zamora"
    ],
    "colonias": {
      "Morelia": [
        "Centro",
        "Chapultepec",
        "Villa Universidad"
      ],
      "Uruapan": [
        "La Mora",
        "Los Ángeles",
        "El Vergel"
      ],
      "Zamora": [
        "El Duero",
        "Centro",
        "Jardines de Catedral"
      ]
    }
  },
  "Morelos": {
    "ciudades": [
      "Cuernavaca",
      "Jiutepec",
      "Cuautla"
    ],
    "municipios": [
      "Cuernavaca",
      "Jiutepec",
      "Cuautla"
    ],
    "colonias": {
      "Cuernavaca": [
        "Vista Hermosa",
        "Delicias",
        "Centro"
      ],
      "Jiutepec": [
        "Otilio Montaño",
        "Civac",
        "El Texcal"
      ],
      "Cuautla": [
        "Gabriel Tepepa",
        "Izcali",
        "Centro"
      ]
    }
  },
  "Nayarit": {
    "ciudades": [
      "Tepic",
      "Bahía de Banderas",
      "Compostela"
    ],
    "municipios": [
      "Tepic",
      "Bahía de Banderas",
      "Compostela"
    ],
    "colonias": {
      "Tepic": [
        "Centro",
        "Los Sauces",
        "Mololoa"
      ],
      "Bahía de Banderas": [
        "Mezcales",
        "Valle de Banderas",
        "San José del Valle"
      ],
      "Compostela": [
        "La Peñita",
        "Las Varas",
        "Centro"
      ]
    }
  },
  "Nuevo León": {
    "ciudades": [
      "Monterrey",
      "San Nicolás",
      "Guadalupe"
    ],
    "municipios": [
      "Monterrey",
      "San Nicolás",
      "Guadalupe"
    ],
    "colonias": {
      "Monterrey": [
        "Mitras",
        "Obispado",
        "Cumbres"
      ],
      "San Nicolás": [
        "Anáhuac",
        "Paseo de los Andes",
        "Residencial Periférico"
      ],
      "Guadalupe": [
        "Linda Vista",
        "Reforma",
        "Tres Caminos"
      ]
    }
  },
  "Oaxaca": {
    "ciudades": [
      "Oaxaca de Juárez",
      "Salina Cruz",
      "Juchitán"
    ],
    "municipios": [
      "Oaxaca de Juárez",
      "Salina Cruz",
      "Juchitán de Zaragoza"
    ],
    "colonias": {
      "Oaxaca de Juárez": [
        "Reforma",
        "Centro",
        "San Felipe del Agua"
      ],
      "Salina Cruz": [
        "Centro",
        "Petrolera",
        "Lomas de Galindo"
      ],
      "Juchitán": [
        "Séptima Sección",
        "Primera Sección",
        "Centro"
      ]
    }
  },
  "Puebla": {
    "ciudades": [
      "Puebla",
      "Atlixco",
      "Tehuacán"
    ],
    "municipios": [
      "Puebla",
      "Atlixco",
      "Tehuacán"
    ],
    "colonias": {
      "Puebla": [
        "La Paz",
        "Centro",
        "Mayorazgo"
      ],
      "Atlixco": [
        "Centro",
        "El León",
        "Ahuehuete"
      ],
      "Tehuacán": [
        "Centro",
        "Santa Cecilia",
        "San Lorenzo"
      ]
    }
  },
  "Querétaro": {
    "ciudades": [
      "Querétaro",
      "San Juan del Río",
      "El Marqués"
    ],
    "municipios": [
      "Querétaro",
      "San Juan del Río",
      "El Marqués"
    ],
    "colonias": {
      "Querétaro": [
        "Centro",
        "Jurica",
        "Cimatario"
      ],
      "San Juan del Río": [
        "Centro",
        "La Floresta",
        "Pedregoso"
      ],
      "El Marqués": [
        "Zibatá",
        "La Cañada",
        "El Mirador"
      ]
    }
  },
  "Quintana Roo": {
    "ciudades": [
      "Cancún",
      "Playa del Carmen",
      "Chetumal"
    ],
    "municipios": [
      "Benito Juárez",
      "Solidaridad",
      "Othón P. Blanco"
    ],
    "colonias": {
      "Cancún": [
        "Supermanzana 3",
        "Zona Hotelera",
        "Centro"
      ],
      "Playa del Carmen": [
        "Ejidal",
        "Gonzalo Guerrero",
        "Centro"
      ],
      "Chetumal": [
        "Centro",
        "Forjadores",
        "Adolfo López Mateos"
      ]
    }
  },
  "San Luis Potosí": {
    "ciudades": [
      "San Luis Potosí",
      "Soledad",
      "Ciudad Valles"
    ],
    "municipios": [
      "San Luis Potosí",
      "Soledad de Graciano Sánchez",
      "Ciudad Valles"
    ],
    "colonias": {
      "San Luis Potosí": [
        "Centro",
        "Tangamanga",
        "Lomas"
      ],
      "Soledad": [
        "San Felipe",
        "Rivas Guillén",
        "Centro"
      ],
      "Ciudad Valles": [
        "Vergel",
        "Tampico",
        "Altavista"
      ]
    }
  },
  "Sinaloa": {
    "ciudades": [
      "Culiacán",
      "Mazatlán",
      "Los Mochis"
    ],
    "municipios": [
      "Culiacán",
      "Mazatlán",
      "Ahome"
    ],
    "colonias": {
      "Culiacán": [
        "Guadalupe",
        "Las Quintas",
        "Tres Ríos"
      ],
      "Mazatlán": [
        "Centro",
        "El Cid",
        "Sábalo Country"
      ],
      "Los Mochis": [
        "Scally",
        "Centro",
        "Las Fuentes"
      ]
    }
  },
  "Sonora": {
    "ciudades": [
      "Hermosillo",
      "Cajeme",
      "Nogales"
    ],
    "municipios": [
      "Hermosillo",
      "Cajeme",
      "Nogales"
    ],
    "colonias": {
      "Hermosillo": [
        "Villa de Seris",
        "Pitic",
        "Centro"
      ],
      "Cajeme": [
        "Centro",
        "Villa Bonita",
        "Valle Verde"
      ],
      "Nogales": [
        "Centro",
        "Kennedy",
        "Bachoco"
      ]
    }
  },
  "Tabasco": {
    "ciudades": [
      "Villahermosa",
      "Cárdenas",
      "Comalcalco"
    ],
    "municipios": [
      "Centro",
      "Cárdenas",
      "Comalcalco"
    ],
    "colonias": {
      "Villahermosa": [
        "Gaviotas",
        "Centro",
        "Tabasco 2000"
      ],
      "Cárdenas": [
        "Centro",
        "El Toloque",
        "Constitución"
      ],
      "Comalcalco": [
        "Centro",
        "Tecolutilla",
        "Guayabal"
      ]
    }
  },
  "Tamaulipas": {
    "ciudades": [
      "Tampico",
      "Reynosa",
      "Matamoros"
    ],
    "municipios": [
      "Tampico",
      "Reynosa",
      "Matamoros"
    ],
    "colonias": {
      "Tampico": [
        "Centro",
        "Lomas de Rosales",
        "Altavista"
      ],
      "Reynosa": [
        "Longoria",
        "Centro",
        "Balcones de Alcalá"
      ],
      "Matamoros": [
        "Buena Vista",
        "Centro",
        "Las Brisas"
      ]
    }
  },
  "Tlaxcala": {
    "ciudades": [
      "Tlaxcala",
      "Apizaco",
      "Huamantla"
    ],
    "municipios": [
      "Tlaxcala",
      "Apizaco",
      "Huamantla"
    ],
    "colonias": {
      "Tlaxcala": [
        "Centro",
        "Ocotlán",
        "El Sabinal"
      ],
      "Apizaco": [
        "Centro",
        "Santa Anita",
        "La Concepción"
      ],
      "Huamantla": [
        "Centro",
        "Emiliano Zapata",
        "La Preciosa"
      ]
    }
  },
  "Veracruz": {
    "ciudades": [
      "Veracruz",
      "Xalapa",
      "Coatzacoalcos"
    ],
    "municipios": [
      "Veracruz",
      "Xalapa",
      "Coatzacoalcos"
    ],
    "colonias": {
      "Veracruz": [
        "Centro",
        "Revolución",
        "Costa Verde"
      ],
      "Xalapa": [
        "Centro",
        "Fovissste",
        "Jalapa 2000"
      ],
      "Coatzacoalcos": [
        "Centro",
        "Petrolera",
        "Las Gaviotas"
      ]
    }
  },
  "Yucatán": {
    "ciudades": [
      "Mérida",
      "Valladolid",
      "Progreso"
    ],
    "municipios": [
      "Mérida",
      "Valladolid",
      "Progreso"
    ],
    "colonias": {
      "Mérida": [
        "Centro",
        "Francisco de Montejo",
        "Itzimná"
      ],
      "Valladolid": [
        "Centro",
        "Candelaria",
        "San Juan"
      ],
      "Progreso": [
        "Centro",
        "Chuburná",
        "Yucalpetén"
      ]
    }
  },
  "Zacatecas": {
    "ciudades": [
      "Zacatecas",
      "Guadalupe",
      "Fresnillo"
    ],
    "municipios": [
      "Zacatecas",
      "Guadalupe",
      "Fresnillo"
    ],
    "colonias": {
      "Zacatecas": [
        "Centro",
        "Minera",
        "La Escondida"
      ],
      "Guadalupe": [
        "Tierra y Libertad",
        "Campo Bravo",
        "Centro"
      ],
      "Fresnillo": [
        "Centro",
        "Esparza",
        "Del Valle"
      ]
    }
  }
};
