/**
 * Colores de texto que aceptan `Text` y `Heading`, con su clase. Un test comprueba
 * que son los `foreground` de theme.css, sin los que tienen un uso cerrado:
 * `placeholder` (campos), los de interacción (`caption-selected`, `link`, `destructive`,
 * `disabled`) y los que van sobre un fondo de color (`on-*`). Ahí se usa `inherit`.
 *
 * Las clases van escritas enteras: Tailwind no detecta las que se arman por partes.
 */
export declare const FOREGROUND_CLASSES: {
    readonly inherit: "text-inherit";
    readonly default: "text-default";
    readonly secondary: "text-secondary";
    readonly caption: "text-caption";
    readonly brand: "text-brand";
    readonly error: "text-error";
    readonly success: "text-success";
    readonly warning: "text-warning";
    readonly info: "text-info";
    readonly green: "text-green";
    readonly orange: "text-orange";
    readonly gray: "text-gray";
    readonly red: "text-red";
    readonly purple: "text-purple";
    readonly blue: "text-blue";
    readonly yellow: "text-yellow";
};
export type Foreground = keyof typeof FOREGROUND_CLASSES;
