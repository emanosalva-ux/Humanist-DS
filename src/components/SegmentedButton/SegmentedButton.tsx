import { createContext, type ComponentPropsWithRef, type ReactNode, useContext, useId, useState } from "react";

interface GroupContextValue {
  name: string;
  value: string | undefined;
  select: (value: string) => void;
}

const GroupContext = createContext<GroupContextValue | null>(null);

export function useSegmentedButton() {
  const group = useContext(GroupContext);
  if (!group) throw new Error("SegmentedButtonItem va dentro de un SegmentedButton");
  return group;
}

interface SegmentedButtonBaseProps extends Omit<ComponentPropsWithRef<"div">, "role" | "defaultValue" | "aria-label" | "aria-labelledby"> {
  /** Recibe el `value` de la opción que se elige. */
  onValueChange?: (value: string) => void;
  /** Dos o tres `SegmentedButtonItem`. */
  children: ReactNode;
}

export type SegmentedButtonProps = SegmentedButtonBaseProps &
  (
    | {
        /** El `value` de la opción elegida, si la controla la app. */
        value: string;
        defaultValue?: undefined;
      }
    | {
        value?: undefined;
        /** La opción inicial, si la app no la controla. */
        defaultValue: string;
      }
  ) &
  (
    | {
        /** Qué se elige: «Vista de la agenda». No se ve. */
        "aria-label": string;
        "aria-labelledby"?: undefined;
      }
    | {
        "aria-label"?: undefined;
        /** El `id` de un título visible que ya dice qué se elige. */
        "aria-labelledby": string;
      }
  );

/** Cambia al instante entre dos o tres vistas del mismo contenido, o entre filtros que se excluyen. */
export function SegmentedButton({ value, defaultValue, onValueChange, className, children, ...rest }: SegmentedButtonProps) {
  // Común a todas las opciones y único en la página: sin él, las flechas no se moverían dentro del grupo.
  const name = useId();
  const [internal, setInternal] = useState(defaultValue);
  const select = (next: string) => {
    setInternal(next);
    onValueChange?.(next);
  };
  return (
    <div
      {...rest}
      role="radiogroup"
      // `minmax(0,auto)`: si no caben, encogen primero las opciones más anchas, y una corta no se parte.
      // El contraste alto de Windows quita los fondos: sin borde, las opciones parecerían textos sueltos.
      className={["inline-grid max-w-full auto-cols-[minmax(0,auto)] grid-flow-col gap-1 rounded-md bg-surface p-1 forced-colors:border", className].filter(Boolean).join(" ")}
    >
      <GroupContext value={{ name, value: value ?? internal, select }}>{children}</GroupContext>
    </div>
  );
}
