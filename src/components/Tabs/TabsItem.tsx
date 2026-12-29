import type { ComponentPropsWithRef, ElementType, FocusEvent, JSXElementConstructor, MouseEvent, ReactNode } from "react";
import { useTabs } from "./context";

/** `a`, o el componente de enlace del router de la app. */
export type TabsItemElement = "a" | JSXElementConstructor<any>;

type TabsItemPanelProps = {
  /** El nombre de la pestaña. */
  children: ReactNode;
  /** La une con su `TabsPanel`. */
  value: string;
  /** No se puede elegir. */
  disabled?: boolean;
  as?: undefined;
  selected?: undefined;
} & Omit<ComponentPropsWithRef<"button">, "children" | "value" | "disabled" | "type" | "id" | "role" | "tabIndex" | "aria-selected" | "aria-controls">;

interface TabsItemLinkBaseProps<E extends TabsItemElement> {
  /** El nombre de la pestaña. */
  children: ReactNode;
  /** Con `type="links"`: `a`, o el componente de enlace del router. */
  as?: E;
  /** Con `type="links"`: es la ruta actual. */
  selected?: boolean;
  value?: undefined;
  disabled?: undefined;
}

type TabsItemLinkProps<E extends TabsItemElement> = TabsItemLinkBaseProps<E> &
  (E extends "a" ? { href: string } : unknown) &
  Omit<ComponentPropsWithRef<E>, keyof TabsItemLinkBaseProps<E> | "color" | "aria-current" | (E extends "a" ? "href" : never)>;

export type TabsItemProps<E extends TabsItemElement = "a"> = TabsItemPanelProps | TabsItemLinkProps<E>;

const BASE_CLASSES =
  "relative max-w-full rounded-sm px-4 py-2 text-left text-sm font-bold wrap-break-word transition-colors after:absolute after:inset-x-0 after:bottom-0 after:transition-colors focus-visible:outline-2 focus-visible:outline-focus motion-reduce:transition-none motion-reduce:after:transition-none";

function itemClasses({ selected, disabled, className }: { selected: boolean; disabled?: boolean; className?: string }) {
  return [
    BASE_CLASSES,
    selected ? "after:border-b-2 after:border-brand" : "after:border-b after:border-default",
    disabled ? "cursor-not-allowed text-disabled" : selected ? "text-caption-selected" : "cursor-pointer text-caption hover:text-default hover:after:border-default-hover active:text-default active:after:border-default-hover",
    className,
  ].filter(Boolean).join(" ");
}

/** Una pestaña de `Tabs`. */
export function TabsItem<E extends TabsItemElement = "a">(props: TabsItemProps<E>) {
  const tabs = useTabs("TabsItem");

  if (tabs.type === "links") {
    const { as = "a", selected = false, className, ...rest } = props as unknown as TabsItemLinkProps<"a">;
    const Tag: ElementType = as;
    return (
      <li className="flex max-w-full">
        <Tag {...rest} aria-current={selected ? "page" : undefined} className={`no-underline ${itemClasses({ selected, className })}`} />
      </li>
    );
  }

  const { value, disabled, as: _as, selected: _selected, className, onClick, onFocus, ...rest } = props as TabsItemPanelProps;
  const selected = value === tabs.selected;
  return (
    <button
      {...rest}
      type="button"
      role="tab"
      id={tabs.idOf("tab", value)}
      value={value}
      disabled={disabled}
      aria-selected={selected}
      aria-controls={tabs.idOf("panel", value)}
      tabIndex={value === tabs.tabStop ? 0 : -1}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (!event.defaultPrevented) tabs.select(value);
      }}
      onFocus={(event: FocusEvent<HTMLButtonElement>) => {
        onFocus?.(event);
        tabs.onItemFocus(value);
      }}
      className={itemClasses({ selected, disabled, className })}
    />
  );
}
