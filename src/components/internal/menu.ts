/** El aspecto de una lista que se despliega: la caja y sus opciones. Lo usa `ContextualMenu`, y lo usará `Select`. */

/** La caja que se coloca. Aparece con un fundido, y se cierra al momento. */
export const MENU_POSITION_CLASSES =
  "fixed z-popover flex w-max min-w-60 max-w-80 flex-col transition-opacity starting:opacity-0 motion-reduce:transition-none";

export const MENU_BOX_CLASSES =
  "[&>hr]:my-1 [&>hr]:border-subtle group/menu flex max-h-208 min-h-0 flex-col overflow-y-auto overscroll-contain rounded-md border border-subtle bg-raised p-1 shadow-sm outline-none";

/** Cada opción. `aria-expanded`: la que tiene su submenú abierto sigue marcada. */
export const MENU_ITEM_CLASSES =
  "group/item flex w-full shrink-0 items-start gap-2 rounded-sm px-3 py-2 text-left text-sm font-normal no-underline transition-colors motion-reduce:transition-none not-disabled:cursor-pointer not-disabled:hover:bg-primary-hover aria-expanded:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-disabled focus-visible:outline-2 focus-visible:outline-focus";

/** El rojo no contrasta bastante sobre el fondo de pressed: esa opción se queda con el de hover. */
export const MENU_ITEM_TYPE_CLASSES = {
  option: "text-default not-disabled:active:bg-primary-pressed",
  destructive: "text-destructive",
};

/** Hueco de 20 px para el icono. */
export const MENU_ICON_CLASSES = "inline-flex size-5 shrink-0 [&>svg]:size-full";

/** El hueco de una opción sin icono: solo ocupa sitio si otra del mismo menú tiene uno. */
export const MENU_INDENT_CLASSES = "hidden size-5 shrink-0 group-has-[[data-icon]]/menu:block";
