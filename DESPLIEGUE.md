# Despliegue gratuito de ProjeXus

| Pieza | Dónde | Costo |
|---|---|---|
| Frontend (Next.js) | Vercel (plan Hobby) | Gratis |
| Backend (Spring Boot, Docker) | Render (plan `free`, región Virginia) | Gratis, sin tarjeta |
| Base de datos y archivos | Supabase (plan Free) | Gratis |
| Mantener todo despierto | GitHub Actions (`.github/workflows/keepalive.yml`) | Gratis en repositorios públicos |

Ningún secreto va en el repositorio. Los valores reales están en `backend/application-local.properties`
(ignorado por git) y en `frontend/.env.local` (ignorado por git); de ahí se copian a los paneles de Render y Vercel.

## 1. Backend en Render
1. Entra a <https://render.com> con tu cuenta de GitHub.
2. **New > Blueprint**, elige tu fork y la rama que quieras desplegar. Render lee `render.yaml`.
3. Render pide los valores marcados `sync: false`. Cópialos de `backend/application-local.properties`:
   `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `MAIL_PASSWORD`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`.
   - `JWT_SECRET` lo genera Render solo. `DDL_AUTO=none` ya viene en el archivo.
   - `FRONTEND_URL` y `BACKEND_URL` déjalos vacíos por ahora (paso 3).
4. Cuando termine el primer despliegue, copia la URL del servicio (`https://….onrender.com`).
   El primer arranque tarda ~2 minutos.
5. Vuelve a **Environment** y define `BACKEND_URL` (esa URL) y `FRONTEND_URL` (la de Vercel, paso 2).

## 2. Frontend en Vercel
1. En <https://vercel.com> importa tu fork. **Root Directory: `frontend`**.
2. Variables de entorno (ver `frontend/.env.example`):
   `NEXT_PUBLIC_BACKEND_URL` (la URL https de Render, sin "/" final), `NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXTAUTH_URL` (la URL de Vercel), `NEXTAUTH_SECRET`,
   `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
3. En Google Cloud Console (credenciales OAuth) agrega como URI de redirección autorizada:
   `https://<tu-dominio>.vercel.app/api/auth/callback/google`.
4. Si cambias variables de entorno en Vercel, hay que volver a desplegar.

## 3. Mantenerlo despierto (opcional, recomendado)
En el fork: **Settings > Secrets and variables > Actions > Variables > New repository variable**:
`BACKEND_URL` = la URL de Render. El flujo `keepalive.yml` llama a `/api/health/db` cada ~10 minutos,
lo que evita que Render duerma el backend y que Supabase pause la base por inactividad.
(Pestaña **Actions** del fork: activa los flujos si GitHub lo pide.)

## Limitaciones del plan gratuito
- Sin el keep-alive, Render duerme el backend tras 15 minutos y tarda ~2 minutos en despertar.
- Los **PDF de reconocimientos se guardan en el disco del contenedor**, que se borra al reiniciar o dormir.
  Generar y descargar en la misma petición funciona; volver a descargar uno ya generado puede fallar hasta regenerarlo.
- Supabase Free pausa el proyecto tras 7 días sin actividad.
