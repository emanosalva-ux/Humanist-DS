import { useState, type ComponentPropsWithRef, type ReactNode } from "react";
import { useTabs } from "./context";

export interface TabsPanelProps extends Omit<ComponentPropsWithRef<"div">, "id" | "role" | "tabIndex" | "hidden" | "aria-label" | "aria-labelledby"> {
  /** El `value` de su pestaña. */
  value: string;
  /** El contenido. Se monta la primera vez que se abre. */
  children?: ReactNode;
}

/** El contenido de una pestaña. */
export function TabsPanel({ value, children, className, ...rest }: TabsPanelProps) {
  const tabs = useTabs("TabsPanel");
  if (tabs.type === "links") throw new Error('TabsPanel no se usa con type="links": el contenido es el de cada ruta');
  const active = value === tabs.selected;
  // Una vez abierto se queda montado, para no perder lo escrito.
  const [opened, setOpened] = useState(active);
  if (active && !opened) setOpened(true);
  return (
    <div
      {...rest}
      role="tabpanel"
      id={tabs.idOf("panel", value)}
      aria-labelledby={tabs.idOf("tab", value)}
      tabIndex={0}
      hidden={!active}
      className={["focus-visible:outline-2 focus-visible:outline-focus", className].filter(Boolean).join(" ")}
    >
      {opened && children}
    </div>
  );
}
