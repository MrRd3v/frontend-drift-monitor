# AI_INSTRUCTIONS: Normas de Arquitectura y Desarrollo para Drift Monitor Frontend

Este documento establece las directrices de ingeniería, convenciones de diseño y reglas arquitectónicas obligatorias para cualquier modelo de Inteligencia Artificial o desarrollador que genere o modifique código en este repositorio.

---

## 1. Stack Tecnológico Base

- **Framework:** Next.js 16+ (App Router) con React 19.
- **Tipado:** TypeScript 5+ en modo estricto (`strict: true`).
- **Estilos:** Tailwind CSS v4 con variables CSS semánticas.
- **Librería de Componentes:** Shadcn/UI (basado en primitivas de Radix UI y `class-variance-authority`).
- **Iconografía:** Lucide React (`lucide-react`).

---

## 2. Regla Arquitectónica Estricta: Desempaquetado de `analysis` (Payload de Backend)

### Contexto del Backend
El backend (`api-drift-monitor`) utiliza PostgreSQL con Prisma ORM. En el modelo `SchemaSnapshot`, el campo `analysis` está definido como una columna opcional de tipo texto (`analysis String?`):

```prisma
model SchemaSnapshot {
  id               String   @id @default(uuid())
  endpointId       String
  endpoint         Endpoint @relation(fields: [endpointId], references: [id], onDelete: Cascade)
  payloadHash      String
  schemaDefinition String
  analysis         String?  // <-- Cadena JSON serializada o null
  createdAt        DateTime @default(now())
}
```

El worker asíncrono del backend evalúa los cambios de esquema mediante el motor de Google Gemini AI y guarda la respuesta serializada con `JSON.stringify(aiAnalysis)`.

Al consultar la API (`GET /api/drifts`), el backend devuelve el objeto `SchemaSnapshot` directamente, por lo que el atributo `analysis` llega como un **String JSON serializado** (o `null`), y **NO** como un objeto JavaScript anidado.

### Estructura de Datos Esperada
El contenido interno del string serializado cumple con la interfaz:

```typescript
export interface AIAnalysis {
  severity: "BREAKING" | "NON_BREAKING" | "INFO";
  summary: string;
  recommendedAction: string;
}

export interface EndpointData {
  id: string;
  userId: string;
  url: string;
  method: string;
  createdAt: string;
}

export interface DriftReport {
  id: string;
  endpointId: string;
  endpoint?: EndpointData;
  payloadHash: string;
  schemaDefinition: string;
  analysis: string | null; // Raw string from backend
  createdAt: string;
}

export interface ParsedDriftReport extends Omit<DriftReport, "analysis"> {
  analysis: AIAnalysis | null;
}
```

### Reglas de Desempaquetado Obligatorias

1. **Nunca asumir que `analysis` es un Objeto:** Siempre validar su tipo antes de intentar acceder a sus propiedades.
2. **Uso Defensivo de `JSON.parse()` con Bloques `try/catch`:** Todo desempaquetado de `analysis` debe manejarse dentro de una estructura segura que proporcione valores predeterminados (fallbacks) en caso de que el valor sea `null`, una cadena vacía o JSON corrupto.
3. **Valores por Defecto Inmutables:**
   - `severity`: `"INFO"` (si no está presente o falla el parseo).
   - `summary`: `"Sin resumen de IA"` o mensaje descriptivo equivalente.
   - `recommendedAction`: `""` (cadena vacía).

### Patrón Estándar de Implementación

Al procesar los reportes en componentes o utilidades, utilizar la siguiente función pura o patrón defensivo:

```typescript
export function parseAIAnalysis(rawAnalysis: string | null | undefined): AIAnalysis {
  const fallback: AIAnalysis = {
    severity: "INFO",
    summary: "Sin resumen de IA disponible",
    recommendedAction: "",
  };

  if (!rawAnalysis || typeof rawAnalysis !== "string") {
    return fallback;
  }

  try {
    const parsed = JSON.parse(rawAnalysis);
    return {
      severity: ["BREAKING", "NON_BREAKING", "INFO"].includes(parsed.severity)
        ? parsed.severity
        : "INFO",
      summary: parsed.summary || fallback.summary,
      recommendedAction: parsed.recommendedAction || fallback.recommendedAction,
    };
  } catch (error) {
    console.warn("Error parsing AI analysis payload:", error);
    return fallback;
  }
}
```

