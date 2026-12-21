import type { StorybookConfig } from "@storybook/react-vite";
import remarkGfm from "remark-gfm";
import { sidebarOrder } from "../src/docs/pages";
import { managerThemes, sidebarCss } from "./manager-theme";

const config: StorybookConfig = {
  framework: "@storybook/react-vite",
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(ts|tsx)"],
  // public: el logo del sidebar. Manrope: la fuente del sidebar, servida desde el paquete.
  staticDirs: ["./public", { from: "../node_modules/@fontsource-variable/manrope/files", to: "/fonts/manrope" }],
  // Tema del sidebar con los tokens de theme.css (ver manager-theme.ts y manager.ts).
  managerHead: (head) => `${head}
    <style>
      @font-face {
        font-family: "Manrope Variable";
        font-style: normal;
        font-display: swap;
        font-weight: 200 800;
        src: url("./fonts/manrope/manrope-latin-wght-normal.woff2") format("woff2-variations");
      }
      ${sidebarCss}
    </style>
    <script>window.__HUMANIST_MANAGER_THEMES__ = ${JSON.stringify(managerThemes)};</script>`,
  // El orden de la barra lateral (en Storybook 11 va aquí, no en preview.tsx).
  storySorts: [
    {
      // Las páginas, en src/docs/pages.ts; Utilities check es una story, no una página.
      order: sidebarOrder({ Reference: ["Utilities check"] }),
    },
  ],
  addons: [
    {
      // GFM: tablas y listas de tareas en el MDX de las guías.
      name: "@storybook/addon-docs",
      options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } },
    },
    "@storybook/addon-themes",
    // Accesibilidad de las stories (axe) y su ejecución con Vitest:
    "@storybook/addon-a11y",
    "@storybook/addon-vitest",
  ],
};

export default config;
