/**
 * Aplica al sidebar el tema de Humanist (ver manager-theme.ts) y lo cambia a
 * light o dark junto con el selector de modo de la barra.
 */
import { addons } from "storybook/manager-api";
import { create, type ThemeVarsPartial } from "storybook/theming";
import { PAGES } from "../src/docs/pages";
import { storyId } from "../src/docs/storybook-id";

type Mode = "light" | "dark";
const themes = (window as unknown as { __HUMANIST_MANAGER_THEMES__: Record<Mode, ThemeVarsPartial> })
  .__HUMANIST_MANAGER_THEMES__;
const MODES: Record<string, Mode> = { Light: "light", Dark: "dark" };

// Todas las carpetas empiezan cerradas; se abre sola la de la página que se visita.
const groups = [...new Set(PAGES.filter((p) => p.title.includes("/")).map((p) => storyId(p.title.split("/")[0]!)))];

addons.setConfig({ theme: create(themes.light), sidebar: { collapsedRoots: groups } });

addons.register("humanist/manager-theme", (api) => {
  let current: Mode = "light";
  const apply = (payload?: { globals?: { theme?: string } }) => {
    const mode = MODES[payload?.globals?.theme ?? ""];
    if (!mode || mode === current) return;
    current = mode;
    api.setOptions({ theme: create(themes[mode]) });
    // Los estados del sidebar (CSS de main.ts) toman sus colores de este atributo.
    document.documentElement.dataset.humanistMode = mode;
  };
  api.on("setGlobals", apply);
  api.on("globalsUpdated", apply);
});
