/** Como se muestra: `⌘+Enter` en Mac. */
export declare const hotkeyText: (hotkey: string, mac?: boolean) => string;
/** Como lo pide `aria-keyshortcuts`: `Control+Enter`, `Meta+Enter`. */
export declare const hotkeyAria: (hotkey: string, mac?: boolean) => string;
type Keys = Pick<KeyboardEvent, "key" | "shiftKey" | "ctrlKey" | "metaKey" | "altKey">;
/** Si la tecla pulsada es la de un `aria-keyshortcuts`. */
export declare function matchesHotkey(aria: string, event: Keys): boolean;
export {};
