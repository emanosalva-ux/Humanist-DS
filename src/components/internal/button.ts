/** Lo que comparten `Button` e `IconButton`: jerarquía, estados y foco. */
export type ButtonType = "primary" | "secondary" | "tertiary" | "quaternary" | "destructive";
export type ButtonSize = "sm" | "md" | "lg";

/** El contraste alto de Windows quita los fondos: sin borde, el botón parecería un texto suelto. Fuera de ese modo no hace nada. */
const FORCED_BORDER = "forced-colors:border";
const HOVER_ON_PRIMARY = "enabled:hover:bg-primary-hover enabled:active:bg-primary-pressed";

// Las clases van escritas enteras: Tailwind no detecta las que se arman por partes.
export const BUTTON_TYPE_CLASSES: Record<ButtonType, string> = {
  primary: `bg-brand text-on-brand enabled:hover:bg-brand-hover enabled:active:bg-brand-pressed ${FORCED_BORDER}`,
  // El borde se dibuja encima (after): así no suma 2 px y todos los tipos miden lo mismo.
  // El anillo de foco ocupa su sitio.
  secondary: `relative -outline-offset-1 text-default after:pointer-events-none after:absolute after:inset-0 after:rounded-sm after:border after:border-default focus-visible:after:border-transparent ${HOVER_ON_PRIMARY}`,
  tertiary: `text-default ${HOVER_ON_PRIMARY} ${FORCED_BORDER}`,
  // Al pulsar, el texto pasa a default: caption no contrasta con ese fondo en dark.
  quaternary: `text-caption enabled:active:text-default ${HOVER_ON_PRIMARY} ${FORCED_BORDER}`,
  destructive: `bg-destructive text-destructive enabled:hover:bg-destructive-hover enabled:active:bg-destructive-pressed ${FORCED_BORDER}`,
};

export const BUTTON_BASE_CLASSES =
  "inline-flex shrink-0 items-center justify-center rounded-sm transition-colors motion-reduce:transition-none enabled:cursor-pointer disabled:opacity-disabled focus-visible:outline-2 focus-visible:outline-focus";

/** Hueco de 20 px para el icono. Es decorativo: el nombre del botón va aparte. */
export const BUTTON_ICON_CLASSES = "inline-flex size-5 shrink-0 [&>svg]:size-full";
