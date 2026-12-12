export const asList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.items)) return response.items;
  if (Array.isArray(response?.data)) return response.data;
  return [];
};
//devuelve una lista. Acepta una respuesta que ya sea un array o busca el array
//  en items o data; si no encuentra uno, devuelve [].

export const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("es-AR", { dateStyle: "short" }).format(date);
};
//convierte una fecha a formato corto argentino. Si falta, muestra —; si no puede interpretarla, devuelve el valor original.

export const fullName = (person) =>
  [person?.name, person?.lastName].filter(Boolean).join(" ") || "—";
//une nombre y apellido de una persona sino muestra _