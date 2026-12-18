import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  framework: "@storybook/react-vite",
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(ts|tsx)"],
  addons: [
    "@storybook/addon-docs",
    "@storybook/addon-themes",
    // Instalados para cuando haya componentes (ver PENDIENTES.md):
    "@storybook/addon-a11y",
    "@storybook/addon-vitest",
  ],
};

export default config;
