import { BookOpen, Component, LayoutTemplate, SwatchBook } from "lucide-react";
import type { ReactNode } from "react";
import type { Foreground } from "../components/internal/foreground";

/**
 * El color y el icono de cada carpeta principal. De aquí salen las tarjetas de Welcome y el texto que va
 * sobre el título de cada página. El color solo acompaña: el nombre de la carpeta siempre está escrito.
 * `tile`: el fondo suave del cuadro del icono y el color del icono sobre él.
 */
export const SECTIONS: Record<string, { foreground: Foreground; tile: string; icon: ReactNode }> = {
  Foundations: { foreground: "blue", tile: "bg-blue-subtle text-blue", icon: <SwatchBook /> },
  Components: { foreground: "purple", tile: "bg-purple-subtle text-purple", icon: <Component /> },
  Patterns: { foreground: "orange", tile: "bg-orange-subtle text-orange", icon: <LayoutTemplate /> },
  Guides: { foreground: "green", tile: "bg-green-subtle text-green", icon: <BookOpen /> },
};
