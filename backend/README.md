# Backend · AI Fitness Planner

Backend profesional con Node.js, Express y Prisma + SQLite.

## Arquitectura

- `controllers`: capa HTTP
- `routes`: rutas del API
- `prisma`: esquema y base de datos con Prisma
- `services`: lógica de negocio
- `config`: configuración de entorno y base de datos
- `middlewares`: manejo de errores y utilidades compartidas

## Puesta en marcha

1. Copia `.env.example` a `.env`
2. Configura `DATABASE_URL`
3. Instala dependencias con `npm install`
4. Ejecuta `npx prisma generate`
5. Ejecuta `npx prisma db push`
6. Inicia con `npm run dev`

## Base de datos local

Por defecto el backend usa SQLite local con Prisma:

- `file:./prisma/dev.db`

No necesitas MongoDB para desarrollar.

## Modo demo

Si quieres mantener respuestas mock para IA, activa en `.env`:

- `DEMO_MODE=true`

En ese modo, chat y generación de planes pueden caer a respuestas mock si no hay proveedor configurado.

## Configuración recomendada: OpenRouter

Si vas a usar OpenRouter, en `backend/.env` configura:

```env
AI_PROVIDER=openrouter
OPENROUTER_API_KEY=tu_api_key_real
OPENROUTER_MODEL=openai/gpt-4o-mini
DEMO_MODE=false
```

Notas:

- `OPENROUTER_API_KEY` es la credencial principal para chat y generación de planes
- `DEMO_MODE=false` es obligatorio para usar IA real
- `OPENAI_API_KEY` puede quedar vacío si no usarás OpenAI directo

## Configuración alternativa: Cloudflare AI

Si prefieres Cloudflare AI, usa:

```env
AI_PROVIDER=cloudflare
CLOUDFLARE_API_TOKEN=tu_token_real
CLOUDFLARE_ACCOUNT_ID=tu_account_id
CLOUDFLARE_MODEL=@cf/meta/llama-3.1-8b-instruct
DEMO_MODE=false
```

## Endpoints

### Health

- `GET /api/health`

### Generate Plan

- `POST /api/generate-plan`

### Chat

- `POST /api/chat`

### Plans

- `GET /api/plans`
- `GET /api/plans/:id`
- `POST /api/plans`

### Body esperado para crear un plan

```json
{
  "weight": 78.5,
  "height": 175,
  "age": 29,
  "goal": "lose-fat",
  "level": "intermediate"
}
```

### Respuesta esperada de `/api/generate-plan`

```json
{
  "success": true,
  "data": {
    "planName": "Plan IA · pérdida de grasa",
    "summary": "Plan generado por IA...",
    "recommendations": ["..."],
    "weeklyRoutine": [{ "title": "...", "subtitle": "...", "details": ["..."] }],
    "diet": [{ "title": "...", "subtitle": "...", "details": ["..."] }]
  }
}
```

## Buenas prácticas aplicadas

- Separación por capas
- Configuración por entorno
- Manejo centralizado de errores
- Validación básica en controladores
- Lógica de negocio aislada en servicios
- Modelado con Mongoose
- Health check para observabilidad inicial

## Variables de IA soportadas

- `AI_PROVIDER` (`openrouter`, `cloudflare`, `openai`)
- `OPENROUTER_API_KEY`
- `OPENROUTER_MODEL`
- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`
- `CLOUDFLARE_MODEL`
- `OPENAI_API_KEY`
- `OPENAI_MODEL`
