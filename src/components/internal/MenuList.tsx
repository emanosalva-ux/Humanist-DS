import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { matchesHotkey } from "./hotkey";
import { MENU_BOX_CLASSES, MENU_POSITION_CLASSES } from "./menu";
import { useFloating, type FloatingOptions } from "./useFloating";

/** Al mover el mouse hacia un submenú se pasa por otras opciones: esperar un poco evita que se cierre por el camino. */
const HOVER_DELAY = 200;

/** Dónde empieza el foco: en el menú si se abre con el mouse, o en una opción si se abre con el teclado. */
export type StartAt = "menu" | "first" | "last";

interface MenuContextValue {
  /** Id del menú principal: lo comparten sus submenús. */
  root: string;
  /** Cierra todo y devuelve el foco al botón. */
  close: () => void;
  /** El submenú abierto en este menú. */
  openSub: string | null;
  setOpenSub: (id: string | null) => void;
  /** Lo mismo, tras una espera. Otra llamada la sustituye. */
  scheduleSub: (id: string | null) => void;
  /** Anula la espera. */
  keepSub: () => void;
}

export const MenuContext = createContext<MenuContextValue | null>(null);

export function useMenu(name: string) {
  const menu = useContext(MenuContext);
  if (!menu) throw new Error(`${name} va dentro de un ContextualMenu`);
  return menu;
}

/** Las opciones de un menú que se pueden elegir, sin las de sus submenús, que se montan aparte. */
const itemsOf = (menu: HTMLElement) => [...menu.querySelectorAll<HTMLElement>('[role="menuitem"]:not(:disabled)')];

/** Sin mayúsculas ni tildes, para buscar por la primera letra. */
const fold = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase();

/** El submenú abierto en un menú y las esperas del mouse. */
export function useMenuState(root: string, close: () => void, list: RefObject<HTMLElement | null>) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [openSub, setOpenSubState] = useState<string | null>(null);
  const current = useRef<string | null>(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  return useMemo<MenuContextValue>(() => {
    const keepSub = () => clearTimeout(timer.current);
    const setOpenSub = (next: string | null) => {
      keepSub();
      // Si el foco estaba en el submenú que se cierra, vuelve a este menú para no perderse.
      if (current.current && current.current !== next && document.getElementById(current.current)?.contains(document.activeElement)) list.current?.focus({ preventScroll: true });
      current.current = next;
      setOpenSubState(next);
    };
    const scheduleSub = (next: string | null) => {
      keepSub();
      timer.current = setTimeout(() => setOpenSub(next), HOVER_DELAY);
    };
    return { root, close, openSub, setOpenSub, scheduleSub, keepSub };
  }, [root, close, openSub, list]);
}

/** La caja del menú, o de un submenú: posición, teclado y submenú abierto. */
export function MenuList({ id, root, anchor, labelledBy, startAt, onEscape, close, isSub, children, onPointerEnter, ...floating }: FloatingOptions & {
  id: string;
  root: string;
  anchor: RefObject<HTMLElement | null>;
  labelledBy: string;
  startAt: StartAt | null;
  /** `Esc`, y `←` en un submenú. */
  onEscape: () => void;
  close: () => void;
  isSub?: boolean;
  onPointerEnter?: () => void;
  children: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  useFloating(anchor, box, list, floating);

  useLayoutEffect(() => {
    if (!startAt) return;
    const items = itemsOf(list.current!);
    const target = startAt === "menu" ? list.current : startAt === "first" ? items[0] : items.at(-1);
    (target ?? list.current)!.focus({ preventScroll: startAt === "menu" });
  }, [startAt]);

  const context = useMenuState(root, close, list);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // React lo pasa también a los padres del botón, como la fila de una tabla: el menú ya se encarga.
    event.stopPropagation();
    const menu = list.current!;
    const items = itemsOf(menu);
    const index = items.indexOf(document.activeElement as HTMLElement);
    const go = (item: HTMLElement | undefined) => {
      event.preventDefault();
      item?.focus();
    };

    const open = document.querySelectorAll<HTMLElement>(`[data-menu-root="${root}"] [aria-keyshortcuts]:not(:disabled)`);
    const hotkey = [...open].find((item) => matchesHotkey(item.getAttribute("aria-keyshortcuts")!, event.nativeEvent));
    if (hotkey) {
      event.preventDefault();
      hotkey.click();
      return;
    }
    if (event.key === "ArrowDown") return go(items[(index + 1) % items.length]);
    if (event.key === "ArrowUp") return go(items.at(index <= 0 ? -1 : index - 1));
    if (event.key === "Home") return go(items[0]);
    if (event.key === "End") return go(items.at(-1));
    if (event.key === "Escape" || (isSub && event.key === "ArrowLeft")) {
      event.preventDefault();
      return onEscape();
    }
    // Sin preventDefault: el foco vuelve al botón y el navegador sigue desde ahí.
    if (event.key === "Tab") return close();
    if (event.key.length === 1 && event.key !== " " && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const after = [...items.slice(index + 1), ...items.slice(0, index + 1)];
      const match = after.find((item) => fold(item.querySelector("[data-label]")?.textContent ?? "").startsWith(fold(event.key)));
      if (match) go(match);
    }
  };

  return createPortal(
    <div ref={box} data-menu-root={root} className={MENU_POSITION_CLASSES} onClick={(event) => event.stopPropagation()} onPointerEnter={onPointerEnter}>
      <div ref={list} id={id} role="menu" aria-labelledby={labelledBy} tabIndex={-1} onKeyDown={onKeyDown} className={MENU_BOX_CLASSES}>
        <MenuContext value={context}>{children}</MenuContext>
      </div>
    </div>,
    document.body,
  );
}
