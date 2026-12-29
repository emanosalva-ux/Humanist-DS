/**
 * Aplica al sidebar el tema de Humanist (ver manager-theme.ts) y lo cambia a
 * light o dark junto con el selector de modo de la barra.
 */
import { addons } from "storybook/manager-api";
import { create, themes as storybookThemes, type ThemeVarsPartial } from "storybook/theming";
import { PAGES } from "../src/docs/pages";
import { storyId } from "../src/docs/storybook-id";

type Mode = "light" | "dark";
const themes = (window as unknown as { __HUMANIST_MANAGER_THEMES__: Record<Mode, ThemeVarsPartial> })
  .__HUMANIST_MANAGER_THEMES__;
/** El azul de Storybook, con el que dibuja el foco: el mismo en light, en dark y en las páginas de documentación. */
const FOCUS = storybookThemes.light.colorSecondary;
document.documentElement.style.setProperty("--humanist-storybook-focus", FOCUS);
const themeOf = (mode: Mode) => create({ ...themes[mode], colorSecondary: FOCUS });
const MODES: Record<string, Mode> = { Light: "light", Dark: "dark" };

// Todas las carpetas empiezan cerradas; se abre sola la de la página que se visita.
const groups = [...new Set(PAGES.filter((p) => p.title.includes("/")).map((p) => storyId(p.title.split("/")[0]!)))];

// Hasta que se elige un modo en la barra, el del sistema (igual que preview.tsx).
const SYSTEM: Mode = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
document.documentElement.dataset.humanistMode = SYSTEM;

addons.setConfig({ theme: themeOf(SYSTEM), sidebar: { collapsedRoots: groups } });

addons.register("humanist/manager-theme", (api) => {
  let current: Mode = SYSTEM;
  const apply = (payload?: { globals?: { theme?: string } }) => {
    const mode = MODES[payload?.globals?.theme ?? ""];
    if (!mode || mode === current) return;
    current = mode;
    api.setOptions({ theme: themeOf(mode) });
    // Los estados del sidebar (CSS de main.ts) toman sus colores de este atributo.
    document.documentElement.dataset.humanistMode = mode;
  };
  api.on("setGlobals", apply);
  api.on("globalsUpdated", apply);

  // El logo lleva a Welcome sin recargar: al recargar se perdería el modo elegido. Con Ctrl, Cmd o Mayús se abre aparte, como cualquier enlace.
  document.addEventListener("click", (e) => {
    const href = (e.target as Element).closest("a")?.getAttribute("href");
    if (!href || href !== themes.light.brandUrl || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    api.navigateUrl(href, {});
  });
});
