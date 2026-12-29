import { useEffect, useId, useLayoutEffect, useRef, useState, type ComponentPropsWithRef, type KeyboardEvent, type ReactNode } from "react";
import { TabsContext } from "./context";

/** Qué agrupan las pestañas: "Datos del usuario". */
type TabsName = { "aria-label": string; "aria-labelledby"?: string } | { "aria-label"?: string; "aria-labelledby": string };

type TabsPanelsProps = {
  /** `panels` cambia el contenido; `links`, si cada pestaña es una ruta. */
  type?: "panels";
  /** Las pestañas: `TabsItem`. */
  items: ReactNode;
  /** Los paneles: un `TabsPanel` por pestaña. */
  children?: ReactNode;
  /** Avisa al elegir otra. */
  onValueChange?: (value: string) => void;
} & (
  | {
      /** La elegida, si la controla la app. */
      value: string;
      defaultValue?: undefined;
    }
  | {
      value?: undefined;
      /** La elegida al entrar. */
      defaultValue: string;
    }
) &
  TabsName &
  Omit<ComponentPropsWithRef<"div">, "children" | "defaultValue" | "role" | "aria-label" | "aria-labelledby">;

type TabsLinksProps = {
  type: "links";
  items: ReactNode;
  children?: undefined;
  value?: undefined;
  defaultValue?: undefined;
  onValueChange?: undefined;
} & TabsName &
  Omit<ComponentPropsWithRef<"nav">, "children" | "defaultValue" | "role" | "aria-label" | "aria-labelledby">;

export type TabsProps = TabsPanelsProps | TabsLinksProps;

const LIST_CLASSES = "relative flex flex-wrap before:absolute before:inset-x-0 before:bottom-0 before:border-b before:border-default";

/** Organiza en pestañas secciones de contenido relacionadas y muestra una cada vez. */
export function Tabs(props: TabsProps) {
  return props.type === "links" ? <LinkTabs {...props} /> : <PanelTabs {...props} />;
}

function LinkTabs({ type, items, children: _, value: _value, defaultValue: _default, onValueChange: _change, ...rest }: TabsLinksProps) {
  return (
    <nav {...rest}>
      <ul className={LIST_CLASSES}>
        <TabsContext value={{ type }}>{items}</TabsContext>
      </ul>
    </nav>
  );
}

const enabledTabs = (list: HTMLElement) => [...list.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)')];

function PanelTabs({ type: _, items, children, value, defaultValue, onValueChange, "aria-label": label, "aria-labelledby": labelledBy, ...rest }: TabsPanelsProps) {
  const base = useId();
  const list = useRef<HTMLDivElement>(null);
  const [inner, setInner] = useState(defaultValue);
  const selected = (value ?? inner)!;
  const [focused, setFocused] = useState<string | null>(null);
  // Las que se pueden elegir, en orden. Se leen del HTML: las pestañas pueden venir dentro de otros componentes.
  const [enabled, setEnabled] = useState<string[] | null>(null);

  useLayoutEffect(() => {
    const read = () => {
      const next = enabledTabs(list.current!).map((tab) => tab.value);
      setEnabled((prev) => (prev && prev.length === next.length && prev.every((v, i) => v === next[i]) ? prev : next));
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(list.current!, { childList: true, subtree: true, attributes: true, attributeFilter: ["disabled", "value"] });
    return () => observer.disconnect();
  }, []);

  const missing = enabled !== null && !enabled.includes(selected);
  useEffect(() => {
    if (missing && process.env.NODE_ENV !== "production") console.warn(`Tabs: "${selected}" no es el value de ninguna pestaña habilitada.`);
  }, [missing, selected]);

  // Siempre hay una pestaña a la que llegar con `Tab`, aunque la elegida no exista o esté deshabilitada.
  const tabStop = enabled ? [focused, selected, enabled[0]].find((v) => v != null && enabled.includes(v)) ?? undefined : selected;

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // Con `Alt`, las flechas son «Atrás» y «Adelante» del navegador.
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const tabs = enabledTabs(event.currentTarget);
    const index = tabs.indexOf(document.activeElement as HTMLButtonElement);
    if (index === -1) return;
    const next = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: -1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    tabs.at(next % tabs.length)!.focus();
  };

  return (
    <div {...rest}>
      <TabsContext
        value={{
          type: "panels",
          selected,
          tabStop,
          select: (next) => {
            if (next === selected) return;
            setInner(next);
            onValueChange?.(next);
          },
          onItemFocus: setFocused,
          // Codificado: un espacio partiría el `id` en dos.
          idOf: (part, v) => `${base}-${part}-${encodeURIComponent(v)}`,
        }}
      >
        <div
          ref={list}
          role="tablist"
          aria-label={label}
          aria-labelledby={labelledBy}
          onKeyDown={onKeyDown}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setFocused(null);
          }}
          className={LIST_CLASSES}
        >
          {items}
        </div>
        {children}
      </TabsContext>
    </div>
  );
}
