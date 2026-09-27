import { createCrudService } from "./apiClient";

export const incidentService = createCrudService("/api/incidents");
