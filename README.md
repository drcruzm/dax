# Proyectos de DAX — Diplomado de Power BI

Aplicación web para los proyectos del módulo de DAX del diplomado. Los alumnos trabajan sobre la
base **Retail Analysis** y entregan sus proyectos desde el navegador: pegan el código DAX de cada
pregunta, adjuntan la imagen del visual que muestra el resultado y, al final, suben su archivo con
las medidas. El profesor consulta todas las entregas en la página de envíos.

## Contenido

- `/` — Inicio: descripción de la base Retail Analysis, advertencia sobre la hoja «Aug Data»
  (duplica agosto de 2017; no debe anexarse), instrucciones generales y las medidas base.
- `/guia` — Guía rápida con 30 funciones DAX (sintaxis, descripción y ejemplo con las tablas de
  Retail Analysis), con buscador y filtro por categoría.
- `/proyecto-a`, `/proyecto-b`, `/proyecto-c` — Un proyecto por página. Cada proyecto tiene
  8 preguntas diferentes, de nivel medio, centradas en inteligencia de tiempo. Sin respuestas
  publicadas.
- `/envios` — Lista de entregas recibidas (alumno, proyecto, fecha) con enlaces para descargar
  las imágenes, el archivo final y el `respuestas.json` de cada alumno.

## Cómo correrla en local

Requiere Node.js 18 o superior.

```bash
npm install
npm start
```

La app queda en `http://localhost:3000` (o en el puerto que defina la variable `PORT`).

Las entregas de los alumnos se guardan en la carpeta definida por la variable de entorno
`DATA_DIR` (por defecto `./data`), una subcarpeta por entrega con el formato
`fecha_nombre-alumno_Proyecto-X`, que contiene `respuestas.json`, las imágenes de cada pregunta
y el archivo final.

## Despliegue en Railway

1. En Railway, crea un **New Project → Deploy from GitHub repo** y elige este repositorio
   (`drcruzm/dax`). Railway detecta Node.js y arranca la app con `npm start`.
2. Agrega un **Volume** al servicio y móntalo en la ruta `/app/data`.
3. En las variables de entorno del servicio define:

   ```
   DATA_DIR=/app/data
   CLAVE_PROFESOR=<la contraseña que tú elijas>
   ```

   Así las entregas se guardan en el Volume y **sobreviven a los redeploys** (sin el Volume,
   los archivos se perderían en cada despliegue porque el disco del contenedor es efímero).

   La página **`/envios`** (donde el profesor ve y descarga las entregas) está protegida con
   `CLAVE_PROFESOR`: al entrar, el navegador pide usuario (escribe cualquiera, por ejemplo
   `profesor`) y esa contraseña. Los alumnos no ven el enlace en ninguna página y sin la
   contraseña no pueden ver ni descargar ningún archivo. Si `CLAVE_PROFESOR` no está definida,
   `/envios` no existe para nadie.
4. Railway asigna el puerto automáticamente con la variable `PORT`; la app ya la respeta.

## Estructura

```
server.js          Servidor Express: páginas de proyectos, recepción de entregas y lista de envíos
public/
  index.html       Página de inicio
  guia.html        Guía rápida de 30 funciones DAX (buscador y filtro en el navegador)
  style.css        Estilos
data/              Entregas de los alumnos (en Railway: el Volume montado en /app/data)
package.json       Dependencias: express y multer
```
