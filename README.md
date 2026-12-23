# OxygenCeuticals Ecuador

Plataforma web dermocosmética adaptada para el mercado ecuatoriano: catálogo público de alta visibilidad con estética clínica, redirección directa a WhatsApp en lugar de carrito y panel administrativo privado para gestión integral por un único proveedor.

## Stack Tecnológico

- **Framework:** Next.js (App Router) + TypeScript (`strict`)
- **Estilos:** Tailwind CSS v4
- **Base de Datos (ACID + JSONB):** PostgreSQL (Neon) + Drizzle ORM
- **Imágenes:** Cloudinary (subidas firmadas)
- **Hosting:** Vercel

## Puesta en marcha local

1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Copiar variables de entorno y completar credenciales:
   ```bash
   cp .env.example .env.local
   ```
3. Aplicar migraciones y carga inicial (seed):
   ```bash
   npm run db:migrate
   npm run db:seed
   ```
4. Iniciar servidor de desarrollo:
   ```bash
   npm run dev
   ```

## Scripts disponibles

- `npm run dev` — servidor de desarrollo
- `npm run build` — compilación de producción
- `npm run typecheck` — validación estricta de TypeScript
- `npm run lint` — análisis estático ESLint
- `npm run db:generate` — genera migraciones SQL desde `src/core/db/schema.ts`
- `npm run db:migrate` — aplica migraciones a PostgreSQL
- `npm run db:seed` — carga taxonomía inicial, secciones, configuración base y administrador único
