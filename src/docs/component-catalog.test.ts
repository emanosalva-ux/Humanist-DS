import { describe, expect, it } from "vitest";
import { catalogItems, searchCatalog } from "./component-catalog";

const modules = {
  "a.stories.tsx": {
    default: { title: "Components/Button", parameters: { docs: { description: { component: "Ejecuta una acción con un clic." } } } },
    Primary: {},
    Catalog: {},
  },
  "b.stories.tsx": { default: { title: "Components/Dialogo", parameters: {} }, Default: {}, __namedExportsOrder: ["Default"] },
  "c.stories.tsx": { default: { title: "Reference/Utilities check" }, Default: {} },
};

describe("Catalog", () => {
  const items = catalogItems(modules);

  it("toma solo los componentes, ordenados por nombre", () => {
    expect(items.map((i) => i.name)).toEqual(["Button", "Dialogo"]);
  });

  it("enlaza a la página Docs del componente", () => {
    expect(items[0]!.href).toBe("?path=/docs/components-button--docs");
  });

  it("usa la story Catalog como vista previa; si no hay, la primera", () => {
    expect(items.map((i) => i.previewExport)).toEqual(["Catalog", "Default"]);
  });

  it("busca en nombre y descripción, sin mayúsculas ni tildes", () => {
    expect(searchCatalog(items, "ACCION").map((i) => i.name)).toEqual(["Button"]);
    expect(searchCatalog(items, "diálogo").map((i) => i.name)).toEqual(["Dialogo"]);
    expect(searchCatalog(items, "  ")).toHaveLength(2);
    expect(searchCatalog(items, "button modal")).toEqual([]);
  });
});
