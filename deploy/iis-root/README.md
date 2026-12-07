# Redirección de la raíz en IIS

El sitio IIS `ADPSmart` tiene como ruta física `C:\inetpub\wwwroot\ADPSmart`.
`C:\Paso a PRD\adpsmart` es una carpeta de preparación y no atiende la URL `/`.

1. Copiar `adp-root-redirect.html` a `C:\inetpub\wwwroot\ADPSmart`, al mismo nivel
   que las carpetas `backend`, `casino` y `Frontend`.
2. Abrir `https://www.adpsmart.cl/adp-root-redirect.html`. Debe llevar al login.
   Si responde 404, comprobar las vinculaciones de `adpsmart.cl` y `www.adpsmart.cl`
   en IIS antes de continuar.
3. En **IIS Manager → Sitios → ADPSmart → Documento predeterminado**, habilitar la
   característica, agregar `adp-root-redirect.html` y moverlo al primer lugar.
4. Abrir `https://www.adpsmart.cl/`. Debe llevar a `/casino/login`.

El archivo `web.config` de este directorio ofrece la misma configuración de documento
predeterminado si se prefiere copiarla. Si el sitio ya tiene uno, no sobrescribirlo:
integrar solo la sección `defaultDocument` o usar IIS Manager como se indica arriba.

Si la raíz sigue devolviendo 403, copiar `diagnosticar-iis.ps1` al servidor, refrescar
`https://www.adpsmart.cl/` y ejecutar el script en PowerShell **en el servidor IIS**.
El script solo lee la
configuración del sitio y el último log predeterminado; muestra ruta física,
aplicaciones hijas y `sc-status`, `sc-substatus`, `sc-win32-status` para `/`.

```powershell
cd 'C:\Paso a PRD\adpsmart'
& '.\diagnosticar-iis.ps1'
```

Conservar el `index.html` actual de `/casino` con sus referencias a JavaScript, CSS,
manifiesto y recursos. No reemplazarlo con el documento de redirección.

La redirección solo ocurrirá después de que IIS entregue el documento de la raíz.
Si `/` continúa con 403, revisar el subcódigo del error en IIS y los permisos de
lectura de `C:\inetpub\wwwroot\ADPSmart`.
