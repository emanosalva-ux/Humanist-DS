import { describe, expect, it } from "vitest";
import { type CsfMeta, type CsfModule, catalogItems, groupCatalog, searchCatalog } from "./component-catalog";

/** Un archivo de stories con ese `meta` y esas stories. */
const file = (meta: CsfMeta, ...names: string[]): CsfModule => Object.fromEntries(names.map((name) => [name, { input: {}, meta: { input: meta } }]));

const modules = {
  "a.stories.tsx": file({ title: "Components/Button", parameters: { docs: { description: { component: "Ejecuta una acción con un clic." } } } }, "Primary", "Catalog"),
  "b.stories.tsx": file({ title: "Components/Dialogo", parameters: {} }, "Default"),
  "c.stories.tsx": file({ title: "Foundations/Colors" }, "Default"),
  "d.stories.tsx": file({ title: "Components/Heading" }, "Default"),
};

describe("Catalog", () => {
  const items = catalogItems(modules);

  it("toma los componentes de Components y de sus carpetas, ordenados por nombre", () => {
    expect(items.map((i) => i.name)).toEqual(["Button", "Dialogo", "Heading"]);
  });

  it("agrupa por la carpeta, con los grupos en orden alfabético", () => {
    const list = [{ name: "Text", group: "Text and icons" }, { name: "Button", group: "Actions" }, { name: "Icon", group: "Text and icons" }];
    expect(groupCatalog(list).map(([group, l]) => [group, l.map((i) => i.name)])).toEqual([["Actions", ["Button"]], ["Text and icons", ["Text", "Icon"]]]);
    expect(catalogItems({ a: file({ title: "Components/Form fields/InputOtp" }, "Default") })[0]).toMatchObject({ name: "InputOtp", group: "Form fields" });
  });

  it("enlaza a la página Docs del componente", () => {
    expect(items[0]!.href).toBe("?path=/docs/components-button--docs");
  });

  it("usa la story Catalog como vista previa; si no hay, la primera", () => {
    expect(items.map((i) => i.previewExport)).toEqual(["Catalog", "Default", "Default"]);
  });

  it("busca en nombre y descripción, sin mayúsculas ni tildes", () => {
    expect(searchCatalog(items, "ACCION").map((i) => i.name)).toEqual(["Button"]);
    expect(searchCatalog(items, "diálogo").map((i) => i.name)).toEqual(["Dialogo"]);
    expect(searchCatalog(items, "  ")).toHaveLength(3);
    expect(searchCatalog(items, "button modal")).toEqual([]);
  });
});
