/** Restricciones de tipos de `Icon`. No se ejecuta: lo comprueba `npm run typecheck`. */
import { Info } from "lucide-react";
import { Icon } from "./Icon";

export const allowed = [
  <Icon icon={<Info />} />,
  <Icon icon={<Info />} size="sm" foreground="caption" className="mr-2" />,
  <Icon icon={<Info />} aria-label="Información" id="a" />,
];

export const rejected = [
  // @ts-expect-error el icono es obligatorio
  <Icon />,
  // @ts-expect-error xl no existe
  <Icon icon={<Info />} size="xl" />,
  // @ts-expect-error los de interacción son solo para controles
  <Icon icon={<Info />} foreground="link" />,
  // @ts-expect-error el icono va en su prop
  <Icon icon={<Info />}>a</Icon>,
];
