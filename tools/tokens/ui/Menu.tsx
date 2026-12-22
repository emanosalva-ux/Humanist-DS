import { useState } from "react";
import { focusRing, IconButton } from "./controls";
import { Popup } from "./Popup";

export interface MenuItem {
  label: string;
  /** `anchor` es el botón del menú, por si la acción abre otra ventana. */
  run(anchor: HTMLElement): void;
  destructive?: boolean;
  hidden?: boolean;
}

/** Botón «⋯» con una lista de acciones. */
export function Menu({ label, items, className }: { label: string; items: MenuItem[]; className?: string }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  const onKeyDown = (e: React.KeyboardEvent<HTMLUListElement>) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const buttons = [...e.currentTarget.querySelectorAll("button")];
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    buttons[(at + step + buttons.length) % buttons.length]?.focus();
  };

  return (
    <>
      <IconButton label={label} className={className} aria-haspopup="dialog" onClick={(e) => setAnchor(e.currentTarget)}>
        ⋯
      </IconButton>
      {anchor && (
        <Popup label={label} anchor={anchor} onClose={() => setAnchor(null)}>
          <ul className="flex flex-col p-1" onKeyDown={onKeyDown}>
            {items
              .filter((i) => !i.hidden)
              .map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    className={`h-8 w-full cursor-pointer rounded-xs px-3 text-left text-sm hover:bg-primary-hover ${focusRing} ${item.destructive ? "text-destructive" : "text-default"}`}
                    onClick={() => {
                      setAnchor(null);
                      item.run(anchor);
                    }}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
          </ul>
        </Popup>
      )}
    </>
  );
}

/** Clic derecho sobre una fila: abre su menú «⋯». Dentro de un campo se deja el menú del navegador. */
export function openRowMenu(e: React.MouseEvent<HTMLElement>) {
  if (e.target instanceof HTMLElement && e.target.closest("input, dialog")) return;
  e.preventDefault();
  e.currentTarget.querySelector<HTMLElement>("[aria-haspopup=dialog]")?.click();
}
