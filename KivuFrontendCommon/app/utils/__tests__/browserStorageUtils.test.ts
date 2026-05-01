import {
  setSessionStorageItem,
  getSessionStorageItem,
  removeSessionStorageItem,
  setLocalStorageItem,
  getLocalStorageItem,
  removeLocalStorageItem
} from "../browserStorageUtils";

describe("browserStorageUtils", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.localStorage.clear();
  });

  //
  // 🧩 SESSION STORAGE TESTS
  //
  describe("SessionStorage helpers", () => {
    describe("setSessionStorageItem", () => {
      it("sets the item in sessionStorage", () => {
        setSessionStorageItem("testKey", "testValue");
        expect(window.sessionStorage.getItem("testKey")).toBe("testValue");
      });
    });

    describe("getSessionStorageItem", () => {
      it("returns the item and does not remove it", () => {
        window.sessionStorage.setItem("testKey", "testValue");
        const result = getSessionStorageItem("testKey");
        expect(result).toBe("testValue");
        // ✅ Still there after reading
        expect(window.sessionStorage.getItem("testKey")).toBe("testValue");
      });

      it("returns empty string if key does not exist", () => {
        const result = getSessionStorageItem("nonExistentKey");
        expect(result).toBe("");
      });
    });

    describe("removeSessionStorageItem", () => {
      it("removes the item from sessionStorage", () => {
        window.sessionStorage.setItem("testKey", "testValue");
        removeSessionStorageItem("testKey");
        expect(window.sessionStorage.getItem("testKey")).toBeNull();
      });

      it("does not throw when key is missing", () => {
        expect(() => removeSessionStorageItem("missingKey")).not.toThrow();
      });
    });
  });

  //
  // 🧩 LOCAL STORAGE TESTS
  //
  describe("LocalStorage helpers", () => {
    describe("setLocalStorageItem", () => {
      it("sets the item in localStorage", () => {
        setLocalStorageItem("localKey", "localValue");
        expect(window.localStorage.getItem("localKey")).toBe("localValue");
      });
    });

    describe("getLocalStorageItem", () => {
      it("returns the item and does not remove it", () => {
        window.localStorage.setItem("localKey", "localValue");
        const result = getLocalStorageItem("localKey");
        expect(result).toBe("localValue");
        expect(window.localStorage.getItem("localKey")).toBe("localValue");
      });

      it("returns empty string if key does not exist", () => {
        const result = getLocalStorageItem("nonExistentKey");
        expect(result).toBe("");
      });
    });

    describe("removeLocalStorageItem", () => {
      it("removes the item from localStorage", () => {
        window.localStorage.setItem("localKey", "localValue");
        removeLocalStorageItem("localKey");
        expect(window.localStorage.getItem("localKey")).toBeNull();
      });

      it("does not throw when key is missing", () => {
        expect(() => removeLocalStorageItem("missingKey")).not.toThrow();
      });
    });
  });
});
