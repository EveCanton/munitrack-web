export const isRequired = (value) => String(value ?? "").trim().length > 0;
export const isValidDni = (value) => /^\d{7,8}$/.test(String(value).trim());
export const isValidLegajo = (value) => /^\d+$/.test(String(value).trim());  //legajo solo con números
export const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim());
export const isValidPhone = (value) => String(value ?? "").trim().length >= 6;
export const isValidPassword = (value) => String(value ?? "").length >= 8;

export const validateCitizen = (values) => {
  const errors = {};
  if (!isRequired(values.name)) errors.name = "El nombre es obligatorio.";
  if (!isRequired(values.lastName)) errors.lastName = "El apellido es obligatorio.";
  if (!isValidDni(values.dni)) errors.dni = "El DNI debe tener 7 u 8 dígitos.";
  if (!isValidEmail(values.email)) errors.email = "Ingresá un email válido.";
  if (!isValidPhone(values.phone)) errors.phone = "El teléfono es obligatorio.";
  if (!isRequired(values.address)) errors.address = "La dirección es obligatoria.";
  return errors;
};

export const validateOperator = (values) => {
  const errors = {};
  if (!isRequired(values.name)) errors.name = "El nombre es obligatorio.";
  if (!isRequired(values.lastName)) errors.lastName = "El apellido es obligatorio.";
  if (!isValidDni(values.dni)) errors.dni = "El DNI debe tener 7 u 8 dígitos.";
  if (!isValidEmail(values.email)) errors.email = "Ingresá un email válido.";
  if (!isValidPhone(values.phone)) errors.phone = "El teléfono es obligatorio.";
  if (!isRequired(values.nLegajo)) errors.nLegajo = "El legajo es obligatorio.";
  else if (!isValidLegajo(values.nLegajo)) errors.nLegajo = "El legajo debe ser numérico.";
  if (!values.id && !isValidPassword(values.password)) {
    errors.password = "La contraseña debe tener al menos 8 caracteres.";
  }
  if (!isRequired(values.role)) errors.role = "Seleccioná un rol.";
  return errors;
};

export const validateArea = (values) => {
  const errors = {};
  if (!isRequired(values.name)) errors.name = "El nombre del área es obligatorio.";
  return errors;
};

export const validateIncident = (values) => {
  const errors = {};
  if (!isRequired(values.citizenDni)) errors.citizenDni = "Seleccioná un ciudadano.";
  if (!isRequired(values.operatorNLegajo)) errors.operatorNLegajo = "Seleccioná un operador.";
  if (!isRequired(values.areaId)) errors.areaId = "Seleccioná un área.";
  if (!isRequired(values.type)) errors.type = "Seleccioná un tipo.";
  if (!isRequired(values.date)) errors.date = "La fecha es obligatoria.";
  if (values.date && new Date(`${values.date}T00:00:00`) > new Date()) {
    errors.date = "La fecha no puede ser posterior a hoy.";
  }
  const description = String(values.description ?? "").trim();
  if (description.length < 10 || description.length > 1000) {
    errors.description = "La descripción debe tener entre 10 y 1000 caracteres.";
  }
  if (!isRequired(values.address)) errors.address = "La dirección es obligatoria.";
  else if (!values.locationVerified) errors.address = "Validá la dirección antes de guardar la incidencia.";
  return errors;
};
