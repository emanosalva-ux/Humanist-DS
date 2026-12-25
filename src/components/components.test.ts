import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { compile } from "@tailwindcss/node";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { MONO_SIZES, TYPE_VARIANTS, variantClasses } from "../tokens/type-variants";
import { model } from "../tokens/load-theme.node";
import { FOREGROUND_CLASSES } from "./internal/foreground";
import { Button, Heading, IconButton, Link, Text, TextMono } from "./index";

const html = (component: unknown, props: object = {}) =>
  renderToStaticMarkup(createElement(component as React.FC, props, "Texto"));
const classesOf = (markup: string) => markup.match(/class="([^"]*)"/)![1]!.split(" ");
const tagOf = (markup: string) => markup.match(/^<(\w+)/)![1];

describe("Text", () => {
  it("por defecto es un span en base, normal y default, sin corte", () => {
    expect(html(Text)).toBe('<span class="text-base font-normal text-pretty text-default">Texto</span>');
  });

  it("aplica cada tamaño con cada peso permitido", () => {
    for (const [size, variants] of Object.entries(TYPE_VARIANTS)) {
      for (const variant of variants) {
        expect(classesOf(html(Text, { size, weight: variant.weight }))).toEqual([...variantClasses(size, variant).split(" "), "text-pretty", "text-default"]);
      }
    }
  });

  it("el peso por defecto existe en su tamaño: medium en xs y normal en el resto", () => {
    for (const [size, variants] of Object.entries(TYPE_VARIANTS)) {
      const weight = size === "xs" ? "medium" : "normal";
      expect(classesOf(html(Text, { size }))).toContain(`font-${weight}`);
      expect(variants.map((v) => v.weight)).toContain(weight);
    }
  });

  it("cambia la etiqueta sin cambiar las clases", () => {
    for (const as of ["p", "div", "label", "small", "strong", "em", "li", "dt", "dd"]) {
      expect(tagOf(html(Text, { as }))).toBe(as);
      expect(classesOf(html(Text, { as }))).toEqual(classesOf(html(Text)));
    }
  });

  it("pasa los atributos HTML, className y style", () => {
    const out = html(Text, { as: "label", htmlFor: "campo", id: "a", className: "mt-2", style: { order: 1 }, maxLines: 2 });
    expect(out).toContain('for="campo"');
    expect(out).toContain('id="a"');
    expect(classesOf(out).at(-1)).toBe("mt-2");
    expect(out).toContain('style="order:1;--max-lines:2"');
  });
});

describe("TextMono", () => {
  it("por defecto es un span en base", () => {
    expect(html(TextMono)).toBe('<span class="text-base font-normal font-mono text-default">Texto</span>');
  });

  it("va siempre en normal y cambia de tamaño, color y etiqueta", () => {
    for (const size of MONO_SIZES) {
      expect(html(TextMono, { size, as: "dd", foreground: "inherit" })).toBe(
        `<dd class="text-${size} font-normal font-mono text-inherit">Texto</dd>`,
      );
    }
  });
});

describe("Heading", () => {
  it("por defecto es un h2 con el estilo h2", () => {
    expect(html(Heading)).toBe('<h2 class="text-h2 text-balance text-default">Texto</h2>');
  });

  it("la etiqueta sigue a type, y as la cambia sin tocar el estilo", () => {
    for (const type of ["h1", "h2", "h3"]) {
      expect(tagOf(html(Heading, { type }))).toBe(type);
      expect(html(Heading, { type, as: "h5" })).toBe(`<h5 class="text-${type} text-balance text-default">Texto</h5>`);
    }
  });
});

