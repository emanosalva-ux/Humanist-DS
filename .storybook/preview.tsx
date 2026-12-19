import type { Preview } from "@storybook/react-vite";
import { withThemeByDataAttribute } from "@storybook/addon-themes";
import { addons } from "storybook/preview-api";
import "../src/styles/index.css";
import "./docs.css";

/**
 * El decorador de addon-themes solo corre en stories. Las páginas MDX (toda la
 * documentación de Foundations) no pasan por decoradores, así que se escucha
 * el global `theme` en el canal y se escribe data-theme en <html> también ahí.
 */
const MODES: Record<string, "light" | "dark"> = { Claro: "light", Oscuro: "dark" };
const syncTheme = (payload?: { globals?: { theme?: string } }) => {
  const mode = MODES[payload?.globals?.theme ?? ""];
  if (mode) document.documentElement.dataset.theme = mode;
};
const channel = addons.getChannel();
channel.on("setGlobals", syncTheme);
channel.on("globalsUpdated", syncTheme);

const preview: Preview = {
  decorators: [
    // Selector claro/oscuro en la barra: escribe data-theme en <html>.
    withThemeByDataAttribute({
      themes: { Claro: "light", Oscuro: "dark" },
      defaultTheme: "Claro",
      attributeName: "data-theme",
    }),
  ],
  parameters: {
    layout: "fullscreen",
    viewport: {
      options: {
        mobile: { name: "Mobile · 393", styles: { width: "393px", height: "852px" } },
        desktop: { name: "Desktop · 1280", styles: { width: "1280px", height: "800px" } },
      },
    },
    options: {
      storySort: {
        order: [
          "Foundations",
          ["Introducción", "Paleta", "Escala", "Colores", "Opacidad", "Tipografía", "Radios", "Sombras", "Espaciado", "Layout", "Motion", "Accesibilidad", "Iconografía", "Equivalencias"],
          "Guías",
          ["Nomenclatura", "Contenido y tono", "Hotkeys"],
        ],
      },
    },
    controls: { expanded: true },
    a11y: { test: "todo" },
  },
};

export default preview;
