// Solo para tests (Node): lee theme.css del disco.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseTheme } from "./parse-theme";

export const THEME_PATH = fileURLToPath(new URL("../styles/theme.css", import.meta.url));
export const themeSource = readFileSync(THEME_PATH, "utf8");
export const model = parseTheme(themeSource);
