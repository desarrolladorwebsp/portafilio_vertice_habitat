export const projects = [
  [
    "costa",
    "Casa Acantilado",
    "Matanzas",
    "Residencial",
    "320",
    "2025",
    "Dos planos de hormigón enmarcan el Pacífico. Las celosías de madera filtran el sol de la tarde y dan privacidad a los dormitorios.",
  ],
  [
    "lago",
    "Casa del Lago",
    "Puerto Varas",
    "Residencial",
    "280",
    "2025",
    "Un volumen de madera oscura se eleva sobre la ribera para conservar la vegetación y abrir las vistas al lago.",
  ],
  [
    "patio",
    "Patio Oriente",
    "Vitacura",
    "Oficinas",
    "640",
    "2024",
    "Las oficinas se organizan alrededor de un patio de ladrillo. Los corredores cubiertos conectan las áreas de trabajo y ofrecen lugares de encuentro.",
  ],
  [
    "bruma",
    "Bruma",
    "Zapallar",
    "Restaurante",
    "210",
    "2024",
    "Una barra de roble recorre el salón frente al mar. La luz cálida sobre cada mesa acompaña el paso de la tarde a la noche.",
  ],
];

export const slugs = [
  "casa-acantilado",
  "casa-del-lago",
  "patio-oriente",
  "bruma",
];
export const wide = (key: string) =>
  "/" + key + (key === "costa" ? "" : "-wide") + ".webp";
