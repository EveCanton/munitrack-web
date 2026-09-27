export const ciudadanosIniciales = [
  {
    nombre: "Juan",
    apellido: "Pérez",
    dni: "12345678",
    correoElectronico: "juan.perez@email.com",
    celular: "+54 9 341 1234567",
    incidencias: [
      {
        id: 1,
        fechaIngreso: "2025-08-29",
        tipo: "Luz",
        estado: "Started",
        observacion: "Falla intermitente",
        area: "Mantenimiento",
        operador: "Pedro",
        acciones: "Revisar instalación"
      },
      {
        id: 2,
        fechaIngreso: "2025-08-28",
        tipo: "Agua",
        estado: "InProgress",
        observacion: "Baja presión",
        area: "Servicios",
        operador: "María",
        acciones: "Enviar técnico"
      }
    ]
  },
  {
    nombre: "María",
    apellido: "Gómez",
    dni: "87654321",
    correoElectronico: "maria.gomez@email.com",
    celular: "+54 9 341 7654321",
    incidencias: [
      {
        id: 3,
        fechaIngreso: "2025-08-27",
        tipo: "Calles",
        estado: "Done",
        observacion: "Bache reparado",
        area: "Obras",
        operador: "Carlos",
        acciones: "Cerrar incidencia"
      }
    ]
  }
];

export const operadoresIniciales = [
  { nLegajo: "1111", password: "admin", nombre: "Evelyn", apellido: "", dni: "", correoElectronico: "", celular: "", cargo: "Administrador" },
  { nLegajo: "1002", password: "admin123", nombre: "Luis", apellido: "", dni: "", correoElectronico: "", celular: "", cargo: "Supervisor" },
  { nLegajo: "1003", password: "soporte456", nombre: "Ana", apellido: "", dni: "", correoElectronico: "", celular: "", cargo: "Operador" },
];

export const areasIniciales = [
  {
    id: 1,
    titulo: "Género",
    desc: "Espacio de articulación para promover la igualdad de oportunidades y el acompañamiento en políticas de género.",
    icono: "FaUsers",
    color: "#e74c3c",
  },
  {
    id: 2,
    titulo: "Desarrollo Social",
    desc: "Mesa orientada a coordinar programas de asistencia y fortalecimiento comunitario.",
    icono: "FaHandsHelping",
    color: "#27ae60",
  },
  {
    id: 3,
    titulo: "Mesa de trabajo San Fernando",
    desc: "Grupo local que aborda problemáticas barriales y proyectos de integración social en San Fernando.",
    icono: "FaHome",
    color: "#2980b9",
  },
  {
    id: 4,
    titulo: "Básica Centro",
    desc: "Equipo de trabajo que impulsa actividades educativas y comunitarias en la zona céntrica.",
    icono: "FaBook",
    color: "#8e44ad",
  },
  {
    id: 5,
    titulo: "Básica Martín Fierro",
    desc: "Mesa enfocada en proyectos sociales y culturales para la comunidad de Martín Fierro.",
    icono: "FaGlobe",
    color: "#f39c12",
  },
];
