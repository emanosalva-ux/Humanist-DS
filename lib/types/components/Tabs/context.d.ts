export type TabsContextValue = {
    type: "links";
} | {
    type: "panels";
    /** El `value` de la elegida. */
    selected: string;
    /** El `value` de la que recibe el foco con `Tab`. */
    tabStop: string | undefined;
    select: (value: string) => void;
    onItemFocus: (value: string) => void;
    idOf: (part: "tab" | "panel", value: string) => string;
};
export declare const TabsContext: import("react").Context<TabsContextValue | null>;
export declare function useTabs(name: string): TabsContextValue;
