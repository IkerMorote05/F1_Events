# F1 Events

## Objetivo

F1 Events es una aplicación web para consultar y administrar datos relacionados con Fórmula 1: pilotos, escuderías, circuitos, carreras, clasificación, entradas y ubicaciones. También incluye autenticación con roles, una tienda/catálogo de entradas y un asistente con IA basado en Groq.

Este proyecto tiene carácter escolar y sin ánimo de lucro. Ha sido realizado por un estudiante de segundo curso del ciclo formativo de Desarrollo de Aplicaciones Multiplataforma (2º DAM).

El proyecto está dividido en cuatro aplicaciones que pueden ejecutarse de forma independiente:

- `frontend`: interfaz web React.
- `api-gateway`: punto de entrada HTTP hacia las APIs principal y de IA.
- `backend`: API REST principal y persistencia MongoDB.
- `backend-IA`: servicio de agentes y asistencia mediante Groq.

## Arquitectura

```text
Navegador
   |
   | /api/main/*  /api/ai/*
   v
API Gateway (puerto 3000)
   |                         |
   | MAIN_API               | AI_API
   v                         v
Backend principal          Backend IA
puerto 3001                puerto 3002
   |
   v
MongoDB
```

La configuración local existente usa los siguientes puertos:

| Componente | Dirección |
| --- | --- |
| Frontend (Vite) | `http://localhost:4200` |
| API Gateway | `http://localhost:3000` |
| Backend principal | `http://localhost:3001` |
| Backend IA | `http://localhost:3002` |
| MongoDB | `mongodb://127.0.0.1:27017/f1_db` |

### Flujo de las peticiones

- El frontend obtiene la URL del gateway con `VITE_API_GATEWAY_URL`; si no existe, usa `http://localhost:3000`.
- Las llamadas principales usan `<gateway>/api/main`.
- Las llamadas de IA usan `<gateway>/api/ai`.
- El gateway reenvía `/api/main/...` a `MAIN_API` conservando el prefijo como `/api/...`.
- El gateway reenvía `/api/ai/...` a `AI_API` conservando el prefijo como `/api/...`.

Ejemplos:

- `<gateway>/api/main/auth/login` -> backend principal `POST /api/auth/login`.
- `<gateway>/api/ai/chat` -> backend IA `POST /api/chat`.
- `<gateway>/api/ai/agents` -> backend IA `GET /api/agents`.
- `<gateway>/api/ai/circuits/<id>/visualize` -> backend IA `POST /api/circuits/<id>/visualize`.

## Componentes del proyecto

### Backend principal

API REST construida con Express y MongoDB/Mongoose. Sigue una separación en:

```text
backend/src/
├── config/       Servidor y configuración de Swagger
├── controllers/  Gestión de solicitudes HTTP
├── middleware/   Autenticación, autorización y validación
├── models/       Esquemas Mongoose
├── repositories/ Acceso y operaciones sobre datos
├── routes/       Definición de rutas
├── services/     Lógica de negocio
├── utils/        Errores, JWT, contraseñas y utilidades
├── validators/   Esquemas Zod
├── seeders/      Datos iniciales
└── migrate-existing-data.js
```

Permite administrar usuarios, perfiles, roles, pilotos, escuderías, circuitos, carreras, clasificación, ubicaciones, categorías, variantes, tipos de entrada e imágenes. Los datos públicos son las consultas `GET` permitidas por `publicGetPaths`; el resto de rutas requiere un JWT válido con rol `Admin`, salvo las rutas de autenticación y perfil según su propia configuración.

Swagger se monta en `/api-docs`.

### Backend IA

Servidor Express que expone un grupo de agentes especializados:

- `f1_assistant`: asistente general de F1.
- `race_analyst`: clasificación y análisis de carreras.
- `ticket_agent`: entradas y disponibilidad.
- `circuit_guide`: información de circuitos.
- `circuit_visualizer`: visualización técnica SVG.

Flujo principal:

1. `POST /api/chat` recibe mensaje, historial opcional, agente opcional y contexto opcional.
2. Si el agente es `auto`, el orquestador utiliza Groq para clasificar la intención.
3. El orquestador ejecuta el agente seleccionado y devuelve el resultado.

