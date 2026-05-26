# SDW — Security · Driver · Waves
### Panel de Control para Monitorización de Tráfico en Tiempo Real — Carretera A-5

---

## ¿Qué es SDW?

**SDW (Security · Driver · Waves)** es un panel de control profesional orientado a gerentes y administradores de tráfico. Permite monitorizar en tiempo real el estado de la carretera **A-5** (Madrid), integrando datos de:

- 🚗 **TomTom Traffic API** — Volumen de vehículos, velocidad media e incidencias activas.
- 🌤 **OpenWeatherMap API** — Condiciones meteorológicas del tramo.
- 🔐 **Autenticación JWT** — Acceso restringido mediante token Bearer.

El frontend consume el backend Node.js/Express que corre en `http://localhost:3000` con MongoDB Atlas como base de datos.

---

## Tecnologías utilizadas

| Tecnología         | Versión | Propósito                                      |
|--------------------|---------|------------------------------------------------|
| **React**          | 19.x    | Librería de UI (componentes + hooks)           |
| **Vite**           | 8.x     | Bundler ultrarrápido para desarrollo           |
| **Tailwind CSS**   | 3.x     | Estilos utilitarios (design system corporativo)|
| **React Router**   | 7.x     | Enrutamiento SPA (`/login`, `/dashboard`)      |
| **Axios**          | 1.x     | Cliente HTTP + interceptor JWT automático      |
| **lucide-react**   | latest  | Iconografía SVG profesional                    |

---

## Estructura de carpetas

```
sdw-frontend/
├── public/
└── src/
    ├── assets/
    │   └── SWD-logo.png          # Logotipo corporativo
    ├── components/
    │   ├── Navbar.jsx             # Barra de navegación superior (logo + usuario)
    │   ├── TrafficStatsCard.jsx   # Tarjeta: volumen, velocidad media, estado
    │   ├── WeatherCard.jsx        # Tarjeta: temperatura, humedad, viento
    │   └── IncidentList.jsx       # Lista de incidencias activas (accidente/obras)
    ├── pages/
    │   ├── LoginPage.jsx          # Vista de autenticación con Axios + JWT
    │   └── DashboardPage.jsx      # Panel principal con grid de datos
    ├── services/
    │   └── api.js                 # Instancia Axios + interceptor Bearer token
    ├── App.jsx                    # Enrutador con rutas protegidas y públicas
    ├── main.jsx                   # Punto de entrada React
    └── index.css                  # Directivas Tailwind CSS
```

---

## Requisitos previos

- **Node.js** v18 o superior
- **npm** v9 o superior
- El backend SDW corriendo en `http://localhost:3000`

---

## Instalación y arranque

### 1. Instalar dependencias

```bash
npm install
```

> ℹ️ `lucide-react` ya está incluido como dependencia del proyecto.

### 2. Iniciar el servidor de desarrollo

```bash
npm run dev
```

La aplicación estará disponible en: **http://localhost:5173**

### 3. Compilar para producción (opcional)

```bash
npm run build
```

Los archivos optimizados se generarán en la carpeta `dist/`.

---

## Endpoints del backend consumidos

| Método | Endpoint         | Auth | Descripción                                      |
|--------|------------------|------|--------------------------------------------------|
| POST   | `/api/auth/login`| ❌   | Login. Devuelve `{ token, user }`                |
| GET    | `/api/roads`     | ✅   | Listado de carreteras (A-5)                      |
| POST   | `/api/sessions`  | ✅   | Reporte fusionado: clima + tráfico + incidentes  |

El token JWT se inyecta automáticamente en cada petición protegida mediante el interceptor de Axios configurado en `src/services/api.js`.

---

## Flujo de autenticación

```
[LoginPage] → POST /api/auth/login
           → Guarda token en localStorage ("sdw_token")
           → Redirige a /dashboard

[ProtectedRoute] → Lee "sdw_token" de localStorage
                → Si no existe → redirige a /login

[Interceptor Axios] → Lee "sdw_token" y lo adjunta como
                   → Authorization: Bearer <token>
                   → Si recibe 401 → limpia localStorage y redirige a /login
```

---

## Componentes principales

### `<Navbar />`
Barra superior azul corporativa con:
- Logotipo SDW alineado a la izquierda
- Indicador de estado en vivo (ping animado)
- Nombre del usuario autenticado + botón de cierre de sesión

### `<TrafficStatsCard />`
Muestra el estado del tráfico con:
- Badge semántico (Verde / Amarillo / Rojo)
- Volumen de vehículos por hora
- Velocidad media en km/h
- Contador de incidentes activos

### `<WeatherCard />`
Muestra condiciones meteorológicas con:
- Gradiente dinámico según el código de condición
- Temperatura, sensación térmica, humedad, viento y visibilidad
- Banner de impacto en conducción

### `<IncidentList />`
Lista de incidencias con codificación semántica:
- 🔴 **Accidentes** — borde rojo
- 🟡 **Obras** — borde amarillo
- 🟠 **Congestiones** — borde naranja

---

## Variables de entorno (opcional)

Si necesitas parametrizar la URL del backend, crea un archivo `.env` en la raíz:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

Y actualiza `src/services/api.js`:

```js
baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
```

---

## Licencia

Proyecto académico — Trabajo de Fin de Grado (TFG). Uso interno y educativo.

---

> Desarrollado con ❤️ como parte del TFG · SDW — Security · Driver · Waves
