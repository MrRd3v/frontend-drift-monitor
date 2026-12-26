# 📊 Drift Monitor - Frontend

<div align="center">

[![Next.js](https://img.shields.io/badge/Next.js-16.3-black?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-UI-000000?style=flat-square&logo=shadcnui&logoColor=white)](https://ui.shadcn.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](./LICENSE)

Panel de control web moderno para la gestión y visualización de cambios (drifts) en contratos de API y endpoints.

</div>

> [!NOTE]
> Este repositorio corresponde a la interfaz visual del ecosistema. Puedes consultar el backend en [MrRd3v/api-drift-monitor](https://github.com/MrRd3v/api-drift-monitor).
> 🚀 **Demo en vivo:** [Próximamente en Vercel](https://vercel.com)

---

## 🖼️ Vista Previa

A continuación se muestra el panel y sus secciones principales (*Nota para el autor: asegúrate de guardar capturas reales con estos mismos nombres de archivo en la carpeta `docs/screenshots/`*):

- **Dashboard Principal (`./docs/screenshots/dashboard.png`):** Resumen global de KPIs, métricas en tiempo real y lista de reportes de drift detectados.
- **Tabla de Endpoints (`./docs/screenshots/endpoints.png`):** Listado detallado de endpoints monitoreados con métodos HTTP, estado y fechas de registro.
- **Ajustes y Credenciales (`./docs/screenshots/settings.png`):** Configuración de proyectos y gestión segura de API Keys.

---

## 🏗️ Diagrama de Arquitectura

El ecosistema conecta de forma segura el panel frontend con el motor backend y la base de datos:

```mermaid
flowchart LR
    subgraph "Frontend Ecosystem"
        A["Usuario / Navegador"] -->|"Petición HTTP SSR"| B["frontend-drift-monitor\n(Next.js App Router)"]
    end

    subgraph "Backend API & Engine"
        B -->|"Fetch con x-api-key"| C["api-drift-monitor\n(Express Server)"]
        C -->|"Persistencia Prisma"| D["Neon PostgreSQL\n(User, Endpoint, SchemaSnapshot)"]
        C -->|"Análisis de Cambios"| E["Gemini AI\n(Generative AI Analysis)"]
    end
```

---

## ✨ Características Principales

- **KPIs y Métricas en Tiempo Real:** Visualización instantánea del estado de salud de tus APIs y evolución de cambios estructurales.
- **Streaming y SSR Moderno:** Renderizado optimizado en Server Components con soporte para `loading.tsx` y resiliencia ante fallos con `error.tsx`.
- **Sincronización Suave:** Componente interactivo `SyncButton` para forzar la actualización de esquemas bajo demanda.
- **Gestión de Endpoints:** Tabla interactiva con desglose de métodos HTTP (`GET`, `POST`, `PUT`, etc.) y rutas monitoreadas.

---

## 🔐 Variables de Entorno

Copia el archivo `.env.example` como `.env.local` y configura los siguientes parámetros obligatorios:

| Variable | Descripción | Obligatoria | Valor de Ejemplo |
| :--- | :--- | :---: | :--- |
| `API_BASE_URL` | URL base del servicio backend (Express / Prisma). | **Sí** | `http://localhost:3000` |
| `DRIFT_API_KEY` | Llave secreta enviada en la cabecera `x-api-key` para autenticar peticiones al servidor. | **Sí** | `your_drift_api_key_secret_here` |

---

## 🚀 Instalación y Ejecución Local

Sigue estos pasos para clonar y levantar el proyecto en tu entorno de desarrollo:

1. **Clona el repositorio:**
   ```bash
   git clone https://github.com/MrRd3v/frontend-drift-monitor.git
   cd frontend-drift-monitor
   ```

2. **Instala las dependencias:**
   ```bash
   npm install
   ```

3. **Configura las variables de entorno:**
   Copia el archivo de ejemplo a `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   Edita `.env.local` con tus valores locales.

4. **Inicia el servidor de desarrollo:**
   ```bash
   npm run dev
   ```
   El panel estará disponible en [http://localhost:3000](http://localhost:3000).

---

## 📄 Licencia

Este proyecto está bajo los términos de la [Licencia MIT](./LICENSE).
