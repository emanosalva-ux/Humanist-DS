/**
 * Restricciones de tipos de `Text` y `Heading`. No se ejecuta: lo comprueba
 * `npm run typecheck`, que falla si un `@ts-expect-error` deja de dar error.
 */
import type { TextSize } from "../../tokens/type-variants";
import { Heading } from "../Heading/Heading";
import { Text } from "./Text";

declare const size: TextSize;
declare const isCode: boolean;
declare const labelRef: React.RefObject<HTMLLabelElement | null>;

export const allowed = [
  <Text>a</Text>,
  <Text weight="bold">a</Text>,
  <Text size="sm" weight="medium">a</Text>,
  <Text size="xs" weight="medium">a</Text>,
  <Text size={size}>a</Text>,
  <Text mono>a</Text>,
  <Text mono={isCode}>a</Text>,
  <Text size="xs" weight="normal" mono>a</Text>,
  <Text as="label" htmlFor="campo" ref={labelRef}>a</Text>,
  <Text as="li" value={2} foreground="feedback-error" maxLines={2} id="a" data-x="a">a</Text>,
  <Heading>a</Heading>,
  <Heading type="h1" as="h6" foreground="inherit" maxLines={1}>a</Heading>,
];

export const rejected = [
  // @ts-expect-error base no tiene medium
  <Text weight="medium">a</Text>,
  // @ts-expect-error lg no tiene medium
  <Text size="lg" weight="medium">a</Text>,
  // @ts-expect-error xs no tiene normal
  <Text size="xs" weight="normal">a</Text>,
  // @ts-expect-error extrabold no existe en ningún tamaño
  <Text size="sm" weight="extrabold">a</Text>,
  // @ts-expect-error mono solo va en normal
  <Text mono weight="bold">a</Text>,
  // @ts-expect-error mono solo va en normal, también en xs
  <Text size="xs" mono weight="medium">a</Text>,
  // @ts-expect-error los títulos van en Heading
  <Text size="h1">a</Text>,
  // @ts-expect-error placeholder es solo para campos
  <Text foreground="placeholder">a</Text>,
  // @ts-expect-error los action-* son solo para controles
  <Text foreground="action-link">a</Text>,
  // @ts-expect-error sobre un fondo sólido se usa inherit
  <Text foreground="on-color-default">a</Text>,
  // @ts-expect-error una etiqueta que no es de Text
  <Text as="h1">a</Text>,
  // @ts-expect-error htmlFor solo existe en label
  <Text htmlFor="campo">a</Text>,
  // @ts-expect-error h4 es una etiqueta, no un estilo
  <Heading type="h4">a</Heading>,
  // @ts-expect-error Heading no tiene peso
  <Heading weight="bold">a</Heading>,
];
