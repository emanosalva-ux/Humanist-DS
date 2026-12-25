/** Restricciones de tipos de `Link`. No se ejecuta: lo comprueba `npm run typecheck`. */
import { Link } from "./Link";

declare const RouterLink: (props: { to: string; className?: string; children?: React.ReactNode }) => React.ReactNode;
declare const ref: React.RefObject<HTMLAnchorElement | null>;

export const allowed = [
  <Link href="/a">a</Link>,
  <Link href="/a" external foreground="inherit" ref={ref} id="a">a</Link>,
  <Link as={RouterLink} to="/a">a</Link>,
];

export const rejected = [
  // @ts-expect-error un enlace necesita href
  <Link>a</Link>,
  // @ts-expect-error el router de ejemplo necesita `to`
  <Link as={RouterLink}>a</Link>,
  // @ts-expect-error el tamaño lo da el texto que lo rodea
  <Link href="/a" size="sm">a</Link>,
  // @ts-expect-error el peso lo da el texto que lo rodea
  <Link href="/a" weight="bold">a</Link>,
  // @ts-expect-error solo link e inherit
  <Link href="/a" foreground="brand">a</Link>,
  // @ts-expect-error lo que ejecuta una acción es un Button
  <Link as="button">a</Link>,
];
