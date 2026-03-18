# AI-Fit

Aplicación full-stack construida con React + Vite + Tailwind CSS en frontend, y Node.js + Express + Prisma + SQLite en backend.

## Stack

### Frontend

- React 19
- Vite 7
- Tailwind CSS 4
- React Router
- Zustand
- Recharts
- TypeScript

### Backend

- Node.js
- Express
- Prisma
- SQLite
- dotenv
- cors

## Estructura

### Frontend

- `src/components`: layout, navegación y UI reutilizable
- `src/pages`: vistas principales
- `src/hooks`: hooks personalizados
- `src/services`: servicios del frontend
- `src/store`: estado global con Zustand

### Backend

- `backend/src/controllers`: controladores HTTP
- `backend/src/routes`: definición de rutas
- `backend/src/models`: modelos
- `backend/src/services`: lógica de negocio
- `backend/src/config`: entorno y conexión a base de datos
- `backend/src/middlewares`: middlewares reutilizables
- `backend/prisma`: schema y configuración de Prisma

## Scripts

### Frontend

- `npm run dev`: entorno de desarrollo frontend
- `npm run dev:frontend`: arranca solo el frontend
- `npm run dev:backend`: arranca solo el backend desde la raíz
- `npm run dev:full`: arranca frontend + backend en paralelo desde la raíz
- `npm run build`: compilación de producción frontend
- `npm run preview`: preview local del build frontend

### Backend

Desde la carpeta `backend`:

- `npm run dev`: servidor backend con recarga automática
- `npm start`: ejecución estándar del backend

## Desarrollo full-stack

Con el archivo `backend/.env` ya creado, puedes levantar toda la app desde la raíz con:

```zsh
npm install
npm run dev:full
```

Esto inicia:

- frontend Vite en `http://localhost:5173`
- backend Express en `http://localhost:4000`

La app frontend ya tiene proxy para `/api`, así que chat, generación de plan y dashboard usarán el backend local automáticamente durante desarrollo.

## Variables de entorno backend

Copia `backend/.env.example` a `backend/.env` y define tus valores reales:

- `PORT`
- `DATABASE_URL`
- `CLIENT_URL`
- `NODE_ENV`
- `AI_PROVIDER`
- `OPENROUTER_API_KEY`
- `OPENROUTER_MODEL`
- `OPENAI_API_KEY`
- `OPENAI_MODEL`
- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`
- `CLOUDFLARE_MODEL`
- `DEMO_MODE`

### Modo demo recomendado para desarrollo local

Si no tienes OpenRouter/OpenAI/Cloudflare configurados todavía, usa:

```env
DEMO_MODE=true
OPENROUTER_API_KEY=
```

Así el backend:

- no intentará llamar a proveedores externos
- responderá el chat con fallback demo sin error 500

## Endpoints iniciales

- `GET /api/health`
- `POST /api/chat`
- `POST /api/generate-plan`
- `GET /api/plans`
- `GET /api/plans/:id`
- `POST /api/plans`
