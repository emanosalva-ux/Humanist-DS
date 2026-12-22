// Proyecto de ejemplo para los tests: una paleta de un solo modo y unos roles con dos.
import type { Project, Value } from "./model";

export const color = (hex: string, alpha = 1): Value => ({ kind: "color", hex, alpha });
export const ref = (tokenId: string, alpha = 1): Value => ({ kind: "ref", tokenId, alpha });

export function fixture(): Project {
  return {
    name: "Mi proyecto",
    collections: [
      {
        id: "paleta",
        name: "Paleta",
        modes: [{ id: "valor", name: "Valor" }],
        tokens: [
          { id: "g50", path: "gris/50", description: "", values: { valor: color("#fafafa") } },
          { id: "g900", path: "gris/900", description: "", values: { valor: color("#202226") } },
        ],
      },
      {
        id: "roles",
        name: "Roles",
        modes: [
          { id: "claro", name: "Claro" },
          { id: "oscuro", name: "Oscuro" },
        ],
        tokens: [
          {
            id: "principal",
            path: "fondo/principal",
            description: "Fondo de la pantalla",
            values: { claro: ref("g50"), oscuro: ref("g900") },
          },
          {
            id: "tarjeta",
            path: "fondo/tarjeta",
            description: "",
            values: { claro: color("#ffffff"), oscuro: ref("principal", 0.5) },
          },
        ],
      },
    ],
  };
}
