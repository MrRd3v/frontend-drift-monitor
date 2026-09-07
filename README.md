# Drift Monitor - Frontend

Dashboard de observabilidad y control de calidad para contratos de API, detección de *schema drift* en tiempo real y análisis de impacto asistido por Inteligencia Artificial.

---

## 1. Visión General y Propósito

**Drift Monitor - Frontend** es la interfaz gráfica empresarial construida con **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4** y **Shadcn/UI**. Su objetivo es proporcionar visibilidad instantánea sobre las discrepancias estructurales (drifts) detectadas en los endpoints monitoreados, clasificando los cambios según su nivel de severidad (`BREAKING`, `NON_BREAKING`, `INFO`) y exponiendo recomendaciones accionables generadas por modelos de lenguaje de última generación (Google Gemini).

---

## 2. Arquitectura y Flujo de Datos (End-to-End Data Flow)

La solución integra dos capas desacopladas: el servicio de ingesta y análisis (`api-drift-monitor`) y la plataforma de visualización (`frontend-drift-monitor`).

```
+-----------------------------------------------------------------------------------------+
|                                  API-DRIFT-MONITOR (BACKEND)                            |
|                                                                                         |
|  [Monitored API] ---> [BullMQ Queue / Worker] ---> [Diff Engine] ---> [Gemini AI Engine] |
|                                                                              |          |
|                                                                              v          |
|                                                                    [PostgreSQL / Prisma]|
|                                                                    (SchemaSnapshot)     |
+--------------------------------------------+--------------------------------------------+
                                             |
                                    GET /api/drifts
                                 (Header: x-api-key)
                                             |
                                             v
+-----------------------------------------------------------------------------------------+
|                               FRONTEND-DRIFT-MONITOR (NEXT.JS)                          |
|                                                                                         |
|   [Server Components (page.tsx)] --(Fetch SSR: no-store)----------------+               |
|                                                                         |               |
|   +------------------------------------+--------------------------------+               |
|   |                                    |                                                |
|   v                                    v                                                |
| [MetricsGrid.tsx]              [DriftList.tsx]                   [SyncButton.tsx]       |
| (Calcula total, críticos,      (Deserializa JSON de `analysis`,  (Cliente: router.refresh)
|  seguros en memoria)            renderiza badges y sugerencias)                         |
+-----------------------------------------------------------------------------------------+
```

### 2.1. Modelado de Datos en Backend (Prisma ORM)
El backend almacena las entidades bajo el siguiente esquema relacional en PostgreSQL:

- **`User`**: Gestiona las credenciales de clientes, `apiKey` única y niveles de suscripción (`subscriptionTier: FREE | PRO`).
- **`Endpoint`**: Registra cada URL monitoreada (`url`), método HTTP (`GET`, `POST`, `PUT`, etc.) y propietario (`userId`).
- **`SchemaSnapshot`**: Registro histórico inmutable de cada escaneo.
  - `id`: Identificador único (UUID).
  - `endpointId`: Relación de clave foránea hacia `Endpoint`.
  - `payloadHash`: Firma SHA-256 del esquema de respuesta actual.
  - `schemaDefinition`: Estructura JSON serializada del endpoint.
  - `analysis`: Resultado del análisis semántico generado por Gemini AI almacenado como cadena JSON (`String?`).
  - `createdAt`: Timestamp del snapshot.

### 2.2. Pipeline de Procesamiento Asíncrono
1. **Detección y Comparación:** El worker asíncrono (`BullMQ` + `IORedis`) extrae la respuesta del endpoint y la compara con el snapshot anterior usando el `diffEngine`.
2. **Evaluación con Gemini AI:** Si existen discrepancias (`diff.hasChanges === true`), se envía el diff estructural a `GoogleGenerativeAI` (`gemini-3.6-flash`), el cual clasifica el impacto (`severity`) y genera un resumen (`summary`) y pasos recomendados (`recommendedAction`).
3. **Persistencia:** El análisis se serializa como cadena de texto JSON en la columna `analysis` de `SchemaSnapshot`.

### 2.3. Consumo y Desempaquetado en el Frontend
1. **Autenticación:** Las peticiones del frontend se originan desde el servidor Next.js hacia el endpoint protegido `GET /api/drifts`, enviando la cabecera `x-api-key: <DRIFT_API_KEY>`.
2. **Mapeo de Métricas (`MetricsGrid`):** Se realiza el cálculo agregado en tiempo de ejecución:
   - **Total Análisis:** Conteo total de reportes recibidos.
   - **Drifts Críticos:** Registros donde `JSON.parse(report.analysis).severity === "BREAKING"`.
   - **Endpoints Seguros:** Registros sin cambios o con severidad no crítica (`NON_BREAKING` / `INFO`).
