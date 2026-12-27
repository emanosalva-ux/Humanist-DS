/** Restricciones de tipos de `ContextualMenuItem`. No se ejecuta: lo comprueba `npm run typecheck`. */
import { ContextualMenuItem } from "./ContextualMenuItem";

declare const RouterLink: (props: { to: string; className?: string; children?: React.ReactNode }) => React.ReactNode;

export const allowed = [
  <ContextualMenuItem onSelect={() => {}} hotkey="Shift+E">a</ContextualMenuItem>,
  <ContextualMenuItem as="a" href="/a">a</ContextualMenuItem>,
  <ContextualMenuItem as={RouterLink} to="/a">a</ContextualMenuItem>,
];

export const rejected = [
  // @ts-expect-error un enlace necesita href
  <ContextualMenuItem as="a">a</ContextualMenuItem>,
  // @ts-expect-error el router de ejemplo necesita `to`
  <ContextualMenuItem as={RouterLink}>a</ContextualMenuItem>,
  // @ts-expect-error solo option y destructive
  <ContextualMenuItem type="primary">a</ContextualMenuItem>,
];
