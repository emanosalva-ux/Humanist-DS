import { useLayoutEffect, useRef, type ReactNode } from "react";

interface Props {
  label: string;
  /** Elemento junto al que se abre. Sin él, sale centrado y oscurece el fondo. */
  anchor?: HTMLElement | null;
  onClose(): void;
  className?: string;
  children: ReactNode;
}

const MARGIN = 8;

/** Ventana sobre `<dialog>` nativo: retiene el foco, se cierra con Escape y lo devuelve al cerrarse. */
export function Popup({ label, anchor, onClose, className = "", children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal(); // enfoca el primer control, salvo que otro lo pida
    dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    if (anchor) {
      const place = () => {
        const a = anchor.getBoundingClientRect();
        const d = dialog.getBoundingClientRect();
        const below = a.bottom + MARGIN / 2;
        const top = below + d.height > innerHeight - MARGIN ? a.top - d.height - MARGIN / 2 : below;
        const clamp = (n: number, size: number, max: number) => Math.max(MARGIN, Math.min(n, max - size - MARGIN));
        dialog.style.top = `${clamp(top, d.height, innerHeight)}px`;
        dialog.style.left = `${clamp(a.left, d.width, innerWidth)}px`;
      };
      place();
      const observer = new ResizeObserver(place); // un error o una pestaña cambian el alto
      observer.observe(dialog);
      return () => {
        observer.disconnect();
        dialog.close();
      };
    }
    return () => dialog.close();
  }, [anchor]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      data-centered={anchor ? undefined : ""}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // El fondo pertenece al propio <dialog>; el contenido va en el <div>.
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      className={`${anchor ? "fixed m-0" : "m-auto"} max-w-full rounded-md border border-default bg-raised text-default shadow-md ${className}`}
    >
      <div>{children}</div>
    </dialog>
  );
}
