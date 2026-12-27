/** Los atajos se escriben como en Guides/Hotkeys: `Shift+A`, `Ctrl+Enter`. En Mac, `Ctrl` es `⌘`. */
const isMac = () => typeof navigator !== "undefined" && /mac|iphone|ipad/i.test(navigator.platform);

const parts = (hotkey: string) => hotkey.split("+").map((p) => p.trim());

/** Como se muestra: `⌘+Enter` en Mac. */
export const hotkeyText = (hotkey: string, mac = isMac()) => parts(hotkey).map((p) => (mac && p === "Ctrl" ? "⌘" : p)).join("+");

/** Como lo pide `aria-keyshortcuts`: `Control+Enter`, `Meta+Enter`. */
export const hotkeyAria = (hotkey: string, mac = isMac()) =>
  parts(hotkey).map((p) => (p === "Ctrl" ? (mac ? "Meta" : "Control") : p === "Esc" ? "Escape" : p)).join("+");

type Keys = Pick<KeyboardEvent, "key" | "shiftKey" | "ctrlKey" | "metaKey" | "altKey">;

/** Si la tecla pulsada es la de un `aria-keyshortcuts`. */
export function matchesHotkey(aria: string, event: Keys) {
  const keys = aria.split("+");
  const key = keys.pop()!;
  return (
    event.key.toLowerCase() === key.toLowerCase() &&
    event.shiftKey === keys.includes("Shift") &&
    event.ctrlKey === keys.includes("Control") &&
    event.metaKey === keys.includes("Meta") &&
    event.altKey === keys.includes("Alt")
  );
}
