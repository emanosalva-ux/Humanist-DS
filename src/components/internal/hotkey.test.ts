import { describe, expect, it } from "vitest";
import { hotkeyAria, hotkeyText, matchesHotkey } from "./hotkey";

const press = (key: string, mods: object = {}) => ({ key, shiftKey: false, ctrlKey: false, metaKey: false, altKey: false, ...mods });

describe("atajos", () => {
  it("se muestran y se anuncian como en Guides/Hotkeys", () => {
    expect([hotkeyText("Shift+A", true), hotkeyText("Ctrl+Enter", true), hotkeyText("Ctrl+Enter", false)]).toEqual(["Shift+A", "⌘+Enter", "Ctrl+Enter"]);
    expect([hotkeyAria("Ctrl+Enter", true), hotkeyAria("Ctrl+Enter", false), hotkeyAria("Esc", false)]).toEqual(["Meta+Enter", "Control+Enter", "Escape"]);
  });

  it("solo valen con sus mismas teclas", () => {
    expect(matchesHotkey("Shift+E", press("E", { shiftKey: true }))).toBe(true);
    expect(matchesHotkey("Shift+E", press("e"))).toBe(false);
    expect(matchesHotkey("Shift+E", press("E", { shiftKey: true, ctrlKey: true }))).toBe(false);
    expect(matchesHotkey("Control+Enter", press("Enter", { ctrlKey: true }))).toBe(true);
  });
});
