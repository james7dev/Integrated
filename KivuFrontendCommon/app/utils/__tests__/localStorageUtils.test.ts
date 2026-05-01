import { LOCAL_STORAGE_KEYS } from "../../enums/localStorage";
import {
  setLocalStorageElement,
  getLocalStorageElement
} from "../localStorageUtils";

describe("localStorageUtils", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  describe("setLocalStorageElement", () => {
    it("should set item with provided value", () => {
      setLocalStorageElement(LOCAL_STORAGE_KEYS.ACCESS_TOKEN, "my-token");
      expect(window.localStorage.getItem(LOCAL_STORAGE_KEYS.ACCESS_TOKEN)).toBe(
        "my-token"
      );
    });

    it("should use UNKNOWN as default when value is undefined", () => {
      setLocalStorageElement(LOCAL_STORAGE_KEYS.TOKEN, undefined);
      expect(window.localStorage.getItem(LOCAL_STORAGE_KEYS.TOKEN)).toBe(
        "UNKNOWN"
      );
    });

    it("should use UNKNOWN when value is empty string", () => {
      setLocalStorageElement(LOCAL_STORAGE_KEYS.TOKEN, "");
      expect(window.localStorage.getItem(LOCAL_STORAGE_KEYS.TOKEN)).toBe(
        "UNKNOWN"
      );
    });
  });

  describe("getLocalStorageElement", () => {
    it("should return stored value", () => {
      window.localStorage.setItem(
        LOCAL_STORAGE_KEYS.ACCESS_TOKEN,
        "test-token"
      );
      expect(getLocalStorageElement(LOCAL_STORAGE_KEYS.ACCESS_TOKEN)).toBe(
        "test-token"
      );
    });

    it("should return empty string for non-existent key", () => {
      expect(getLocalStorageElement(LOCAL_STORAGE_KEYS.REFRESH_TOKEN)).toBe("");
    });
  });
});
