# Gym RPG v3.0 — Guía de Instalación (3 ZIPs)

Los 3 ZIPs comparten la misma carpeta raíz `gym-rpg/`. Descomprime los 3 en el mismo directorio para fusionar todo el proyecto:

1. **ZIP 1 (`gym-rpg-1-backend.zip`)** -> `backend/Codigo.gs` + `README.md`
2. **ZIP 2 (`gym-rpg-2-frontend-base.zip`)** -> `index.html`, `manifest.json`, `sw.js`, `css/styles.css`, `icons/`, `js/config.js`, `js/api.js`, `js/storage.js`, `js/exercises.js`
3. **ZIP 3 (`gym-rpg-3-frontend-modulos.zip`)** -> `js/gym.js`, `js/progress.js`, `js/rpg.js`, `js/motivation.js`, `js/social.js`, `js/competition.js`, `js/coach.js`, `js/admin.js`, `js/app.js`

## Pasos de despliegue

1. **Backend (Google Apps Script)**
   - Abre tu Google Sheet -> **Extensiones -> Apps Script**.
   - Reemplaza todo el contenido por `backend/Codigo.gs` y guarda.
   - Ejecuta `setupGymRPGDatabase()` una vez (crea las 15 pestañas).
   - Opcional (Entrenador IA con Gemini): pega tu API Key en `setGeminiApiKey()`, ejecútala una vez y borra la clave del código.
   - Ve a **Implementar -> Gestionar implementaciones -> Editar -> Versión: Nueva versión -> Implementar**.
   - Después de registrar tu usuario en la app, pon tu username en `promoteUserToAdmin()` y ejecútala una vez para activar el Panel de Administración.

2. **Frontend (GitHub Pages)**
   - `js/config.js` ya viene apuntando a tu URL `/exec`.
   - Sube el contenido de `gym-rpg/` (excepto `backend/` si no quieres subir el `.gs`) a tu repositorio de GitHub Pages en la rama `main` (`/`).
   - Instala la PWA desde Safari en iPhone (**Compartir -> Agregar a pantalla de inicio**) o Chrome en Android/PC.
