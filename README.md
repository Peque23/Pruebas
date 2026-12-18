# Portal escolar · San Cristóbal de la Alta Gracia

Primera versión funcional del sitio institucional y del portal escolar por roles.

## Ejecutar localmente

Requiere Node.js 18 o superior.

```powershell
node server.js
```

Luego abre [http://localhost:3000](http://localhost:3000).

## Cuentas de prueba

Todas usan la contraseña `Aula2026!`:

| Usuario | Rol |
| --- | --- |
| `estudiante` | Estudiante |
| `profesor` | Profesor |
| `padre` | Representante |
| `admin` | Administradora |

La autenticación está implementada con sesiones en cookie `HttpOnly`, contraseñas almacenadas como hashes `scrypt`, respuestas genéricas de error y un límite básico de intentos por IP. La información es demostrativa y vive en memoria; para producción se debe conectar a una base de datos, HTTPS, recuperación de contraseña, MFA y un sistema real de usuarios.

