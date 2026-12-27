import type { ComponentProps } from "react";
import { definePreview } from "@storybook/react-vite";
import addonA11y from "@storybook/addon-a11y";
import addonDocs from "@storybook/addon-docs";
import addonThemes, { withThemeByDataAttribute } from "@storybook/addon-themes";
import { addons } from "storybook/preview-api";
import { exampleCode } from "../src/docs/example-code";
import { model } from "../src/docs/model";
import "../src/styles/index.css";
import "./docs.css";

/**
 * El decorador de addon-themes solo corre en stories. Las páginas MDX (toda la
 * documentación de Foundations) no pasan por decoradores, así que se escucha
 * el global `theme` en el canal y se escribe data-theme en <html> también ahí.
 */
const SYSTEM = matchMedia("(prefers-color-scheme: dark)").matches ? "Dark" : "Light";
const MODES: Record<string, "light" | "dark"> = { Light: "light", Dark: "dark" };
const syncTheme = (payload?: { globals?: { theme?: string } }) => {
  const mode = MODES[payload?.globals?.theme ?? ""];
  if (mode) document.documentElement.dataset.theme = mode;
};
// Hasta que se elige un modo en la barra, el del sistema.
document.documentElement.dataset.theme = MODES[SYSTEM];

/**
 * Las apps cambian de modo solo la página entera. La documentación necesita además enseñar una parte
 * en un modo fijo (los bloques de código y las muestras de sombras): `data-docs-mode`, que solo existe aquí.
 */
const docsModes = document.createElement("style");
docsModes.textContent = (["light", "dark"] as const)
  .map((mode) => `[data-docs-mode="${mode}"] { color-scheme: ${mode}; ${model.tokens.map((t) => `${t.cssVar}: ${t[mode]};`).join(" ")} }`)
  .join("\n");
document.head.append(docsModes);

const channel = addons.getChannel();
channel.on("setGlobals", syncTheme);
channel.on("globalsUpdated", syncTheme);

/** Va aparte porque los tipos de addon-docs no incluyen `components`, aunque sí lo usa. */
const docs = {
  // Los bloques de código del MDX se ven siempre en dark: data-docs-mode hace que
  // sus tokens tomen el valor de dark, sin tokens nuevos.
  components: { pre: (props: ComponentProps<"pre">) => <pre {...props} data-docs-mode="dark" /> },
  source: { transform: exampleCode },
  // Índice de cada página, con sus secciones (h2) y subsecciones (h3). Su aspecto está en docs.css.
  toc: {
    title: "En esta página",
    headingSelector: "h2, h3",
    ignoreSelector: ".sb-unstyled *, .docs-story *",
    // Con movimiento reducido, salta a la sección sin desplazarse.
    unsafeTocbotOptions: matchMedia("(prefers-reduced-motion: reduce)").matches ? { scrollSmoothDuration: 1 } : {},
  },
};

/** De aquí sale el `meta` de cada archivo de stories: `preview.meta({ … })`. */
export default definePreview({
  addons: [addonDocs(), addonA11y(), addonThemes()],
  decorators: [
    // Selector light/dark en la barra: escribe data-theme en <html>.
    withThemeByDataAttribute({
      themes: { Light: "light", Dark: "dark" },
      defaultTheme: SYSTEM,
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
    controls: { expanded: true },
    docs,
    a11y: { test: "error" },
  },
});
