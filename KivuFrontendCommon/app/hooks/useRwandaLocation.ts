import { useState, useEffect, useCallback } from "react";
import { RwandaLocationData } from "./types/types";
import { RWANDA_DATA_URL } from "./constants/constants";

export const useRwandaLocation = () => {
  const [locationData, setLocationData] = useState<RwandaLocationData>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  /**
   * Fetch all Rwanda location data
   */
  const fetchLocationData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(RWANDA_DATA_URL);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const json = await response.json();
      setLocationData(json);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Auto-load on mount
   */
  useEffect(() => {
    fetchLocationData();
  }, [fetchLocationData]);

  // --- Helper functions ---
  const getProvinces = useCallback((): string[] => {
    return Object.keys(locationData || {});
  }, [locationData]);

  const getDistrictByProvince = useCallback(
    (province: string): string[] => {
      try {
        return Object.keys(locationData[province] || {});
      } catch {
        return [];
      }
    },
    [locationData]
  );

  const getAllDistricts = useCallback((): string[] => {
    try {
      return Object.keys(locationData).reduce<string[]>(
        (districts, province) => {
          const provinceDistricts = Object.keys(locationData[province]);
          return [...districts, ...provinceDistricts];
        },
        []
      );
    } catch {
      return [];
    }
  }, [locationData]);

  const getSectors = useCallback(
    (province: string, district: string): string[] => {
      try {
        return Object.keys(locationData[province][district] || {});
      } catch {
        return [];
      }
    },
    [locationData]
  );

  const getCells = useCallback(
    (province: string, district: string, sector: string): string[] => {
      try {
        return Object.keys(locationData[province][district][sector] || {});
      } catch {
        return [];
      }
    },
    [locationData]
  );

  const getVillages = useCallback(
    (
      province: string,
      district: string,
      sector: string,
      cell: string
    ): string[] => {
      try {
        return locationData[province][district][sector][cell] || [];
      } catch {
        return [];
      }
    },
    [locationData]
  );

  return {
    loading,
    error,
    locationData,
    fetchLocationData,
    getProvinces,
    getDistrictByProvince,
    getAllDistricts,
    getSectors,
    getCells,
    getVillages
  };
};