El endpoint acepta hasta 3000 caracteres por mensaje y hasta 10 mensajes de historial. El límite configurado es de 50 solicitudes por 15 minutos por IP mediante `express-rate-limit`.

### API Gateway

Proxy HTTP en Express construido con `http-proxy-middleware`. Tiene dos grupos:

- `/api/main` -> backend principal.
- `/api/ai` -> backend IA.

También expone `GET /health` y aplica Helmet y CORS limitado a `FRONTEND_URL`.

### Frontend

Aplicación React 18 con React Router y Vite. Está organizada en páginas, componentes, características de negocio, contextos y servicios HTTP.

```text
frontend/src/
├── assets/       Estilos globales
├── components/   Componentes reutilizables
├── context/      Sesión y datos F1
├── features/     Formularios y vistas por dominio
├── pages/        Páginas de rutas
├── routes/       Router y guardas
├── services/     Clientes Axios y almacenamiento de sesión
├── App.jsx
└── main.jsx
```

El cliente principal adjunta el JWT almacenado en el navegador como `Authorization: Bearer <token>`. La aplicación dispone de rutas públicas y rutas protegidas para perfil y administración.

## Tecnologías

- React 18, React Router DOM 6 y Vite 5.
- Axios, Zod, SweetAlert2, Lucide React y flag-icons.
- Node.js y Express.
- MongoDB y Mongoose.
- JWT, Argon2 y validación Zod.
- Groq SDK para el servicio de IA.
- Helmet, CORS, Morgan y `express-rate-limit`.
- Swagger UI Express.
- `http-proxy-middleware` para el API Gateway.

No existe un `Dockerfile`, `docker-compose` ni configuración de contenedores en el repositorio.

## Requisitos previos

- Node.js y npm compatibles con las dependencias existentes.
- MongoDB disponible en local o una instancia remota accesible.
- Una clave válida de Groq para ejecutar `backend-IA`.
- Cuatro terminales si se ejecutan todos los servicios localmente.

## Instalación

Desde la raíz del repositorio, instalar las dependencias de cada componente:

```powershell
cd backend
npm install

cd ..\backend-IA
npm install

cd ..\api-gateway
npm install

cd ..\frontend
npm install
```

### MongoDB

La configuración local del backend usa `mongodb://127.0.0.1:27017/f1_db`. MongoDB debe estar iniciado antes de arrancar el backend.

## Configuración

### Backend principal

El archivo activo es `backend/.env`.

```env
PORT=3001
AI_SERVICE_URL=http://localhost:3002
MONGO_URI=mongodb://127.0.0.1:27017/f1_db
CORS_ORIGIN=*
JWT_SECRET=<clave-aleatoria-de-al-menos-32-caracteres>
JWT_EXPIRES_IN=1h
```

`backend/.env.example` conserva estos nombres, aunque utiliza `PORT=3000` como valor de ejemplo. Para integrar el proyecto completo, el backend debe escuchar en `3001` y el gateway debe apuntar a ese puerto.
`AI_SERVICE_URL` apunta al backend IA, que genera y devuelve el SVG guardado junto al circuito.

Si se necesita actualizar una base existente:

```powershell
cd backend
npm run migrate
```

La migración completa perfiles y relaciones existentes, valida usuarios y roles, protege contraseñas con Argon2 y verifica datos relacionados. Es idempotente.

Para cargar datos de prueba:

```powershell
cd backend
npm run seed
```

El seeder elimina y vuelve a insertar los datos de prueba. No debe ejecutarse sobre datos que deban conservarse.

### Backend IA

Crear o revisar `backend-IA/.env`:

```env
PORT=3002
GROQ_API_KEY=<clave-de-groq>
GROQ_MODEL=openai/gpt-oss-120b
CLIENT_URL=http://localhost:3001
```

`GROQ_API_KEY` es obligatoria: el servidor termina durante el arranque si no está configurada.

En modo distinto de `production`, el CORS de este servidor permite además `http://localhost:4200` y `http://127.0.0.1:4200`.

