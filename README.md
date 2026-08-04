# Gestión de Flotilla

Sistema web para la administración de mantenimiento vehicular, seguros y control de flotillas de transporte. Permite registrar vehículos, llevar un historial de mantenimientos, gestionar pólizas de seguro y recibir alertas automáticas cuando un servicio o seguro está próximo a vencer.

---

## Para qué sirve

- **Control de vehículos** — registro de marca, modelo, año, kilometraje, número económico, VIN, color y tipo de combustible.
- **Historial de mantenimientos** — registro de servicios realizados con categoría, taller, costo, refacciones, fecha y próximo servicio programado.
- **Gestión de seguros** — aseguradora, póliza, tipo de cobertura, fechas de vigencia, costo y contacto del agente.
- **Panel de alertas** — notificaciones automáticas de seguros vencidos, próximos a vencer (≤ 30 días) y mantenimientos programados.
- **Estadísticas** — gasto del mes, gasto anual y resumen general de la flotilla.
- **Gestión de usuarios** — roles administrador / usuario con acceso diferenciado a la información.

---

## Arquitectura

```
fleet-maintenance/
├── backend/              # API REST — Node.js + Express
│   ├── src/
│   │   ├── controllers/  # Lógica de negocio (auth, vehicles, maintenance, users, dashboard)
│   │   ├── routes/       # Endpoints HTTP
│   │   ├── middleware/   # Autenticación JWT y verificación de rol
│   │   └── server.js     # Punto de entrada
│   └── prisma/
│       ├── schema.prisma # Modelos de datos (User, Vehicle, Maintenance)
│       └── migrations/   # Historial de migraciones SQL
│
└── frontend/             # SPA — React + Vite
    └── src/
        ├── pages/        # Login, Dashboard, Vehicles, Maintenance, Users, Profile
        ├── components/   # Navbar, Toast, ConfirmModal, StatusBadge, EmptyState, PageHeader
        ├── context/      # AuthContext — sesión y token JWT
        └── services/     # Cliente HTTP Axios
```

### Stack tecnológico

| Capa | Tecnología |
|---|---|
| Frontend | React 18, React Router 7, Vite 5, Lucide React |
| Backend | Node.js (ESM), Express 4 |
| ORM | Prisma Client 5 |
| Base de datos | MySQL 8.4 |
| Autenticación | JWT (jsonwebtoken) + bcrypt |
| HTTP Client | Axios |

### Flujo de autenticación

```
Cliente → POST /api/auth/login → JWT (24h) → Authorization: Bearer <token>
                                           → Decodificación en middleware → req.user
```

### Roles y permisos

| Acción | Usuario | Administrador |
|---|---|---|
| Ver sus vehículos | ✅ | ✅ (todos) |
| Registrar vehículos / mantenimientos | ✅ | ✅ |
| Ver / gestionar usuarios | ❌ | ✅ |
| Dashboard global | Solo lo propio | Todo |

---

## Alcance

| Módulo | Descripción |
|---|---|
| Dashboard | Estadísticas en tiempo real, alertas de seguro y mantenimiento |
| Vehículos | CRUD completo + datos de seguro + filtros por estado |
| Mantenimientos | CRUD completo + categorías + exportación CSV |
| Usuarios | CRUD + activar/desactivar (baja lógica) |
| Perfil | Editar datos personales + cambiar contraseña |

**Fuera de alcance:** notificaciones por correo electrónico, carga de imágenes de vehículos, módulo de reportes PDF, integración con GPS o telemetría.

---

## Requisitos

- **Node.js** ≥ 18
- **MySQL 8.x** corriendo en `127.0.0.1:3307`
- **npm** ≥ 8
- macOS con Homebrew (configuración por defecto)

---

## Instalación

```bash
# 1. Clonar el repositorio
git clone <url-del-repositorio>
cd fleet-maintenance

# 2. Dar permisos a los scripts
chmod +x install.sh start.sh

# 3. Instalar dependencias (backend y frontend)
./install.sh

# 4. Configurar la base de datos
#    Editar backend/.env con las credenciales de MySQL:
#    DATABASE_URL="mysql://usuario:contraseña@127.0.0.1:3307/mantenimiento"

# 5. Aplicar migraciones (primera vez)
cd backend
npx prisma migrate deploy
npx prisma generate
cd ..

# 6. Iniciar la aplicación
./start.sh
```

### Variables de entorno — `backend/.env`

```env
DATABASE_URL="mysql://usuario:contraseña@127.0.0.1:3307/mantenimiento"
JWT_SECRET="tu_clave_secreta_aqui"
PORT=3001
```

---

## Iniciar en desarrollo

```bash
./start.sh
```

| Servicio | URL |
|---|---|
| Frontend | http://localhost:5173 (o 5174 si el puerto está ocupado) |
| Backend API | http://localhost:3001 |
| API Root | http://localhost:3001/ — lista todos los endpoints |

---

## Endpoints principales de la API

```
POST   /api/auth/login              Iniciar sesión
POST   /api/auth/register           Crear cuenta

GET    /api/dashboard/stats         Estadísticas generales

GET    /api/vehicles                Listar vehículos
POST   /api/vehicles                Crear vehículo
PUT    /api/vehicles/:id            Actualizar vehículo
DELETE /api/vehicles/:id            Eliminar vehículo

GET    /api/maintenance             Listar mantenimientos
POST   /api/maintenance             Registrar mantenimiento
PUT    /api/maintenance/:id         Actualizar mantenimiento
DELETE /api/maintenance/:id         Eliminar mantenimiento

GET    /api/users                   Listar usuarios (admin)
POST   /api/users                   Crear usuario (admin)
PUT    /api/users/:id               Actualizar usuario
PUT    /api/users/:id/password      Cambiar contraseña
```

---

## Primer acceso

Al registrar el primer usuario del sistema, se le asigna automáticamente el rol de **administrador**. Los usuarios siguientes serán creados con rol **usuario** por defecto.
