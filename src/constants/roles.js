export const ROLES = Object.freeze({
  SYS_ADMIN: "SysAdmin",
  OPERATOR_ELITE: "OperatorElite",
  OPERATOR_BASIC: "OperatorBasic",
  CITIZEN: "Citizen",
});

//roles disponibles
//Object.freeze() evita que se modifique el objeto después de crearlo.

export const MUNICIPAL_ROLES = [
  ROLES.SYS_ADMIN,
  ROLES.OPERATOR_ELITE,
  ROLES.OPERATOR_BASIC,
];

export const OPERATOR_MANAGER_ROLES = [
  ROLES.SYS_ADMIN,
  ROLES.OPERATOR_ELITE,
];

export const ROLE_LABELS = Object.freeze({
  [ROLES.SYS_ADMIN]: "Administrador del sistema",
  [ROLES.OPERATOR_ELITE]: "Operador elite",
  [ROLES.OPERATOR_BASIC]: "Operador básico",
  [ROLES.CITIZEN]: "Ciudadano",
  //nombre que muestra en la interfaz
});
