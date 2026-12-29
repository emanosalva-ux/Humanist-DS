import { createContext, useContext } from "react";

export type TabsContextValue =
  | { type: "links" }
  | {
      type: "panels";
      /** El `value` de la elegida. */
      selected: string;
      /** El `value` de la que recibe el foco con `Tab`. */
      tabStop: string | undefined;
      select: (value: string) => void;
      onItemFocus: (value: string) => void;
      idOf: (part: "tab" | "panel", value: string) => string;
    };

export const TabsContext = createContext<TabsContextValue | null>(null);

export function useTabs(name: string) {
  const tabs = useContext(TabsContext);
  if (!tabs) throw new Error(`${name} va dentro de Tabs`);
  return tabs;
}
