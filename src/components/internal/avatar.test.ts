import { describe, expect, it } from "vitest";
import { avatarColorClasses, personInitial, personName } from "./avatar";

const initial = (firstName: string, lastName?: string) => personInitial({ firstName, lastName });

describe("inicial", () => {
  it("es una sola letra, la de los nombres, en mayúscula", () => {
    expect(initial("Claudia Patricia", "Rodríguez Gómez")).toBe("C");
    expect(initial("claudia", "rodríguez")).toBe("C");
    expect(initial("  Claudia ", "  Rodríguez")).toBe("C");
    expect(initial("Claudia")).toBe("C");
  });

  it("sin nombres, es la de los apellidos", () => {
    expect(initial("", "Rodríguez")).toBe("R");
    expect(initial("1234", "Rodríguez")).toBe("R");
  });

  it("no cuentan las partículas, estén en mayúscula o no", () => {
    expect(initial("de la Cruz")).toBe("C");
    expect(initial("", "Del Río y Peña")).toBe("R");
    expect(initial("DE LAS CASAS")).toBe("C");
    // Una palabra que solo empieza como una partícula sí cuenta.
    expect(initial("Delia")).toBe("D");
  });

  it("si solo hay partículas, cuentan", () => {
    expect(initial("Y", "La")).toBe("Y");
  });

  it("conserva la tilde y la Ñ, también si llegan separadas de su letra", () => {
    expect(initial("Álvaro")).toBe("Á");
    expect(initial("ñáñez")).toBe("Ñ");
    expect(initial("Álvaro".normalize("NFD"))).toBe("Á");
    expect(initial("Ñáñez".normalize("NFD"))).toBe("Ñ");
  });

  it("se salta números y signos, y sin letras no hay inicial", () => {
    expect(initial("(Ana)")).toBe("A");
    expect(initial("2 Ruiz")).toBe("R");
    for (const text of ["", "   ", "1234", "—"]) expect(initial(text, text)).toBeUndefined();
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