3. **Renderizado de Lista (`DriftList`):** Se desempaqueta de forma defensiva el campo `analysis` mediante bloques `try/catch` para presentar badges semánticos, alertas de colores (Rojo para Breaking, Amarillo para Warning) y recomendaciones formateadas.
4. **Sincronización Interactiva (`SyncButton`):** Mediante `useTransition` y `useRouter().refresh()`, el cliente solicita una revalidación bajo demanda sin recargar la página completa.

---

## 3. Estructura del Proyecto

```
frontend-drift-monitor/
├── .env.example                 # Plantilla de variables de entorno documentada
├── .env.local                   # Variables locales de entorno (ignorado en Git)
├── AI_INSTRUCTIONS.md           # Reglas de arquitectura y desarrollo para agentes IA
├── README.md                    # Documentación técnica principal del proyecto
├── package.json                 # Dependencias y scripts del proyecto
├── next.config.ts               # Configuración de Next.js
├── tsconfig.json                # Configuración de TypeScript
├── postcss.config.mjs           # Pipeline de procesamiento PostCSS / Tailwind CSS v4
├── src/
│   ├── app/                     # Next.js App Router
│   │   ├── globals.css          # Tokens CSS globales y temas
│   │   ├── layout.tsx           # Root Layout (Sidebar persistente + Contenedor principal)
│   │   ├── page.tsx             # Server Component principal: Dashboard y Métricas
│   │   ├── endpoints/
│   │   │   └── page.tsx         # Vista de inventario de Endpoints registrados
│   │   ├── settings/
│   │   │   └── page.tsx         # Vista de configuración de API Key y Zona de peligro
│   │   ├── loading.tsx          # Estados de carga con suspense streaming
│   │   └── error.tsx            # Captura de errores en runtime
│   ├── components/
│   │   ├── dashboard/           # Componentes de métricas y listados de drift
│   │   │   ├── ApiKeyCard.tsx   # Client Component: Visualización y copia de API Key
│   │   │   ├── DriftList.tsx    # Server Component: Historial de análisis de drift
│   │   │   ├── MetricsGrid.tsx  # Server Component: Tarjetas de estadísticas agregadas
│   │   │   └── SyncButton.tsx   # Client Component: Gatillador de refresh con feedback visual
│   │   ├── endpoints/
│   │   │   └── EndpointTable.tsx# Server Component: Tabla de endpoints
│   │   ├── layout/
│   │   │   └── Sidebar.tsx      # Client Component: Navegación lateral activa
│   │   └── ui/                  # Componentes base reutilizables (Shadcn/UI)
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── input.tsx
│   │       └── table.tsx
│   └── lib/
│       └── utils.ts             # Utilidad de combinación de clases CSS (`cn`)
```

---

## 4. Guía de Puesta en Marcha Local (Local Setup)

### 4.1. Requisitos Previos
- **Node.js:** Versión 18.18.0 o superior (recomendado Node.js 20 LTS o superior).
- **Gestor de Paquetes:** `npm` (v9+), `pnpm` o `yarn`.
- **Backend Operativo:** Instancia de `api-drift-monitor` en ejecución local o en Render.

### 4.2. Instalación de Dependencias

Clona el repositorio e instala los paquetes necesarios dentro del directorio `frontend-drift-monitor`:

```bash
cd frontend-drift-monitor
npm install
```

### 4.3. Configuración del Entorno

Copia el archivo de plantilla `.env.example` a `.env.local`:

```bash
cp .env.example .env.local
```

Abre `.env.local` y define tu API Key de autenticación:

```env
DRIFT_API_KEY=tu_api_key_secreta_aqui
```

> **Nota de Seguridad:** La variable `DRIFT_API_KEY` se consume exclusivamente en el entorno del servidor (Server Components) para contactar a la API de Render/Express. Nunca se expone al navegador ni al bundle del cliente.

### 4.4. Ejecución en Modo Desarrollo

Inicia el servidor de desarrollo con Hot Module Replacement (HMR):

```bash
npm run dev
```

El panel estará disponible en [http://localhost:3000](http://localhost:3000).

### 4.5. Construcción para Producción

Para compilar y verificar los tipos del proyecto para despliegue:

```bash
# Compilación estricta y generación de bundles optimizados
npm run build

# Iniciar servidor de producción localmente
npm run start
```

### 4.6. Verificación de Código y Linter

Para validar estándares de código y sintaxis:

```bash
npm run lint
```

---

## 5. Integración Continua y Despliegue

La aplicación está lista para ser desplegada en plataformas como **Vercel**, **AWS Amplify** o contenedores Docker de Node.js. Al configurar las variables de entorno en tu proveedor de hosting, asegúrate de ingresar la variable `DRIFT_API_KEY` en los ajustes de producción.
