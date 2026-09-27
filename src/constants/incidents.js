export const INCIDENT_TYPES = [
  { value: "Sheet", label: "Chapas" },
  { value: "FoodBag", label: "Bolsón" },
  { value: "Complaint", label: "Reclamo" },
  { value: "Driverslicense", label: "Licencia de conducir" },
  { value: "Procedure", label: "Trámite" },
  { value: "Others", label: "Otro" },
];

export const INCIDENT_STATES = [
  { value: "Started", label: "Iniciada" },
  { value: "InProgress", label: "En proceso" },
  { value: "Done", label: "Finalizada" },
];

export const getIncidentTypeLabel = (type) =>
  INCIDENT_TYPES.find((item) => item.value === type)?.label || type || "—";
