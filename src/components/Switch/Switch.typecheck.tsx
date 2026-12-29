/** Restricciones de tipos de Switch. No se ejecuta: lo comprueba `npm run typecheck`. */
import { Switch } from "./Switch";

const save = () => {};

export const allowed = [
  <Switch label="Notificaciones por correo" />,
  <Switch label="Notificaciones por correo" caption="Recibirás un correo por cada cita nueva" defaultChecked name="email" />,
  <Switch label="Notificaciones por correo" checked onChange={save} validation="error" helper="No se guardaron los cambios" />,
  <Switch aria-label="Repetir cada semana" checked={false} onChange={save} />,
  <Switch aria-labelledby="repetir" />,
];

export const rejected = [
  // @ts-expect-error necesita un nombre
  <Switch />,
  // @ts-expect-error con etiqueta a la vista, el nombre es ese
  <Switch label="Repetir" aria-label="Repetir cada semana" />,
  // @ts-expect-error caption va con label
  <Switch aria-label="Repetir" caption="Cada semana" />,
  // @ts-expect-error helper va con label
  <Switch aria-label="Repetir" checked onChange={save} validation="error" helper="No se guardaron los cambios" />,
  // @ts-expect-error el error pide checked: sin él no se puede devolver el valor anterior
  <Switch label="Repetir" validation="error" helper="No se guardaron los cambios" />,
  // @ts-expect-error checked va con onChange
  <Switch label="Repetir" checked />,
  // @ts-expect-error o lo controla la app o no
  <Switch label="Repetir" checked defaultChecked onChange={save} />,
  // @ts-expect-error siempre tiene un valor
  <Switch label="Repetir" required />,
  // @ts-expect-error HTML no tiene solo lectura en un switch
  <Switch label="Repetir" readOnly />,
  // @ts-expect-error hay una sola medida
  <Switch label="Repetir" size="sm" />,
];
