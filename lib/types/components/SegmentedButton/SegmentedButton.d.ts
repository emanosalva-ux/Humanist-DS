import { type ComponentPropsWithRef, type ReactNode } from "react";
interface GroupContextValue {
    name: string;
    value: string | undefined;
    select: (value: string) => void;
}
export declare function useSegmentedButton(): GroupContextValue;
interface SegmentedButtonBaseProps extends Omit<ComponentPropsWithRef<"div">, "role" | "defaultValue" | "aria-label" | "aria-labelledby"> {
    /** Recibe el `value` de la opción que se elige. */
    onValueChange?: (value: string) => void;
    /** Dos o tres `SegmentedButtonItem`. */
    children: ReactNode;
}
export type SegmentedButtonProps = SegmentedButtonBaseProps & ({
    /** El `value` de la opción elegida, si la controla la app. */
    value: string;
    defaultValue?: undefined;
} | {
    value?: undefined;
    /** La opción inicial, si la app no la controla. */
    defaultValue: string;
}) & ({
    /** Qué se elige: «Vista de la agenda». No se ve. */
    "aria-label": string;
    "aria-labelledby"?: undefined;
} | {
    "aria-label"?: undefined;
    /** El `id` de un título visible que ya dice qué se elige. */
    "aria-labelledby": string;
});
/** Cambia al instante entre dos o tres vistas del mismo contenido, o entre filtros que se excluyen. */
export declare function SegmentedButton({ value, defaultValue, onValueChange, className, children, ...rest }: SegmentedButtonProps): import("react").JSX.Element;
export {};
