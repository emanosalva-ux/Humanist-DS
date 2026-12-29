/**
 * Tema del manager de Storybook (sidebar, barra y paneles) sacado de theme.css.
 *
 * El manager no carga theme.css ni entiende var(): necesita colores y medidas
 * concretos. Este archivo corre en Node (main.ts), resuelve los tokens en cada
 * modo y los inyecta en la cabecera del manager; manager.ts los aplica.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseTheme, lengthToPx, scaleStep, type Mode } from "../src/tokens/parse-theme";
import { resolveColor } from "../src/tokens/color";
import { docsHref } from "../src/docs/storybook-id";

const source = readFileSync(fileURLToPath(new URL("../src/styles/theme.css", import.meta.url)), "utf8");
const model = parseTheme(source);

/** Valor del tema de Tailwind (`--radius-sm`) en px. */
function px(name: string): number {
  const raw = model.raw.theme[name];
  const step = raw ? scaleStep(raw) : undefined;
  const value = lengthToPx(step ? (model.scale[step] ?? "") : (raw ?? ""));
  if (value === undefined) throw new Error(`Medida no válida en theme.css: ${name}`);
  return value;
}

/** Familia tipográfica (`--font-sans`) tal como está en theme.css. */
function font(name: string): string {
  const value = model.raw.theme[name];
  if (!value) throw new Error(`Fuente inexistente en theme.css: ${name}`);
  return value;
}

function themeFor(mode: Mode) {
  const c = (token: string) => resolveColor(`var(--${token})`, mode, model).hex;
  return {
    base: mode,
    colorPrimary: c("foreground-brand"),
    // Sin colorSecondary: es el color del foco, y se deja el de Storybook (manager.ts).

    appBg: c("background-primary"),
    appContentBg: c("background-primary"),
    appHoverBg: c("background-primary-hover"),
    appPreviewBg: c("background-primary"),
    appBorderColor: c("border-default"),
    appBorderRadius: px("--radius-sm"),

    fontBase: font("--font-sans"),
    fontCode: font("--font-mono"),

    textColor: c("foreground-default"),
    textInverseColor: c("foreground-on-brand"),
    textMutedColor: c("foreground-caption"),

    barTextColor: c("foreground-secondary"),
    barHoverColor: c("foreground-brand"),
    barSelectedColor: c("foreground-brand"),
    barBg: c("background-primary"),

    buttonBg: c("background-raised"),
    buttonBorder: c("border-default"),
    booleanBg: c("background-surface"),
    booleanSelectedBg: c("background-raised"),
    inputBg: c("background-raised"),
    inputBorder: c("border-default"),
    inputTextColor: c("foreground-default"),
    inputBorderRadius: px("--radius-sm"),

    // Logo en la cabecera del sidebar. brandTitle admite HTML. La imagen solo da la forma (mask):
    // el color es el de los títulos en cada modo.
    brandTitle:
      `<span role="img" aria-label="Humanist" style="display:block;height:${px("--spacing-6")}px;aspect-ratio:550/96;` +
      `background:${c("foreground-default")};mask:url(./logo.webp) left center/contain no-repeat"></span>`,
    brandUrl: docsHref("Welcome"),
    brandTarget: "_self",
  };
}

export const managerThemes = { light: themeFor("light"), dark: themeFor("dark") };

/**
 * Estados de los ítems del sidebar, que el tema de Storybook no cubre: en
 * reposo el ítem es un control primary (sin fondo); el hover lleva fondo y el
 * seleccionado solo cambia el texto. El botón «…» de cada ítem es un control
 * secondary de 24 px. Se aplican con CSS en la cabecera del manager (ver main.ts).
 */
function sidebarFor(mode: Mode) {
  const c = (token: string) => resolveColor(`var(--${token})`, mode, model).hex;
  return {
    text: c("foreground-caption"),
    hoverBg: c("background-primary-hover"),
    selectedText: c("foreground-default"),
    menuHoverBg: c("background-primary-hover"),
    menuHoverText: c("foreground-default"),
  };
}

const vars = (mode: Mode) =>
  Object.entries(sidebarFor(mode))
    .map(([k, v]) => `--humanist-sidebar-${k}: ${v};`)
    .join(" ");

/** CSS del sidebar: colores por modo, radio de control, peso del seleccionado (bold) e iconos solo dentro de los componentes. */
// Los grupos (Foundations, Guides…) se ven igual que sus hijos: mismo texto, hover y botón «…».
// [data-sticky-item-id] es la copia del grupo que Storybook deja fija arriba al hacer scroll.
const row = (sel = "") =>
  [".sidebar-item", ".sidebar-subheading", "[data-sticky-item-id]"].map((r) => r + sel).join(", ");
