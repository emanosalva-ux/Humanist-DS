/** Restricciones de tipos de SegmentedButton. No se ejecuta: lo comprueba `npm run typecheck`. */
import { SegmentedButton } from "./SegmentedButton";
import { SegmentedButtonItem } from "./SegmentedButtonItem";

const items = <SegmentedButtonItem value="day">Día</SegmentedButtonItem>;

export const allowed = [
  <SegmentedButton defaultValue="day" aria-label="Vista de la agenda">{items}</SegmentedButton>,
  <SegmentedButton value="day" onValueChange={(value) => value.trim()} aria-labelledby="titulo" className="w-full">{items}</SegmentedButton>,
];

export const rejected = [
  // @ts-expect-error siempre hay una elegida: falta value o defaultValue
  <SegmentedButton aria-label="Vista de la agenda">{items}</SegmentedButton>,
  // @ts-expect-error o la controla la app, o no
  <SegmentedButton value="day" defaultValue="day" aria-label="Vista de la agenda">{items}</SegmentedButton>,
  // @ts-expect-error el grupo necesita un nombre
  <SegmentedButton defaultValue="day">{items}</SegmentedButton>,
  // @ts-expect-error cada opción necesita su value
  <SegmentedButtonItem>Día</SegmentedButtonItem>,
  // @ts-expect-error la elegida la dice el grupo
  <SegmentedButtonItem value="day" selected>Día</SegmentedButtonItem>,
  // @ts-expect-error un icono solo no basta: siempre lleva texto
  <SegmentedButtonItem value="day" iconLeft="+" />,
];
