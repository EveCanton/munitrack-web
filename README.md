# MuniTrack Web

Frontend web de MuniTrack para la gestión municipal de ciudadanos, áreas, operadores e incidencias.

## Tecnologías

- React 19 y Vite.
- React Router 6.
- Bootstrap y React Bootstrap.
- Context y custom hooks.
- `fetch`, sin Axios ni administradores externos de estado o formularios.

## Puesta en marcha

1. Copiar `.env.example` como `.env.local`.
2. Configurar `VITE_API_URL` con la URL de MuniTrack API.
3. Instalar dependencias con `npm install`.
4. Iniciar con `npm run dev`.

Comandos de verificación:

```bash
npm run lint
npm run build
```

## Roles

- `SysAdmin`: acceso total; su cuenta está protegida y no se administra desde la web.
- `OperatorElite`: administra ciudadanos, áreas, incidencias y operadores Elite/Basic.
- `OperatorBasic`: administra ciudadanos, áreas e incidencias; no accede a operadores.
- `Citizen`: consulta exclusivamente sus datos e incidencias.

## Arquitectura frontend

```text
Componente o página React
  → useApiRequest
  → servicio del recurso
  → apiRequest
  → MuniTrack API
  → estado visual de carga, éxito o error
```

Los componentes originales están agrupados por funcionalidad en `src/components/auth`,
`src/components/citizens`, `src/components/areas`, `src/components/incidents` y
`src/components/operators`. Los componentes compartidos permanecen en
`src/components/shared`. Las páginas de `src/pages` cubren las pantallas
complementarias y los formularios de edición.

`AuthContext` conserva la sesión, usuario y rol. `ProtectedRoute` controla el acceso visual a las rutas, mientras que la autorización definitiva debe aplicarse también en la API.

## Contrato de autenticación esperado

```json
{
  "accessToken": "...",
  "expiresAt": "2026-09-26T18:00:00Z",
  "mustChangePassword": false,
  "user": {
    "id": "459850",
    "displayName": "Nombre Apellido",
    "role": "OperatorElite"
  }
}
```

La implementación completa y la preparación para la defensa están documentadas en [docs/GUIA_COLOQUIO_FRONTEND.md](docs/GUIA_COLOQUIO_FRONTEND.md).