// Fondo de hover de cada fila. Se pinta en el contenido de la fila y no en la fila: la primera fila de
// cada sección lleva 14 px de hueco arriba, y el fondo no debe cubrirlo.
const fill = (state = "") =>
  [".sidebar-item", ".sidebar-subheading"]
    .map((r) => `${r}${state} > div > div::before`)
    .concat(`[data-sticky-item-id]${state}::before`)
    .join(", ");
const menu = (sel = "") => row(` button[data-testid="context-menu"]${sel}`);

export const sidebarCss = `
  :root { ${vars("light")} }
  :root[data-humanist-mode="dark"] { ${vars("dark")} }
  ${row()} { color: var(--humanist-sidebar-text) !important; font-weight: ${model.raw.theme["--font-weight-normal"] ?? "400"} !important; }
  .sidebar-item::before, .sidebar-subheading::before { display: none !important; }
  .sidebar-item > div > div, .sidebar-subheading > div > div, [data-sticky-item-id] { isolation: isolate; }
  /* Cada fila mide 32 px (parche de Storybook en patches/). El fondo deja spacing-1 entre filas. */
  ${fill()} {
    content: "" !important;
    position: absolute !important;
    inset: ${px("--spacing-1") / 2}px 0 !important;
    /* Las páginas de un grupo llevan 20 px de sangría por nivel; el fondo la cubre para medir lo mismo que su grupo. */
    left: calc((1 - var(--tree-item-level, 1)) * 20px) !important;
    z-index: -1;
    pointer-events: none;
    border-radius: ${px("--radius-2xs")}px !important;
    background: transparent !important;
  }
  ${fill(":hover")} { background: var(--humanist-sidebar-hoverBg) !important; }
  /* El mismo anillo que dibuja Storybook en la fila, en nuestro fondo: el suyo se oculta arriba. */
  ${fill("[data-focus-visible]")} { box-shadow: inset 0 0 0 2px var(--humanist-storybook-focus) !important; }
  ${row("[data-selected=\"true\"]")} {
    color: var(--humanist-sidebar-selectedText) !important;
    font-weight: ${model.raw.theme["--font-weight-bold"] ?? "700"} !important;
  }
  /* Más aire entre el buscador y la primera página: 16 px de Storybook + spacing-4 = 32 px (spacing-8). */
  #storybook-explorer-tree { margin-top: ${px("--spacing-4")}px !important; }
  /* Padding de cada fila: spacing-4 a los lados; arriba y abajo el contenido queda centrado en la fila. */
  ${row(" > div > div")} { padding: 0 ${px("--spacing-4")}px !important; }
  /* El grupo fijo lleva el mismo padding que su fila, para que no salte al quedarse arriba. */
  [data-sticky-item-id] { padding-inline: ${px("--spacing-4")}px !important; }
  ${row(" span")} { line-height: ${px("--text-base--line-height")}px !important; }
  /* Sin línea de jerarquía: la sangría ya muestra qué páginas van dentro de cada grupo. */
  [data-indent-line] { display: none !important; }
  /* Los grupos y las páginas de la raíz llevan el texto un paso más grande que las páginas de un grupo (text-base). */
  .sidebar-subheading, .sidebar-subheading span, [data-sticky-item-id], [data-sticky-item-id] span, .sidebar-item[aria-level="1"], .sidebar-item[aria-level="1"] span { font-size: ${px("--text-base")}px !important; }
  /* Las flechas siguen el color del texto. El icono de tipo (svg[type]) conserva el suyo, salvo en el ítem
     seleccionado: Storybook lo pinta de blanco y no se vería. */
  ${row(" svg:not([type])")}, ${row("[data-selected=\"true\"] svg")} { color: inherit !important; }
  /* Botón «…» (menú de acciones): sin fondo en reposo, ni siquiera en el ítem seleccionado. */
  ${menu()} {
    width: ${px("--spacing-6")}px !important;
    height: ${px("--spacing-6")}px !important;
    padding: 0 !important;
    border-radius: ${px("--radius-2xs")}px !important;
    background: transparent !important;
    box-shadow: none !important;
    color: inherit !important;
  }
  ${menu(":hover")}, ${menu("[aria-expanded=\"true\"]")} {
    background: var(--humanist-sidebar-menuHoverBg) !important;
    color: var(--humanist-sidebar-menuHoverText) !important;
  }
  /* El icono de tipo (docs o story) solo se ve dentro de un componente, que es el tercer nivel; las páginas de una carpeta de Foundations no lo llevan. La flecha de carpetas y componentes se ve siempre: Storybook
     solo muestra la de los componentes al pasar el mouse, en lugar del icono. */
  ${row(" .hover-only")} { display: contents !important; }
  ${row(" .static-only")} { display: none !important; }
  .sidebar-item:is([aria-level="1"], [aria-level="2"], [data-item-id^="foundations-"]) svg[type] { display: none !important; }
`;
