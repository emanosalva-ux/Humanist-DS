import { existsSync } from "node:fs";
import { chromium } from "playwright";
import { defineConfig } from "vitest/config";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/** El navegador de los tests: el de CHROMIUM_PATH, el de Playwright o, si no está instalado, el Chrome del equipo. */
function launchOptions() {
  if (process.env.CHROMIUM_PATH) return { executablePath: process.env.CHROMIUM_PATH };
  return existsSync(chromium.executablePath()) || process.env.CI ? {} : { channel: "chrome" };
}

export default defineConfig({
  test: {
    // Solo el código que se publica: ni stories, ni tests, ni documentación.
    coverage: { include: ["src/components/**/*.{ts,tsx}"], exclude: ["**/*.stories.tsx", "**/*.test.ts", "**/*.typecheck.tsx"] },
    projects: [
      {
        // Tokens y contraste: Node puro, sin navegador. Es lo que corre `npm test`.
        test: {
          name: "unit",
          environment: "node",
          include: ["src/**/*.test.ts", "tools/**/*.test.ts"],
        },
      },
      {
        // Stories (a11y/axe): se activa con `npm run test:stories`.
        // Necesita Chrome o Chromium (`npx playwright install chromium`).
        plugins: [react(), tailwindcss(), storybookTest({ configDir: ".storybook" })],
        // Las que importa .storybook/preview.tsx. Sin esto, la primera vez (y siempre en GitHub) Vite las descubre a mitad y los tests se cortan.
        optimizeDeps: { include: ["@storybook/react-vite", "@storybook/addon-a11y", "@storybook/addon-docs", "@storybook/addon-themes"] },
        test: {
          name: "storybook",
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({ launchOptions: launchOptions() }),
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
});