---

## 3. Separación Estricta: Server Components vs. Client Components

En Next.js App Router, la arquitectura debe maximizar el rendimiento, la seguridad y el SEO manteniendo la mayoría de los componentes en el servidor.

### Principios de Server Components (Por defecto)
- **Regla:** Todos los componentes dentro de `src/app/` y subdirectorios son **Server Components** a menos que se indique explícitamente `"use client"`.
- **Responsabilidades:**
  - Obtención directa de datos (`fetch` con autenticación mediante variables de entorno privadas como `DRIFT_API_KEY`).
  - Cálculo de métricas y agregaciones computacionales pesadas (ej. `MetricsGrid.tsx`, `DriftList.tsx`).
  - Renderizado HTML inicial con cero impacto en el bundle de JavaScript del cliente.
- **Prohibido en Server Components:**
  - Hooks de React (`useState`, `useEffect`, `useReducer`, `useCallback`, `useMemo`, `useTransition`, `useRef`).
  - Listeners de eventos del DOM (`onClick`, `onChange`, `onSubmit`).
  - APIs exclusivas del navegador (`window`, `document`, `navigator.clipboard`, `localStorage`).

### Principios de Client Components (`"use client"`)
- **Regla:** Aislar la directiva `"use client"` únicamente en las hojas (hojas de árbol) donde sea indispensable la interactividad.
- **Responsabilidades:**
  - Manejo de interacción de usuario inmediata (ej. copiar llaves en `ApiKeyCard.tsx`, botones con estado).
  - Manejo de transiciones y recargas del servidor (ej. `SyncButton.tsx` con `useTransition` y `useRouter().refresh()`).
  - Enrutamiento interactivo del lado del cliente (ej. `Sidebar.tsx` con `usePathname()`).
- **Prohibido en Client Components:**
  - Acceso a variables de entorno privadas del servidor (ej. `process.env.API_KEY_SECRET` o variables sin prefijo `NEXT_PUBLIC_`).
  - Consultas directas que expongan secretos al navegador.

---

## 4. Guía de Estilos y Componentes (Tailwind CSS v4 & Shadcn/UI)

1. **Composición sobre Estilos Propietarios:** Utilizar exclusivamente componentes de Shadcn/UI (`@/components/ui/*`) y la función utilitaria `cn()` de `@/lib/utils` para concatenar clases condicionales.
2. **Paleta Semántica:**
   - Estados Críticos (`BREAKING`): Tonos `red` (`bg-red-100`, `text-red-800`, `border-red-200`).
   - Estados de Advertencia (`NON_BREAKING`): Tonos `yellow`/`amber` (`bg-yellow-100`, `text-yellow-800`).
   - Estados Informativos / Saludables (`INFO`, Seguros): Tonos `emerald` o `zinc`.
   - Elementos Neutros y Estructura: Escala `zinc` (`zinc-900` texto principal, `zinc-500` secundario, `zinc-100` fondos).
3. **Accesibilidad y Semántica:** Asegurar contrastes adecuados, etiquetas semánticas (`<header>`, `<nav>`, `<main>`, `<aside>`, `<table>`) y atributos ARIA en elementos interactivos.

---

## 5. Checklist de Validación para Nuevos Cambios

- [ ] ¿El componente nuevo es Server Component a menos que requiera interactividad obligatoria?
- [ ] ¿Se utiliza `parseAIAnalysis` o bloque `try/catch` defensivo para deserializar `report.analysis`?
- [ ] ¿Las variables de entorno críticas permanecen protegidas en el entorno de Node.js?
- [ ] ¿Se ejecutan los comandos `npm run lint` y `npm run build` sin advertencias ni errores de TypeScript?
