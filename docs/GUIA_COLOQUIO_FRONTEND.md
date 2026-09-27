# Guía del frontend y preparación para el coloquio

## 1. Qué se implementó

### Configuración y comunicación HTTP

La URL del backend se obtiene desde `VITE_API_URL`. Todas las solicitudes pasan por `apiRequest`, que:

- arma la URL completa;
- agrega `Content-Type` cuando corresponde;
- recupera el JWT de la sesión;
- envía `Authorization: Bearer <token>`;
- interpreta respuestas JSON, texto y respuestas vacías;
- transforma errores HTTP en un `ApiError` uniforme;
- avisa al contexto cuando la API responde `401`.

Cada recurso tiene su propio servicio. Las páginas no conocen detalles de `fetch`; solo llaman métodos como `citizenService.getAll()` o `incidentService.update()`.

### Autenticación y sesión

`AuthProvider` contiene la sesión, el usuario y el rol. El login puede realizarse como personal municipal mediante legajo o como Citizen mediante DNI.

Si “Recordarme” está seleccionado, la sesión se guarda en `localStorage`. En caso contrario se usa `sessionStorage`. Al recargar, el contexto recupera la sesión y comprueba `expiresAt`. Cuando el token vence o la API responde `401`, se cierra la sesión.

El Citizen con contraseña temporal es redirigido a `/change-password` antes de poder consultar sus incidencias.

### Autorización y rutas

`ProtectedRoute` comprueba dos cosas:

1. que exista una sesión;
2. que el rol esté incluido entre los roles permitidos.

Los operadores municipales comparten el layout principal. El módulo de operadores está dentro de una segunda protección exclusiva para `SysAdmin` y `OperatorElite`. El Citizen tiene rutas diferentes y nunca utiliza un DNI para solicitar información privada: consume endpoints `/me`.

La protección del frontend mejora la experiencia, pero no reemplaza `[Authorize]` ni las políticas del backend.

### Formularios y validaciones

Los formularios son controlados: cada campo obtiene su valor desde el estado y lo actualiza con `onChange`. Antes de enviar se validan DNI, legajo, email, teléfono, contraseña, campos obligatorios, descripción y fecha de incidencia.

Durante una solicitud los botones se deshabilitan. Los errores aparecen junto al campo o en una alerta general. Las bajas se confirman con un modal y nunca con `window.confirm`.

### ABM y pantallas

- Ciudadanos: listado, búsqueda, alta, detalle, edición, baja lógica y restablecimiento de contraseña.
- Áreas: listado, alta y edición mediante formulario modal, y baja lógica.
- Operadores: listado, alta, edición y baja lógica. `SysAdmin` aparece como cuenta protegida.
- Incidencias: listado, filtros, alta, detalle, edición, estado, dirección y baja lógica.
- Dashboard: calcula métricas y actividad reciente con datos reales.
- Citizen: consulta sus incidencias, filtra por estado, ve detalles y su perfil.

### Cancelación de solicitudes

`useApiRequest` crea un `AbortController`. Si comienza otra petición con el mismo hook, cancela la anterior. También cancela la petición al desmontarse el componente, evitando actualizar una pantalla que ya no existe.

## 2. Recorrido de un caso completo

Ejemplo: alta de una incidencia.

1. `IncidentFormPage` mantiene los valores del formulario.
2. `validateIncident` comprueba los datos.
3. La página llama `execute`, provisto por `useApiRequest`.
4. El hook entrega un `AbortSignal`.
5. `incidentService.create` delega en `apiRequest`.
6. `apiRequest` agrega el JWT y realiza el `POST`.
7. Si la API responde correctamente, React navega al detalle.
8. Si falla, el hook guarda el error y la pantalla muestra una alerta.

La dirección se verifica mediante `geographyService`. Si Georef falla en el backend, el formulario conserva la dirección manual y permite guardar con `locationVerified: false`.

## 3. Qué necesitás saber para rendir

### React

- Componentes y JSX.
- Props y composición de componentes.
- Estado con `useState`.
- Efectos con `useEffect` y sus dependencias.
- Memorización con `useMemo` y `useCallback`.
- Formularios controlados.
- Renderizado condicional y listas con `key`.
- Context para estado transversal.
- Custom hooks para reutilizar lógica.