### API Gateway

El archivo activo es `api-gateway/.env`:

```env
PORT=3000
MAIN_API=http://localhost:3001
AI_API=http://localhost:3002
FRONTEND_URL=http://localhost:4200
```

No hay archivo `.env.example` en esta carpeta.

### Frontend

El archivo activo es `frontend/.env`:

```env
VITE_API_GATEWAY_URL=http://localhost:3000
```

## Ejecución

Iniciar MongoDB y ejecutar cada componente en terminales separadas:

```powershell
# Backend principal
cd backend
npm run dev
```

```powershell
# Backend IA
cd backend-IA
npm run dev
```

```powershell
# API Gateway
cd api-gateway
npm run dev
```

```powershell
# Frontend
cd frontend
npm run dev
```

URLs principales:

- Aplicación: `http://localhost:4200`
- Gateway y estado: `http://localhost:3000/health`
- Backend directo y Swagger: `http://localhost:3001/api-docs`
- Backend IA directo: `http://localhost:3002`

## Scripts disponibles

| Carpeta | Comando | Acción |
| --- | --- | --- |
| `backend` | `npm start` | Ejecuta el servidor principal. |
| `backend` | `npm run dev` | Ejecuta el servidor principal con Nodemon. |
| `backend` | `npm run seed` | Restaura datos de prueba. |
| `backend` | `npm run migrate` | Migra datos existentes. |
| `backend-IA` | `npm start` | Ejecuta el servidor IA. |
| `backend-IA` | `npm run dev` | Ejecuta el servidor IA con Nodemon. |
| `api-gateway` | `npm start` | Ejecuta el gateway. |
| `api-gateway` | `npm run dev` | Ejecuta el gateway con Nodemon. |
| `frontend` | `npm run dev` | Servidor de desarrollo Vite en el puerto 4200. |
| `frontend` | `npm run build` | Genera `frontend/dist/`. |
| `frontend` | `npm run preview` | Previsualiza la build generada. |

## Compilación del frontend

```powershell
cd frontend
npm run build
npm run preview
```

Vite fija el puerto de desarrollo en `4200` mediante `frontend/vite.config.js`.

## Restricciones y consideraciones

- Los cuatro servicios deben usar puertos compatibles y coincidir con los valores de sus archivos `.env`.
- El backend principal necesita MongoDB y no empieza a escuchar hasta establecer la conexión.
- `JWT_SECRET` debe mantenerse fuera del control de versiones y tener al menos 32 caracteres.
- El backend IA requiere `GROQ_API_KEY`; sin ella no puede iniciar.
- El frontend requiere que el gateway esté activo incluso si se accede directamente al backend.
- Las rutas `GET` de entidades públicas están definidas por el backend principal. Las operaciones de escritura y las rutas fuera de esa lista están protegidas por autenticación y rol `Admin`.
- Los JWT revocados se almacenan por hash hasta su vencimiento.
- El gateway aplica CORS únicamente para `FRONTEND_URL`; el frontend usa ese origen en la configuración local.
- No se incluye una configuración Docker ni scripts automatizados para iniciar los cuatro procesos.
- No existen suites de pruebas configuradas de forma funcional en los `package.json`; `backend-IA` solo conserva un script de prueba que devuelve un error placeholder.
- El servicio IA contiene métodos de datos en `backend-IA/src/services/f1DataService.js` como marcadores que devuelven colecciones vacías. Además, `getAgentContext` referencia algunos nombres de métodos no definidos en ese objeto (`getDrivers`, `getTeams`, `getRaces`, `getCircuits` y `getStandings`). Por ello, el contexto automático de varios agentes no debe considerarse conectado todavía a datos reales hasta completar esos métodos.
- El visualizador de circuitos consulta un circuito por ID contra el backend principal. La integración usa `F1_API_BASE_URL` si existe y, por defecto, `http://localhost:3001/api`; no usa automáticamente datos de los marcadores restantes.
- Los archivos `node_modules/` y `frontend/dist/` están presentes en el entorno local, pero deben tratarse como resultados instalados o generados, no como código fuente principal.
