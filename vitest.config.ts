import { defineConfig } from "vitest/config";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  test: {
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
        // Necesita Chromium (`npx playwright install chromium`).
        plugins: [react(), tailwindcss(), storybookTest({ configDir: ".storybook" })],
        test: {
          name: "storybook",
          browser: {
            enabled: true,
            headless: true,
            // CHROMIUM_PATH: usa un Chromium ya instalado (útil en entornos sin `playwright install`).
            provider: playwright(process.env.CHROMIUM_PATH ? { launchOptions: { executablePath: process.env.CHROMIUM_PATH } } : {}),
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
});
