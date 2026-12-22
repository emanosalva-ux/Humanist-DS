import type { ReactNode } from "react";

/** Solo para la rama de prueba: los colores nuevos en piezas de interfaz. Borrar al terminar. */
export default { title: "Prueba/Colores en uso", parameters: { layout: "fullscreen" } };

const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus";
const button = `rounded-sm px-4 py-2 text-sm font-bold ${focus}`;
const small = `flex size-6 items-center justify-center rounded-2xs text-xs font-bold ${focus}`;

// Clases enteras: Tailwind no detecta las que se arman por partes.
const COLORS = [
  ["green", "bg-green text-on-green", "bg-green-subtle text-green"],
  ["orange", "bg-orange text-on-orange", "bg-orange-subtle text-orange"],
  ["gray", "bg-gray text-on-gray", "bg-gray-subtle text-gray"],
  ["red", "bg-red text-on-red", "bg-red-subtle text-red"],
  ["purple", "bg-purple text-on-purple", "bg-purple-subtle text-purple"],
  ["blue", "bg-blue text-on-blue", "bg-blue-subtle text-blue"],
  ["yellow", "bg-yellow text-on-yellow", "bg-yellow-subtle text-yellow"],
] as const;
const STATUS = [
  ["success", "border-success bg-success-subtle", "text-success", "bg-success text-on-success"],
  ["warning", "border-warning bg-warning-subtle", "text-warning", "bg-warning text-on-warning"],
  ["error", "border-error bg-error-subtle", "text-error", "bg-error text-on-error"],
  ["info", "border-info bg-info-subtle", "text-info", "bg-info text-on-info"],
] as const;

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-3 text-h3 text-default">{title}</h3>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </section>
  );
}

function Muestra({ theme }: { theme: "light" | "dark" }) {
  return (
    <div data-theme={theme} className="flex flex-1 flex-col gap-8 bg-primary p-6 text-default">
      <h2 className="text-h2 text-default">{theme}</h2>

      <Block title="Botones">
        <button type="button" className={`${button} bg-brand text-on-brand hover:bg-brand-hover active:bg-brand-pressed`}>Guardar</button>
        <button type="button" className={`${button} border border-default text-default hover:border-default-hover hover:bg-primary-hover active:bg-primary-pressed`}>Cancelar</button>
        <button type="button" className={`${button} text-caption hover:bg-primary-hover hover:text-brand active:bg-primary-pressed`}>Ver más</button>
        <button type="button" className={`${button} bg-destructive text-destructive hover:bg-destructive-hover active:bg-destructive-pressed`}>Eliminar</button>
        <button type="button" disabled className={`${button} bg-disabled text-on-disabled`}>Guardar</button>
      </Block>

      <Block title="Botón principal: reposo, hover y pressed">
        <span className={`${button} bg-brand text-on-brand`}>brand</span>
        <span className={`${button} bg-brand-hover text-on-brand`}>brand-hover</span>
        <span className={`${button} bg-brand-pressed text-on-brand`}>brand-pressed</span>
      </Block>

      <Block title="Controles pequeños (24 px): reposo, hover y pressed">
        <button type="button" aria-label="Añadir" className={`${small} bg-secondary text-default hover:bg-secondary-hover active:bg-secondary-pressed`}>+</button>
        <span className={`${small} bg-secondary text-default`}>1</span>
        <span className={`${small} bg-secondary-hover text-default`}>2</span>
        <span className={`${small} bg-secondary-pressed text-default`}>3</span>
      </Block>

      <Block title="Lista con una opción seleccionada">
        <div className="w-full rounded-md border border-default p-2 text-sm">
          <button type="button" className={`block w-full rounded-xs px-3 py-2 text-left text-caption hover:bg-primary-hover hover:text-brand active:bg-primary-pressed ${focus}`}>Pacientes</button>
          <button type="button" aria-pressed="true" className={`block w-full rounded-xs bg-primary-selected px-3 py-2 text-left font-bold text-caption-selected ${focus}`}>✓ Agenda (selected)</button>
          <button type="button" className={`block w-full rounded-xs px-3 py-2 text-left text-caption hover:bg-primary-hover hover:text-brand active:bg-primary-pressed ${focus}`}>Registros</button>
        </div>
      </Block>

      <Block title="Texto">
        <span className="text-default">default</span>
        <span className="text-secondary">secondary</span>
        <span className="text-caption">caption</span>
        <span className="text-brand">brand</span>
        <span className="text-link underline">link</span>
        <button type="button" disabled className="text-disabled">disabled</button>
      </Block>

      <Block title="Bordes">
        <span className="rounded-sm border border-subtle px-3 py-2 text-sm">subtle</span>
        <span className="rounded-sm border border-default px-3 py-2 text-sm">default</span>
        <span className="rounded-sm border border-strong px-3 py-2 text-sm">strong</span>
        <span className="rounded-sm border border-default-hover px-3 py-2 text-sm">default-hover</span>
        <span className="rounded-sm border border-brand px-3 py-2 text-sm">brand</span>
      </Block>

      <Block title="Badges de categoría">
        {COLORS.map(([name, strong, subtle]) => (
          <span key={name} className="flex flex-col gap-2 text-center text-xs font-bold">
            <span className={`rounded-full px-3 py-1 ${strong}`}>{name}</span>
            <span className={`rounded-full px-3 py-1 ${subtle}`}>{name}</span>
          </span>
        ))}
        <span className="self-start rounded-full bg-brand px-3 py-1 text-xs font-bold text-on-brand">brand</span>
      </Block>

      <Block title="Estados">
        {STATUS.map(([name, box, text, strong]) => (
          <div key={name} className={`flex w-full items-center justify-between rounded-md border px-4 py-3 text-sm ${box}`}>
            <span><strong className={text}>{name}</strong> Mensaje de ejemplo.</span>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${strong}`}>{name}</span>
          </div>
        ))}
      </Block>
    </div>
  );
}

export const LightYDark = {
  name: "Light y dark",
  render: () => (
    <div className="flex min-h-screen flex-wrap">
      <Muestra theme="light" />
      <Muestra theme="dark" />
    </div>
  ),
};
