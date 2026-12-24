import type { ComponentProps } from "react";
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
const MODES: Record<string, "light" | "dark"> = { Light: "light", Dark: "dark" };
const syncTheme = (payload?: { globals?: { theme?: string } }) => {
  const mode = MODES[payload?.globals?.theme ?? ""];
  if (mode) document.documentElement.dataset.theme = mode;
};
const channel = addons.getChannel();
channel.on("setGlobals", syncTheme);
channel.on("globalsUpdated", syncTheme);

const preview: Preview = {
  decorators: [
    // Selector light/dark en la barra: escribe data-theme en <html>.
    withThemeByDataAttribute({
      themes: { Light: "light", Dark: "dark" },
      defaultTheme: "Light",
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
    // Los bloques de código del MDX se ven siempre en dark: data-theme hace que
    // sus tokens tomen el valor de dark, sin tokens nuevos.
    docs: {
      components: { pre: (props: ComponentProps<"pre">) => <pre {...props} data-theme="dark" /> },
      // Índice de cada página, con sus secciones (h2) y subsecciones (h3). Su aspecto está en docs.css.
      toc: {
        title: "En esta página",
        headingSelector: "h2, h3",
        ignoreSelector: ".sb-unstyled *, .docs-story *",
        // Con movimiento reducido, salta a la sección sin desplazarse.
        unsafeTocbotOptions: matchMedia("(prefers-reduced-motion: reduce)").matches ? { scrollSmoothDuration: 1 } : {},
      },
    },
    a11y: { test: "error" },
  },
};

export default preview;
