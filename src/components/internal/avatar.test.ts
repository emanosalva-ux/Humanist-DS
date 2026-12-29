import { describe, expect, it } from "vitest";
import { avatarColorClasses, personInitials, personName } from "./avatar";

const initials = (firstName: string, lastName?: string) => personInitials({ firstName, lastName }).join("");

describe("iniciales", () => {
  it("son la de los nombres y la de los apellidos, en mayúscula", () => {
    expect(initials("Claudia Patricia", "Rodríguez Gómez")).toBe("CR");
    expect(initials("claudia", "rodríguez")).toBe("CR");
    expect(initials("  Claudia ", "  Rodríguez")).toBe("CR");
  });

  it("sin apellidos es una sola letra, y al revés también", () => {
    expect(initials("Claudia")).toBe("C");
    expect(initials("Claudia", "")).toBe("C");
    expect(initials("", "Rodríguez")).toBe("R");
  });

  it("no cuentan las partículas, estén en mayúscula o no", () => {
    expect(initials("Juan", "de la Cruz")).toBe("JC");
    expect(initials("María de los Ángeles", "Del Río y Peña")).toBe("MR");
    expect(initials("José", "DE LAS CASAS")).toBe("JC");
    // Una palabra que solo empieza como una partícula sí cuenta.
    expect(initials("Delia", "Lascano")).toBe("DL");
  });

  it("si solo hay partículas, cuentan", () => {
    expect(initials("Y", "La")).toBe("YL");
  });

  it("conservan tildes y Ñ, también si llegan separadas de su letra", () => {
    expect(initials("Álvaro", "ñáñez")).toBe("ÁÑ");
    expect(initials("Álvaro".normalize("NFD"), "Ñáñez".normalize("NFD"))).toBe("ÁÑ");
  });

  it("se saltan números y signos, y sin letras no hay iniciales", () => {
    expect(initials("(Ana)", "2 Ruiz")).toBe("AR");
    for (const text of ["", "   ", "1234", "—"]) expect(personInitials({ firstName: text, lastName: text })).toEqual([]);
  });
});

describe("nombre completo", () => {
  it("une nombres y apellidos sin espacios de más", () => {
    expect(personName({ firstName: " Ana  María ", lastName: "de la Cruz " })).toBe("Ana María de la Cruz");
    expect(personName({ firstName: "Ana" })).toBe("Ana");
  });
});

describe("color", () => {
  it("el de cada identificador no cambia nunca", () => {
    // Si este test falla, no lo actualices: las personas cambiarían de color en todas las apps.
    const fixed = {
      1: "green",
      42: "red",
      1040: "blue",
      1042: "orange",
      1050: "yellow",
      1054: "purple",
      "PAC-004518": "purple",
      "a3f1c2d4-5b6e-4f70-8a91-b2c3d4e5f607": "red",
      José: "blue",
    };
    for (const [id, color] of Object.entries(fixed)) expect(avatarColorClasses(id), id).toBe(`bg-${color} text-on-${color}`);
  });

  it("es el mismo si el identificador llega como número o como texto", () => {
    expect(avatarColorClasses(1042)).toBe(avatarColorClasses("1042"));
  });

  it.each([
    ["números seguidos", (i: number) => i],
    ["códigos", (i: number) => `PAC-${String(i).padStart(6, "0")}`],
    ["de cien en cien", (i: number) => i * 100],
  ])("reparte los seis colores por igual, sin gris: %s", (_name, id) => {
    const count = new Map<string, number>();
    for (let i = 1; i <= 6000; i++) {
      const color = avatarColorClasses(id(i));
      count.set(color, (count.get(color) ?? 0) + 1);
    }
    expect([...count.keys()].sort()).toEqual(["blue", "green", "orange", "purple", "red", "yellow"].map((c) => `bg-${c} text-on-${c}`));
    for (const total of count.values()) expect(Math.abs(total - 1000)).toBeLessThan(150);
  });
});
