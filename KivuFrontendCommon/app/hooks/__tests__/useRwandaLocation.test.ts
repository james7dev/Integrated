import { renderHook, act } from "@testing-library/react";
import { useRwandaLocation } from "../useRwandaLocation";
import { RWANDA_DATA_URL } from "../constants/constants";

const mockData = {
  Kigali: {
    Gasabo: {
      Kacyiru: {
        Cell1: ["Village1", "Village2"]
      }
    },
    Kicukiro: {}
  },
  Northern: {
    Musanze: {
      Muhoza: {
        Cyabararika: ["VillageA"]
      }
    }
  }
};

describe("useRwandaLocation", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("fetches location data successfully", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockData
    }) as jest.Mock;

    const { result } = renderHook(() => useRwandaLocation());

    // Wait for async fetch to finish
    await act(async () => {});

    expect(global.fetch).toHaveBeenCalledWith(RWANDA_DATA_URL);
    expect(result.current.locationData).toEqual(mockData);
    expect(result.current.error).toBeNull();
    expect(result.current.loading).toBe(false);
  });

  it("handles fetch error", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 500
    }) as jest.Mock;

    const { result } = renderHook(() => useRwandaLocation());

    await act(async () => {});

    expect(result.current.error).toBeInstanceOf(Error);
    expect(result.current.locationData).toEqual({});
  });

  it("provides helper functions", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockData
    }) as jest.Mock;

    const { result } = renderHook(() => useRwandaLocation());
    await act(async () => {});

    expect(result.current.getProvinces()).toEqual(["Kigali", "Northern"]);
    expect(result.current.getDistrictByProvince("Kigali")).toEqual([
      "Gasabo",
      "Kicukiro"
    ]);
    expect(result.current.getAllDistricts()).toContain("Gasabo");
    expect(result.current.getSectors("Kigali", "Gasabo")).toEqual(["Kacyiru"]);
    expect(result.current.getCells("Kigali", "Gasabo", "Kacyiru")).toEqual([
      "Cell1"
    ]);
    expect(
      result.current.getVillages("Kigali", "Gasabo", "Kacyiru", "Cell1")
    ).toEqual(["Village1", "Village2"]);
  });

  it("handles missing keys gracefully", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockData
    }) as jest.Mock;

    const { result } = renderHook(() => useRwandaLocation());
    await act(async () => {});

    expect(result.current.getDistrictByProvince("Unknown")).toEqual([]);
    expect(result.current.getSectors("Kigali", "Unknown")).toEqual([]);
    expect(result.current.getCells("Kigali", "Gasabo", "Unknown")).toEqual([]);
    expect(
      result.current.getVillages("Kigali", "Gasabo", "Kacyiru", "Unknown")
    ).toEqual([]);
  });
});
