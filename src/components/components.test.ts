import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { compile } from "@tailwindcss/node";
import { globSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { MONO_SIZES, TYPE_VARIANTS, variantClasses } from "../tokens/type-variants";
import { model } from "../tokens/load-theme.node";
import { FOREGROUND_CLASSES } from "./internal/foreground";
import { Avatar, AvatarGroup, Badge, BadgeFilter, Button, Checkbox, CheckboxGroup, Heading, Icon, IconButton, InputField, InputFieldOptions, InputOtp, Link, RadioButtonGroup, RadioButtonItem, SegmentedButton, SegmentedButtonItem, Switch, Tabs, TabsItem, TabsPanel, Text, TextArea, TextMono, Tooltip } from "./index";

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
    expect(html(TextMono)).toBe('<span class="text-base font-normal font-mono text-pretty text-default">Texto</span>');
  });

  it("va siempre en normal y cambia de tamaño, color y etiqueta", () => {
    for (const size of MONO_SIZES) {
      expect(html(TextMono, { size, as: "dd", foreground: "inherit" })).toBe(
        `<dd class="text-${size} font-normal font-mono text-pretty text-inherit">Texto</dd>`,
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

describe("Icon", () => {
  it("por defecto mide 20 px, toma el color del texto y no se anuncia", () => {
    const out = html(Icon, { icon: "+" });
    expect(out).toMatch(/^<span aria-hidden="true" class="[^"]+">\+<\/span>$/);
    expect(classesOf(out)).toEqual(expect.arrayContaining(["size-5", "text-inherit"]));
  });

  it("con aria-label se anuncia como imagen; vacío, no", () => {
    expect(html(Icon, { icon: "+", "aria-label": "Vacuna aplicada" })).toMatch(/^<span role="img" aria-label="Vacuna aplicada" class/);
    expect(html(Icon, { icon: "+", "aria-label": "" })).toContain('aria-hidden="true"');
  });

  it("es quien da el tamaño a los iconos de los demás componentes", () => {
    const own = [];
    for (const file of globSync("**/*.{ts,tsx}", { cwd: import.meta.dirname }).map((path) => path.replaceAll("\\", "/"))) {
      if (/\.(stories|test|typecheck)\./.test(file) || file === "Icon/Icon.tsx") continue;
      const source = readFileSync(`${import.meta.dirname}/${file}`, "utf8");
      const imported = source.match(/import \{([^}]+)\} from "lucide-react"/)?.[1]!.split(",").map((name) => name.trim()) ?? [];
      // Un icono de Lucide va sin props y en un archivo que usa `Icon`.
      const byHand = imported.some((name) => new RegExp(`<${name}\\b(?! />)`).test(source)) || (imported.length > 0 && !source.includes("<Icon "));
      if (byHand || source.includes("&>svg")) own.push(file);
    }
    // La marca de la casilla mide 12 px, que no es un tamaño de `Icon`.
    expect(own).toEqual(["Checkbox/Checkbox.tsx"]);
  });
});

describe("Badge y BadgeFilter", () => {
  it("Badge es un texto: gris por defecto, con el color que se pida y sin nada que pulsar", () => {
    const out = html(Badge);
    expect(out).not.toMatch(/<button|tabindex|role=/);
    expect(classesOf(out)).toEqual(expect.arrayContaining(["bg-gray-subtle", "text-gray"]));
    for (const color of ["gray", "blue", "purple", "green", "yellow", "orange", "red"]) {
      expect(classesOf(html(Badge, { color }))).toEqual(expect.arrayContaining([`bg-${color}-subtle`, `text-${color}`]));
    }
  });

  it("Badge outline va sin color de fondo", () => {
    expect(html(Badge, { type: "outline" })).not.toContain("bg-");
  });

  it("los iconos no se anuncian", () => {
    expect(html(Badge, { iconLeft: "+", iconRight: "-" }).match(/<span aria-hidden="true"/g)).toHaveLength(2);
  });

  it("BadgeFilter trae el icono de filtro, o el de orden con type", () => {
    expect(html(BadgeFilter, { onRemove: () => {} })).toContain("lucide-list-filter");
    expect(html(BadgeFilter, { onRemove: () => {}, type: "sort" })).toContain("lucide-arrow-up-down");
  });

  it("la × de BadgeFilter se llama «Quitar» y el texto del filtro; removeLabel lo cambia", () => {
    const out = html(BadgeFilter, { onRemove: () => {} });
    const [, button, label] = out.match(/<button[^>]*aria-labelledby="(\S+) (\S+)"/)!;
    expect(out).toMatch(/<button type="button"[^>]*aria-label="Quitar"/);
    expect(out).toContain(`id="${button}"`);
    expect(out).toContain(`id="${label}"`);
    expect(html(BadgeFilter, { onRemove: () => {}, removeLabel: "Borrar" })).toContain('aria-label="Borrar"');
  });
});

describe("Tooltip", () => {
  it("describe al elemento aunque esté cerrado, sin quitar lo que ya lo describía", () => {
    const trigger = createElement("button", { "aria-describedby": "otro" }, "Orden");
    const out = renderToStaticMarkup(createElement(Tooltip, { trigger, title: "Imprimir", text: "Tamaño carta" }));
    const [, id] = out.match(/<button aria-describedby="otro ([^"]+)"/)!;
    expect(out).toBe(`<button aria-describedby="otro ${id}">Orden</button><span id="${id}" hidden="">Imprimir. Tamaño carta</span>`);
  });
});

describe("contraste alto de Windows", () => {
  it("los badges tienen borde cuando el sistema quita los fondos", () => {
    expect(classesOf(html(Badge))).toContain("forced-colors:border");
    expect(classesOf(html(Badge, { type: "outline" }))).toContain("after:border");
    expect(classesOf(html(BadgeFilter, { onRemove: () => {} }))).toContain("after:border");
  });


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

describe("campos de formulario", () => {
  const render = (component: unknown, props: object = {}) =>
    renderToStaticMarkup(createElement(component as React.FC, { id: "campo", label: "Dato", ...props } as object));
  const optionProps = { options: [{ value: "kg", label: "kg" }], option: "kg", onOptionChange: () => {}, optionsLabel: "Unidad" };
  const FIELDS: [string, unknown, object][] = [
    ["InputField", InputField, {}],
    ["InputFieldOptions", InputFieldOptions, optionProps],
    ["InputOtp", InputOtp, {}],
    ["TextArea", TextArea, {}],
  ];
  const control = (markup: string) => markup.match(/<(?:input|textarea)[^>]*>/)![0];

  it.each(FIELDS)("%s une la etiqueta, el mensaje y lo obligatorio al control", (_name, component, props) => {
    const plain = render(component, props);
    expect(plain).toContain('<label for="campo"');
    expect(control(plain)).toContain('id="campo"');
    expect(control(plain)).not.toMatch(/aria-(required|invalid|describedby)/);
    expect(plain).toContain('<div aria-live="polite"></div>');

    const full = render(component, { ...props, required: true, helper: "Revisa el dato", validation: "error", "aria-describedby": "otro" });
    expect(control(full)).toContain('aria-required="true" aria-invalid="true" aria-describedby="campo-helper otro"');
    expect(full).toMatch(/<p id="campo-helper"[^>]*text-error[^>]*>Revisa el dato<\/p>/);
    expect(full).toMatch(/aria-hidden="true"[^>]*>\*<\/span>/);
  });

  it.each(FIELDS)("%s: sin error, helper no se ve ni describe al campo", (_name, component, props) => {
    const out = render(component, { ...props, helper: "Revisa el dato" });
    expect(out).not.toContain("Revisa el dato");
    expect(control(out)).not.toContain("aria-describedby");
  });

  it.each(FIELDS)("%s: info pone un botón con nombre junto a la etiqueta, y sin info no hay", (_name, component, props) => {
    expect(render(component, props)).not.toContain("Más información");
    expect(render(component, { ...props, info: "Para qué se pide", showInfo: false })).not.toContain("Más información");
    const out = render(component, { ...props, info: "Para qué se pide" });
    const [, id] = out.match(/<button type="button" aria-label="Más información sobre Dato"[^>]*aria-describedby="([^"]+)"/)!;
    expect(out).toContain(`<span id="${id}" hidden="">Para qué se pide</span>`);
  });

  it.each(FIELDS)("%s deshabilitado no se puede usar", (_name, component, props) => {
    const out = render(component, { ...props, disabled: true });
    for (const tag of out.match(/<(?:input|textarea|select|button)[^>]*>/g)!) expect(tag).toContain('disabled=""');
    expect(out).toContain("bg-disabled");
  });

  it.each(FIELDS)("%s de solo lectura se ve deshabilitado, no recibe el foco y no está disabled", (_name, component, props) => {
    const out = render(component, { ...props, readOnly: true });
    expect(control(out)).toContain('readOnly=""');
    expect(control(out)).toContain('tabindex="-1"');
    expect(control(out)).not.toContain('disabled=""');
    expect(out).toContain("bg-disabled");
    expect(out).not.toContain("border-default-hover");
    expect(out).not.toContain("aria-disabled");
    for (const tag of out.match(/<(?:select|button)[^>]*>/g) ?? []) expect(tag).toContain('disabled=""');
  });

  it.each(FIELDS)("%s marca el borde al pasar el mouse, salvo con error o deshabilitado", (_name, component, props) => {
    expect(render(component, props)).toContain("border-default-hover");
    expect(render(component, { ...props, validation: "error" })).not.toContain("border-default-hover");
    expect(render(component, { ...props, disabled: true })).not.toContain("border-default-hover");
  });

  it.each(FIELDS)("%s anima el cambio de color, salvo con movimiento reducido", (_name, component, props) => {
    const out = render(component, props);
    expect(out).toContain("transition-colors");
    expect(out).toMatch(/motion-reduce:(after:)?transition-none/);
  });

  it.each(FIELDS)("%s: el anillo de foco tapa el borde", (_name, component, props) => {
    expect(render(component, props)).toContain(" -outline-offset-1 ");
  });

  it("TextArea se pasa del límite sin cortar el texto, y lo dice", () => {
    const at = (length: number, props: object = {}) => render(TextArea, { maxLength: 1500, helper: "Breve", defaultValue: "a".repeat(length), ...props });
    expect(control(at(1500))).not.toContain("aria-invalid");
    expect(at(1500)).not.toContain(">Breve</p>");
    expect(control(at(1501))).toContain('aria-invalid="true"');
    expect(control(at(1501))).not.toContain("maxlength");
    expect(at(1501)).toContain(">Escribe máximo 1.500 caracteres</p>");
    expect(at(1501, { maxLengthMessage: "Acorta la nota", showCounter: false })).toContain(">Acorta la nota</p>");
  });

  it("InputOtp agrupa seis casillas y se queda solo con los dígitos", () => {
    for (const [layout, separators] of [["6", 0], ["3-3", 1], ["2-2-2", 2]] as const) {
      const out = render(InputOtp, { layout, value: "12-34567", onChange: () => {} });
      expect(out.match(/data-digit/g)).toHaveLength(6);
      expect(out.match(/>–</g) ?? []).toHaveLength(separators);
      expect(control(out)).toContain('value="123456"');
    }
  });
});

// El comportamiento (teclado, formularios, foco) se prueba en las stories; aquí, el HTML que sale del servidor.
describe("grupo 1: HTML inicial", () => {
  const render = (element: React.ReactNode) => renderToStaticMarkup(element);

  it("Avatar es decorativo, salvo con showTooltip", () => {
    const person = { personId: 7, firstName: "Ana", lastName: "Ruiz" };
    expect(render(createElement(Avatar, person))).toContain('aria-hidden="true"');
    expect(render(createElement(Avatar, { ...person, showTooltip: true }))).toMatch(/role="img"[^>]*aria-label="Ana Ruiz"|aria-label="Ana Ruiz"[^>]*role="img"/);
  });

  it("AvatarGroup dibuja cuatro círculos como máximo y nombra a todas las personas", () => {
    const avatars = ["Ana", "Marco", "Julia", "Luis", "Eva", "Sol"].map((firstName, personId) => ({ personId, firstName }));
    const out = render(createElement(AvatarGroup, { "aria-label": "Responsables", avatars }));
    expect(out).toContain("+3");
    expect(out).toContain('aria-label="Responsables: Ana, Marco, Julia, Luis, Eva y Sol"');
  });

  it("AvatarGroup usa Avatar y no pasa al HTML los demás datos de la persona", () => {
    const person = { personId: 7, firstName: "Ana", lastName: "Ruiz" };
    const out = render(createElement(AvatarGroup, { "aria-label": "Responsables", avatars: [{ ...person, title: "Pediatra" } as typeof person] }));
    expect(out).toContain(render(createElement(Avatar, { ...person, size: "sm" })));
    expect(out).not.toContain("Pediatra");
  });

  it("CheckboxGroup y RadioButtonGroup son un fieldset con su etiqueta; lo elegido sale marcado", () => {
    const boxes = render(createElement(CheckboxGroup, { label: "Antecedentes", defaultValue: ["asma"] } as never, createElement(Checkbox, { value: "asma", label: "Asma" }), createElement(Checkbox, { value: "vih", label: "VIH" })));
    const radios = render(createElement(RadioButtonGroup, { label: "Modalidad", defaultValue: "a" } as never, createElement(RadioButtonItem, { value: "a", label: "Presencial" }), createElement(RadioButtonItem, { value: "b", label: "Virtual" })));
    for (const out of [boxes, radios]) {
      expect(out).toMatch(/^<fieldset/);
      expect(out).toContain("<legend");
      expect(out.match(/checked=""/g)).toHaveLength(1);
    }
    expect(radios).toContain('role="radiogroup"');
  });

  it("Switch es un checkbox con role switch", () => {
    expect(render(createElement(Switch, { label: "Recordatorios" }))).toMatch(/<input[^>]*role="switch"/);
  });

  it("SegmentedButton no participa en el formulario que lo contiene", () => {
    const out = render(createElement(SegmentedButton, { "aria-label": "Vista", defaultValue: "dia" } as never, createElement(SegmentedButtonItem, { value: "dia" } as never, "Día"), createElement(SegmentedButtonItem, { value: "mes" } as never, "Mes")));
    expect(out).toContain('role="radiogroup"');
    expect(out.match(/form=""/g)).toHaveLength(2);
    expect(new Set([...out.matchAll(/ name="([^"]+)"/g)].map((m) => m[1])).size).toBe(1);
  });

  it("Tabs une cada pestaña con su panel y solo pinta el elegido", () => {
    const out = render(createElement(Tabs, { "aria-label": "Datos", defaultValue: "a b", items: [createElement(TabsItem, { key: 1, value: "a b" } as never, "Uno"), createElement(TabsItem, { key: 2, value: "c" } as never, "Dos")] } as never, createElement(TabsPanel, { value: "a b" } as never, "Panel uno"), createElement(TabsPanel, { value: "c" } as never, "Panel dos")));
    expect(out).toContain("Panel uno");
    expect(out).not.toContain("Panel dos");
    const controls = [...out.matchAll(/aria-controls="([^"]+)"/g)].map((m) => m[1]!);
    expect(controls).toHaveLength(2);
    for (const id of controls) {
      expect(id).not.toContain(" ");
      expect(out).toContain(`id="${id}"`);
    }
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
    for (const size of MONO_SIZES) expect(classesOf(html(TextMono, { size }))).toContain(wrap(size));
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
      ...["sm", "md", "lg"].flatMap((size) => classesOf(html(Icon, { size })).filter((c) => !c.includes(":"))),
      ...classesOf(html(Link, { href: "/a" })).filter((c) => !c.includes(":")),
      ...[1, 2].flatMap((maxLines) => classesOf(html(TextMono, { maxLines }))),
    ]);
    const base = fileURLToPath(new URL("../styles/", import.meta.url));
    const compiler = await compile(`@import "tailwindcss";\n@import "./theme.css";`, { base, onDependency: () => {} });
    const css = compiler.build([...used]).replaceAll("\\", "");
    for (const c of used) expect(css, `falta .${c}`).toContain(`.${c} {`);
  });
});
