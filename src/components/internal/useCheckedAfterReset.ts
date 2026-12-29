import { type RefObject, useEffect, useLayoutEffect, useRef } from "react";

/**
 * Tras un reset del formulario, el control vuelve a mostrar el valor de la app (`checked`). El navegador lo devuelve al inicial sin avisar a
 * React, y React 19 hace ese reset solo al terminar una `action`. Sin `checked` no hace nada: vale lo que ponga el navegador.
 */
export function useCheckedAfterReset(input: RefObject<HTMLInputElement | null>, checked: boolean | undefined, form?: string) {
  const latest = useRef(checked);
  useLayoutEffect(() => {
    latest.current = checked;
  });
  const controlled = checked !== undefined;
  useEffect(() => {
    const owner = input.current!.form;
    if (!owner || !controlled) return;
    // El navegador cambia el control después de este evento: hay que esperar a que termine.
    const onReset = () => setTimeout(() => {
      if (input.current && latest.current !== undefined) input.current.checked = latest.current;
    });
    owner.addEventListener("reset", onReset);
    return () => owner.removeEventListener("reset", onReset);
  }, [input, controlled, form]);
}
