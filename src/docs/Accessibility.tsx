import { DoDont } from "./DoDont";

/* Los ejemplos son dibujos: van ocultos a los lectores de pantalla, y el texto de cada lado los explica. */

function Button({ focused = false }: { focused?: boolean }) {
  return (
    <div aria-hidden="true" className="flex justify-center">
      <span className={`rounded-sm bg-brand px-4 py-2 text-sm font-semibold tracking-wide text-on-brand ${focused ? "outline-2 outline-focus" : ""}`}>
        Guardar
      </span>
    </div>
  );
}

/** El anillo de foco, y un botón sin él. */
export function FocusExample() {
  return (
    <DoDont
      good={{ example: <Button focused />, text: "El anillo muestra dónde está quien navega con Tab." }}
      bad={{ example: <Button />, text: "El botón tiene el foco, pero se ve igual que los demás." }}
    />
  );
}

function Field({ help }: { help?: string }) {
  return (
    <div aria-hidden="true" className="space-y-1 text-sm">
      <p className="font-bold text-default">Correo</p>
      <p className="rounded-sm border border-error bg-surface px-3 py-2 text-default">ana@correo</p>
      {help && <p className="text-xs text-error">{help}</p>}
    </div>
  );
}

/** Un error con texto, y otro que solo se nota por el color. */
export function ErrorExample() {
  return (
    <DoDont
      good={{ example: <Field help="Escribe el correo completo, como ana@correo.com" />, text: "El texto dice qué pasa y cómo corregirlo." }}
      bad={{ example: <Field />, text: "Quien no distingue el rojo no sabe que hay un error." }}
    />
  );
}
