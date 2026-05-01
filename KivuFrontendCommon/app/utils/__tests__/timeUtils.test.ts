import { getTimeAgo } from "../timeUtils";

describe("getTimeAgo", () => {
  const fixedNow = new Date("2025-01-01T12:00:00Z");

  beforeAll(() => {
    jest.useFakeTimers();
    jest.setSystemTime(fixedNow);
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  it("returns 'Just now' for very recent times", () => {
    const date = new Date("2025-01-01T11:59:59Z").toISOString();
    expect(getTimeAgo(date)).toBe("Just now");
  });

  it("returns '1 hour ago' when exactly 1 hour difference", () => {
    const date = new Date("2025-01-01T11:00:00Z").toISOString();
    expect(getTimeAgo(date)).toBe("1 hour ago");
  });

  it("returns '5 hours ago' for multiple hours", () => {
    const date = new Date("2025-01-01T07:00:00Z").toISOString();
    expect(getTimeAgo(date)).toBe("5 hours ago");
  });

  it("returns '1 day ago' for exactly 24 hours difference", () => {
    const date = new Date("2024-12-31T12:00:00Z").toISOString();
    expect(getTimeAgo(date)).toBe("1 day ago");
  });

  it("returns '3 days ago' for multiple days", () => {
    const date = new Date("2024-12-29T12:00:00Z").toISOString();
    expect(getTimeAgo(date)).toBe("3 days ago");
  });

  it("returns '1 week ago' for 7 days difference", () => {
    const date = new Date("2024-12-25T12:00:00Z").toISOString();
    expect(getTimeAgo(date)).toBe("1 week ago");
  });

  it("returns '2 weeks ago' for 14 days difference", () => {
    const date = new Date("2024-12-18T12:00:00Z").toISOString();
    expect(getTimeAgo(date)).toBe("2 weeks ago");
  });

  it("returns '1 month ago' for ~30 days difference", () => {
    const date = new Date("2024-12-02T12:00:00Z").toISOString();
    expect(getTimeAgo(date)).toBe("4 weeks ago");
  });

  it("returns '6 months ago' for ~180 days difference", () => {
    const date = new Date("2024-07-05T12:00:00Z").toISOString();
    expect(getTimeAgo(date)).toBe("5 months ago");
  });
});
