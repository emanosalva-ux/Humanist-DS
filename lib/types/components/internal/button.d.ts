/** Lo que comparten `Button` e `IconButton`: jerarquía, estados y foco. */
export type ButtonType = "primary" | "secondary" | "tertiary" | "quaternary" | "destructive";
export type ButtonSize = "sm" | "md" | "lg";
export declare const BUTTON_TYPE_CLASSES: Record<ButtonType, string>;
export declare const BUTTON_BASE_CLASSES = "inline-flex shrink-0 items-center justify-center rounded-sm transition-colors motion-reduce:transition-none enabled:cursor-pointer disabled:opacity-disabled focus-visible:outline-2 focus-visible:outline-focus";
/** Hueco de 20 px para el icono. Es decorativo: el nombre del botón va aparte. */
export declare const BUTTON_ICON_CLASSES = "inline-flex size-5 shrink-0 [&>svg]:size-full";
