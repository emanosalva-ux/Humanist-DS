/**
 * Combinaciones de peso que existen para cada tamaño de texto. `underline` no es
 * parte de ningún estilo: se añade aparte sobre cualquiera.
 * La tabla de Tamaños de la documentación muestra una fila por combinación, y
 * un test comprueba que cada tamaño y peso existe en theme.css.
 */
export interface TypeVariant {
    weight: string;
}
declare const VARIANTS: {
    readonly base: readonly [{
        readonly weight: "normal";
    }, {
        readonly weight: "bold";
    }];
    readonly sm: readonly [{
        readonly weight: "normal";
    }, {
        readonly weight: "semibold";
    }, {
        readonly weight: "bold";
    }];
    readonly xs: readonly [{
        readonly weight: "medium";
    }, {
        readonly weight: "semibold";
    }, {
        readonly weight: "bold";
    }];
};
/** `semibold` es solo para el texto de botones y badges; el resto son de párrafo. */
export declare const isLabelVariant: (v: TypeVariant) => boolean;
export declare const TYPE_VARIANTS: Record<string, readonly TypeVariant[]>;
/** Tamaños de texto y, para cada uno, sus pesos: los tipos que usa el componente `Text`. */
export type TextSize = keyof typeof VARIANTS;
export type TextWeight<S extends TextSize = TextSize> = (typeof VARIANTS)[S][number]["weight"];
/** `semibold` lleva además su interletrado. */
export declare const variantClasses: (size: string, v: TypeVariant) => string;
/** Tamaños de la fuente mono, que usa `TextMono`. Siempre en peso normal. */
export declare const MONO_SIZES: readonly ["base", "sm"];
export type MonoSize = (typeof MONO_SIZES)[number];
export {};
