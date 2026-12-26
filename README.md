# GymRank PWA

Tracker de gimnasio offline-first con sistema de rangos (Hierro I -> Campeón), mapa muscular, PRs en vivo y ranking para grupos pequeños (3 a 6 personas), sin suscripciones.

## Instalación rápida

1. **Google Sheets + Apps Script (Backend)**
   - Crea una hoja nueva en Google Sheets.
   - Ve a **Extensiones -> Apps Script**, borra el código inicial y pega el contenido de `backend/Codigo.gs`.
   - Ejecuta la función `setupDatabase` una vez y otorga los permisos.
   - Edita los usuarios y PINs en la pestaña `Usuarios`.
   - Ve a **Implementar -> Nueva implementación -> Aplicación web** (*Ejecutar como: Yo*, *Acceso: Cualquier usuario*) y copia la URL terminada en `/exec`.

2. **Conectar la PWA**
   - Abre `js/config.js` y pega tu URL `/exec` en `API_URL`.

3. **Publicar en GitHub Pages**
   - Sube todos los archivos de esta carpeta a un repositorio público en GitHub (la carpeta `backend/` es opcional en el repo).
   - Activa **Settings -> Pages -> Deploy from a branch (`main` / `root`)**.
   - Abre el enlace en Safari (iPhone) o Chrome (Android) y elige **Agregar a pantalla de inicio**.

4. **Actualizaciones futuras**
   - Cada vez que modifiques código en GitHub, incrementa `CACHE_NAME` en `sw.js` (ej. `gymrank-v1.0.1`) para refrescar la caché en los teléfonos.