describe("Button e IconButton", () => {
  it("por defecto son un botón de HTML que no envía formularios; htmlType lo cambia", () => {
    for (const component of [Button, IconButton]) {
      expect(html(component)).toContain('type="button"');
      expect(html(component, { type: "secondary", htmlType: "submit" })).toContain('type="submit"');
    }
  });

  it("IconButton lleva el nombre en el botón y oculta el icono", () => {
    const out = html(IconButton, { "aria-label": "Nuevo", icon: "+" });
    expect(out).toContain('aria-label="Nuevo"');
    expect(out).toMatch(/<span aria-hidden="true"[^>]*>\+<\/span>/);
  });
});

describe("contraste alto de Windows", () => {
  it("todos los tipos de botón tienen borde cuando el sistema quita los fondos", () => {
    for (const type of ["primary", "secondary", "tertiary", "quaternary", "destructive"]) {
      expect(classesOf(html(Button, { type })).some((c) => ["forced-colors:border", "after:border"].includes(c)), type).toBe(true);
    }
  });
});

describe("Link", () => {
  it("por defecto es un enlace subrayado, sin tamaño ni peso propios", () => {
    const out = html(Link, { href: "/a" });
    expect(out).toMatch(/^<a href="\/a"/);
    expect(classesOf(out)).toEqual(expect.arrayContaining(["underline", "text-link"]));
    expect(classesOf(out).filter((c) => /^(text-(base|sm|xs|h\d)|font-|tracking-)/.test(c))).toEqual([]);
  });

  it("external abre otra pestaña y lo avisa; foreground cambia el color", () => {
    const out = html(Link, { href: "/a", external: true, foreground: "inherit" });
    expect(out).toContain('target="_blank" rel="noopener noreferrer"');
    expect(out).toContain("(se abre en otra pestaña)");
    expect(classesOf(out)).toContain("text-inherit");
  });
});

describe("clases compartidas", () => {
  it("el reparto de líneas es el `textWrap` de cada estilo en los JSON", () => {
    const { text } = JSON.parse(readFileSync(new URL("../../tokens/semantic/typography.tokens.json", import.meta.url), "utf8")) as {
      text: Record<string, { $extensions: { textWrap: string } }>;
    };
    const wrap = (name: string) => `text-${text[name]!.$extensions.textWrap}`;
    for (const type of ["h1", "h2", "h3"]) expect(classesOf(html(Heading, { type }))).toContain(wrap(type));
    for (const size of Object.keys(TYPE_VARIANTS)) expect(classesOf(html(Text, { size }))).toContain(wrap(size));
  });

  it("foreground: los tokens de theme.css, sin placeholder, interacción ni los que van sobre un fondo de color", () => {
    const tokens = model.tokens
      .filter((t) => t.category === "foreground" && ["base", "status", "color"].includes(t.group))
      .map((t) => t.name.replace("foreground-", ""))
      .filter((n) => n !== "placeholder");
    expect(Object.keys(FOREGROUND_CLASSES).sort()).toEqual([...tokens, "inherit"].sort());
    for (const [name, cls] of Object.entries(FOREGROUND_CLASSES)) expect(cls).toBe(`text-${name}`);
  });

  it("todas las clases existen en Tailwind con theme.css", async () => {
    const used = new Set([
      ...Object.values(FOREGROUND_CLASSES),
      ...Object.entries(TYPE_VARIANTS).flatMap(([size, l]) => l.flatMap(({ weight }) => classesOf(html(Text, { size, weight })))),
      ...["h1", "h2", "h3"].flatMap((type) => classesOf(html(Heading, { type }))),
      ...classesOf(html(Link, { href: "/a" })).filter((c) => !c.includes(":")),
      ...[1, 2].flatMap((maxLines) => classesOf(html(TextMono, { maxLines }))),
    ]);
    const base = fileURLToPath(new URL("../styles/", import.meta.url));
    const compiler = await compile(`@import "tailwindcss";\n@import "./theme.css";`, { base, onDependency: () => {} });
    const css = compiler.build([...used]).replaceAll("\\", "");
    for (const c of used) expect(css, `falta .${c}`).toContain(`.${c} {`);
  });
});
