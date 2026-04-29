import { isEnterKey } from "../keyboardUtils";

describe("keyboardUtils", () => {
  describe("isEnterKey", () => {
    it("returns true for Enter key", () => {
      const event = new KeyboardEvent("keydown", { key: "Enter" });
      expect(isEnterKey(event)).toBe(true);
    });

    it("returns true for keyCode 13 (Enter)", () => {
      const event = new KeyboardEvent("keydown", {
        key: "NumpadEnter",
        keyCode: 13
      } as KeyboardEventInit);
      expect(isEnterKey(event)).toBe(true);
    });

    it("returns true for keyCode 108 (Numpad Enter)", () => {
      const event = new KeyboardEvent("keydown", {
        key: "NumpadEnter",
        keyCode: 108
      } as KeyboardEventInit);
      expect(isEnterKey(event)).toBe(true);
    });

    it("returns false for other keys", () => {
      const event = new KeyboardEvent("keydown", { key: "a" });
      expect(isEnterKey(event)).toBe(false);
    });

    it("returns false for Tab key", () => {
      const event = new KeyboardEvent("keydown", { key: "Tab" });
      expect(isEnterKey(event)).toBe(false);
    });

    it("returns false for Escape key", () => {
      const event = new KeyboardEvent("keydown", { key: "Escape" });
      expect(isEnterKey(event)).toBe(false);
    });

    it("returns false for Space key", () => {
      const event = new KeyboardEvent("keydown", { key: " " });
      expect(isEnterKey(event)).toBe(false);
    });

    it("works with React.KeyboardEvent", () => {
      // Simulating React.KeyboardEvent
      const reactEvent = {
        key: "Enter"
      } as React.KeyboardEvent;
      expect(isEnterKey(reactEvent)).toBe(true);
    });

    it("works with React.KeyboardEvent with keyCode 13", () => {
      const reactEvent = {
        key: "NumpadEnter",
        keyCode: 13
      } as React.KeyboardEvent & { keyCode?: number };
      expect(isEnterKey(reactEvent)).toBe(true);
    });

    it("works with React.KeyboardEvent with keyCode 108", () => {
      const reactEvent = {
        key: "NumpadEnter",
        keyCode: 108
      } as React.KeyboardEvent & { keyCode?: number };
      expect(isEnterKey(reactEvent)).toBe(true);
    });
  });
});
