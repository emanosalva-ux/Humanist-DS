import { createRoot } from "react-dom/client";
import "../styles.css";
import { App } from "./App";

// Sigue el modo claro u oscuro del sistema operativo.
const dark = matchMedia("(prefers-color-scheme: dark)");
const applyTheme = () => {
  document.documentElement.dataset.theme = dark.matches ? "dark" : "light";
};
dark.addEventListener("change", applyTheme);
applyTheme();

createRoot(document.getElementById("root")!).render(<App />);
