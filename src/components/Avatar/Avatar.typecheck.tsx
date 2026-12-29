/** Restricciones de tipos de `Avatar`. No se ejecuta: lo comprueba `npm run typecheck`. */
import { Avatar } from "./Avatar";

declare const ref: React.RefObject<HTMLSpanElement | null>;

export const allowed = [
  <Avatar personId="1042" firstName="Claudia" />,
  <Avatar personId={1042} firstName="Claudia" lastName="Rodríguez" size="xs" showTooltip ref={ref} className="mt-1" id="a" />,
];

export const rejected = [
  // @ts-expect-error sin identificador no hay color
  <Avatar firstName="Claudia" />,
  // @ts-expect-error el nombre es obligatorio
  <Avatar personId="1042" />,
  // @ts-expect-error el color no se elige: sale de personId
  <Avatar personId="1042" firstName="Claudia" color="green" />,
  // @ts-expect-error las iniciales salen del nombre
  <Avatar personId="1042" firstName="Claudia">CR</Avatar>,
  // @ts-expect-error solo hay cuatro tamaños
  <Avatar personId="1042" firstName="Claudia" size="xl" />,
];