### Navegación y permisos

- Diferencia entre ruta pública y protegida.
- Rutas dinámicas y `useParams`.
- Navegación programática con `useNavigate`.
- Rutas anidadas y `Outlet`.
- Diferencia entre autenticación y autorización.
- Por qué ocultar un botón no reemplaza la seguridad del backend.

### API y asincronía

- Métodos HTTP: GET, POST, PUT y DELETE.
- Códigos `200`, `201`, `204`, `400`, `401`, `403`, `404`, `409` y `500`.
- `async`, `await`, promesas y `try/catch`.
- `fetch`, headers y serialización JSON.
- JWT, claims, expiración y encabezado Bearer.
- CORS y por qué se configura en la API.
- `AbortController` y cancelación de solicitudes.
- Variables de entorno de Vite.

### Diseño y calidad

- Bootstrap responsive y breakpoints.
- Labels, foco, contraste y mensajes accesibles.
- Estados de carga, vacío, éxito y error.
- Separación entre páginas, servicios, hooks y componentes compartidos.
- ESLint, build de producción y flujo de Git.

## 4. Preguntas posibles del coloquio

**¿Por qué usaste Context y no Redux?**  
La aplicación necesita compartir principalmente la sesión y el rol. Context resuelve ese estado transversal sin sumar una dependencia que el tamaño del proyecto no justifica.

**¿Qué diferencia hay entre `localStorage` y `sessionStorage`?**  
`localStorage` persiste aunque se cierre el navegador; `sessionStorage` dura mientras permanezca abierta la pestaña. MuniTrack elige uno según “Recordarme”.

**¿Cómo se agrega el token a todas las peticiones?**  
El cliente HTTP central recupera la sesión y agrega el encabezado `Authorization`. Los servicios reutilizan ese cliente.

**¿Por qué existe `useApiRequest`?**  
Evita repetir manejo de carga, errores y cancelación en cada pantalla.

**¿Qué impide que OperatorBasic entre a operadores?**  
El router no admite su rol y lo envía a “Sin autorización”. Además, la API debe rechazar la petición con `403`.

**¿Cómo se protege al SysAdmin?**  
No se ofrece una opción para crear ese rol y su registro no tiene acciones de edición o baja. El backend debe aplicar la misma regla.

**¿Cómo se garantiza que un Citizen no vea incidencias ajenas?**  
El frontend llama `/api/citizens/me/incidents`; el backend obtiene el DNI desde el JWT y no acepta un DNI enviado por el cliente.

**¿Qué ocurre cuando vence el token?**  
El contexto programa el cierre según `expiresAt`. Si antes llega un `401`, el cliente HTTP también fuerza el cierre de sesión.

**¿Por qué las validaciones están también en el backend?**  
Las del frontend mejoran la experiencia, pero pueden evitarse manipulando el navegador. El backend es la autoridad final sobre los datos.

## 5. Guion de demostración

1. Iniciar sesión con cada rol y mostrar la navegación diferente.
2. Intentar abrir `/operators` con `OperatorBasic` y demostrar el `403`.
3. Crear y editar un ciudadano; mostrar validaciones inválidas.
4. Crear y editar un área.
5. Mostrar que `OperatorElite` administra operadores y que `SysAdmin` está protegido.
6. Crear una incidencia, validar su dirección y cambiar su estado.
7. Mostrar las métricas actualizadas del dashboard.
8. Iniciar como Citizen y comprobar que solo aparecen sus incidencias.
9. Recargar para demostrar persistencia de sesión.
10. Cerrar sesión e intentar acceder directamente a una ruta privada.

## 6. Dependencia pendiente

La interfaz está preparada para el contrato final. La prueba integral requiere que la API implemente los roles, endpoints, respuestas de autenticación, CORS y DTO en `camelCase` definidos en el plan. Hasta entonces pueden verificarse compilación, navegación pública, validaciones y protección de rutas sin sesión, pero no los ABM contra datos reales.
