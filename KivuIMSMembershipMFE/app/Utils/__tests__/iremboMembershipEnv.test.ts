import {
  getIremboPublicKey,
  isIremboMembershipCheckoutEnabled,
} from "../iremboMembershipEnv";

describe("iremboMembershipEnv", () => {
  const enabledKey = "REACT_APP_IREMBOPAY_ENABLED";
  let originalEnabled: string | undefined;

  beforeEach(() => {
    originalEnabled = process.env[enabledKey];
  });

  afterEach(() => {
    if (originalEnabled === undefined) {
      delete process.env[enabledKey];
    } else {
      process.env[enabledKey] = originalEnabled;
    }
  });

  describe("isIremboMembershipCheckoutEnabled", () => {
    it("returns false when unset", () => {
      delete process.env[enabledKey];
      expect(isIremboMembershipCheckoutEnabled()).toBe(false);
    });

    it("returns false for non-true strings", () => {
      process.env[enabledKey] = "false";
      expect(isIremboMembershipCheckoutEnabled()).toBe(false);
    });

    it("returns true only when exactly true", () => {
      process.env[enabledKey] = "true";
      expect(isIremboMembershipCheckoutEnabled()).toBe(true);
    });
  });

  describe("getIremboPublicKey", () => {
    const pkKey = "REACT_APP_IREMBOPAY_PUBLIC_KEY";
    let originalPk: string | undefined;

    beforeEach(() => {
      originalPk = process.env[pkKey];
    });

    afterEach(() => {
      if (originalPk === undefined) {
        delete process.env[pkKey];
      } else {
        process.env[pkKey] = originalPk;
      }
    });

    it("returns trimmed key when set", () => {
      process.env[pkKey] = "  pk-value  ";
      expect(getIremboPublicKey()).toBe("pk-value");
    });

    it("returns empty string when unset", () => {
      delete process.env[pkKey];
      expect(getIremboPublicKey()).toBe("");
    });
  });
});
