import { apiRequest } from "./apiClient";

export const geographyService = {
  normalizeAddress: (address, { signal } = {}) => {
    const params = new URLSearchParams({ address });
    return apiRequest(`/api/geography/normalize-address?${params}`, { signal });
  },
};
