export const getLocalToday = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};
//getLocalToday devuelve la fecha de hoy según la hora local en formato AAAA-MM-DD, como 2026-12-12.
//Suma 1 al mes porque JavaScript los cuenta desde 0, y padStart agrega un cero si el mes o el día tienen un solo dígito.