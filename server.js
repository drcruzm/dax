// Proyectos de DAX — Diplomado de Power BI
// Servidor Express: páginas de los 3 proyectos, guía rápida y recepción de entregas.
const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });

app.use(express.static(path.join(__dirname, 'public')));

// ---------- Utilidades ----------
function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function sanitizeName(s) {
  return String(s || '').trim()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9 -]/g, '').replace(/\s+/g, '-').slice(0, 60) || 'sin-nombre';
}
function sanitizeFile(s) {
  return path.basename(String(s || 'archivo')).replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120) || 'archivo';
}
function headerHTML(titulo) {
  return '<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1.0">' +
    '<title>' + esc(titulo) + '</title><link rel="stylesheet" href="/style.css"></head><body>' +
    '<header><div class="marca">Diplomado — Análisis de datos con Power BI y DAX - Dr. Victor Cruz</div>' +
    '<nav><a href="/">Inicio</a><a href="/proyecto-a">Proyecto A</a><a href="/proyecto-b">Proyecto B</a>' +
    '<a href="/proyecto-c">Proyecto C</a><a href="/guia">Guía rápida DAX</a></nav></header>';
}
const FOOTER = '<footer>Proyectos de DAX — Diplomado de Power BI · Base Retail Analysis</footer></body></html>';

// ---------- Preguntas de los proyectos (sin respuestas) ----------
const PROYECTOS = {
  A: {
    nombre: 'Proyecto A',
    intro: 'Año anterior, variación interanual, acumulados del año y del trimestre, promedio móvil, mes anterior, participación por categoría y filtros con CALCULATE.',
    preguntas: [
      { texto: 'Crea la medida «Ventas Año Anterior» que devuelva el Total Ventas del mismo periodo del año anterior, usando la tabla Dim Calendar.', visual: 'Tabla por mes (Dim Calendar) con Total Ventas y Ventas Año Anterior.' },
      { texto: 'Crea la medida «Variación Interanual %» que compare el Total Ventas contra las Ventas Año Anterior y exprese la diferencia en porcentaje.', visual: 'Tabla por mes con formato de porcentaje y formato condicional.' },
      { texto: 'Crea la medida «Ventas Acumuladas Año» que acumule el Total Ventas desde el 1 de enero hasta cada mes (año calendario).', visual: 'Gráfico de líneas por mes.' },
      { texto: 'Crea la medida «Ventas Acumuladas Trimestre» que acumule el Total Ventas desde el inicio de cada trimestre calendario hasta cada mes.', visual: 'Tabla por mes mostrando también el trimestre (FY Qtr o trimestre calendario).' },
      { texto: 'Crea la medida «Promedio Móvil 3 Meses» que calcule el promedio del Total Ventas de los últimos 3 meses (el mes del contexto y los dos anteriores).', visual: 'Gráfico de líneas por mes, junto con el Total Ventas mensual.' },
      { texto: 'Crea las medidas «Ventas Mes Anterior» y «Variación Mensual %» que comparen el Total Ventas de cada mes contra el mes inmediato anterior.', visual: 'Tabla por mes con las tres columnas: Total Ventas, Ventas Mes Anterior y Variación Mensual %.' },
      { texto: 'Crea la medida «% Participación Categoría» que exprese qué porcentaje del Total Ventas general representa cada categoría (Category).', visual: 'Gráfico de barras por categoría o tabla por categoría con el porcentaje.' },
      { texto: 'Crea la medida «Ventas Bellings 2017» que devuelva el Total Ventas únicamente de la cadena Bellings durante el año 2017, sin importar los filtros del reporte.', visual: 'Tarjeta con el total y tabla por mes de 2017.' }
    ]
  },
  B: {
    nombre: 'Proyecto B',
    intro: 'Año fiscal (que empieza en julio), ranking por año, ventanas de fechas, promedios mensuales, clasificación con SWITCH y margen por cadena.',
    preguntas: [
      { texto: 'Crea la medida «Ventas Acumuladas Año Fiscal» que acumule el Total Ventas dentro del año fiscal (el año fiscal termina el 30 de junio; usa el campo Financial Year de Dim Calendar como apoyo visual).', visual: 'Gráfico de líneas por mes, con el año fiscal en el eje o en segmentadores.' },
      { texto: 'Crea las medidas «Utilidad Año Anterior» y «Variación Interanual Utilidad %» que comparen la Utilidad de cada mes contra el mismo mes del año anterior.', visual: 'Tabla por mes con Utilidad, Utilidad Año Anterior y la variación en porcentaje.' },
      { texto: 'Crea la medida «Ranking Categoría por Año» que asigne a cada categoría su posición (1, 2, 3…) según el Total Ventas, reiniciando el ranking en cada año calendario.', visual: 'Tabla con filas por categoría y columnas por año, mostrando la posición.' },
      { texto: 'Crea la medida «Ventas Últimos 6 Meses» que sume el Total Ventas de una ventana móvil de 6 meses (el mes del contexto y los cinco anteriores).', visual: 'Gráfico de líneas por mes.' },
      { texto: 'Crea la medida «Promedio Mensual de Unidades» que calcule el promedio de Total Unidades por mes dentro de cada año, y compárala entre 2016 y 2017 en el visual.', visual: 'Tabla o gráfico de columnas por año (2016 y 2017).' },
      { texto: 'Crea la medida «Nivel de Margen» que clasifique cada mes con SWITCH según su Margen %: «Alto» si es mayor o igual a 20%, «Medio» si es mayor o igual a 10% y «Bajo» en caso contrario.', visual: 'Tabla por mes con Margen % y la clasificación.' },
      { texto: 'Crea las medidas «Margen % Cadena» y «Diferencia vs Margen Total», que comparen el Margen % de cada cadena (Chain) contra el Margen % general de todas las cadenas.', visual: 'Tabla por cadena con Margen % y la diferencia en puntos porcentuales.' },
      { texto: 'Crea la medida «Ventas Trimestre Año Anterior» que devuelva el Total Ventas del mismo trimestre fiscal (FY Qtr) del año anterior, y muestra en el visual la comparación por trimestre.', visual: 'Tabla por FY Qtr con Total Ventas y Ventas Trimestre Año Anterior.' }
    ]
  },
  C: {
    nombre: 'Proyecto C',
    intro: 'Comparación de acumulados fiscales, acumulado histórico, mejor mes del año fiscal, participación por cadena y año, variación de la utilidad y precio promedio ponderado.',
    preguntas: [
      { texto: 'Crea dos medidas: «Ventas FYTD» (acumulado del año fiscal en curso) y «Ventas FYTD Año Anterior» (el acumulado del mismo periodo del año fiscal anterior), para compararlas mes a mes por FY Month.', visual: 'Gráfico de líneas con FY Month en el eje y las dos medidas.' },
      { texto: 'Crea la medida «Ventas Acumulado Histórico» que acumule el Total Ventas desde el primer mes de los datos (enero de 2016) sin reiniciarse en ningún año.', visual: 'Gráfico de líneas por mes de todo el periodo.' },
      { texto: 'Crea la medida «Mejor Mes del Año Fiscal» que devuelva el número de mes fiscal (FY Month) con mayor Total Ventas dentro de cada año fiscal.', visual: 'Tabla por Financial Year mostrando el FY Month ganador (puedes acompañarla del Total Ventas).' },
      { texto: 'Crea la medida «% Participación Cadena por Año» que exprese qué porcentaje del Total Ventas de cada año calendario representa cada cadena (Chain).', visual: 'Tabla con filas por cadena y columnas por año, o gráfico de barras 100% apiladas.' },
      { texto: 'Crea la medida «Variación Mensual Utilidad %» que exprese el cambio porcentual de la Utilidad de cada mes contra el mes anterior.', visual: 'Gráfico de columnas por mes con formato de porcentaje.' },
      { texto: 'Crea la medida «Diferencia Precio Promedio 2017 vs 2016» que, para cada categoría, calcule cuánto cambió el precio promedio por unidad (Total Ventas / Total Unidades) entre 2017 y 2016, usando CALCULATE con filtros de año.', visual: 'Tabla por categoría con la diferencia (en moneda).' },
      { texto: 'Crea la medida «Meses con Ventas» que cuente en cuántos meses de cada año fiscal (Financial Year) hubo registros de venta.', visual: 'Tabla por Financial Year.' },
      { texto: 'Crea la medida «Ventas Último Trimestre» que sume el Total Ventas de los últimos 3 meses disponibles en los datos (la ventana termina en la fecha más reciente de Dim Calendar), desglosado por categoría.', visual: 'Tabla o gráfico de barras por categoría.' }
    ]
  }
};

// ---------- Soluciones de los proyectos (SOLO el profesor, con contraseña) ----------
const SOLUCIONES = {
  A: [
    { codigo: `Ventas Año Anterior =
CALCULATE(
    [Total Ventas],
    SAMEPERIODLASTYEAR('Dim Calendar'[Date])
)` },
    { codigo: `Variación Interanual % =
DIVIDE(
    [Total Ventas] - [Ventas Año Anterior],
    [Ventas Año Anterior]
)` },
    { codigo: `Ventas Acumuladas Año =
TOTALYTD([Total Ventas], 'Dim Calendar'[Date])` },
    { codigo: `Ventas Acumuladas Trimestre =
TOTALQTD([Total Ventas], 'Dim Calendar'[Date])` },
    { codigo: `Promedio Móvil 3 Meses =
AVERAGEX(
    DATESINPERIOD('Dim Calendar'[Date], MAX('Dim Calendar'[Date]), -3, MONTH),
    [Total Ventas]
)`, nota: 'Como el calendario es mensual (una fila por mes), el promedio se calcula sobre los 3 meses del periodo.' },
    { codigo: `Ventas Mes Anterior =
CALCULATE(
    [Total Ventas],
    DATEADD('Dim Calendar'[Date], -1, MONTH)
)

Variación Mensual % =
DIVIDE(
    [Total Ventas] - [Ventas Mes Anterior],
    [Ventas Mes Anterior]
)` },
    { codigo: `% Participación Categoría =
DIVIDE(
    [Total Ventas],
    CALCULATE([Total Ventas], ALL('Fact Table'[Category]))
)` },
    { codigo: `Ventas Bellings 2017 =
CALCULATE(
    [Total Ventas],
    ALL('Dim Calendar'),
    DATESBETWEEN('Dim Calendar'[Date], DATE(2017, 1, 1), DATE(2017, 12, 31)),
    ALL('Fact Table'[Category]),
    'Fact Table'[Chain] = "Bellings"
)` }
  ],
  B: [
    { codigo: `Ventas Acumuladas Año Fiscal =
TOTALYTD([Total Ventas], 'Dim Calendar'[Date], "06-30")`, nota: 'El tercer argumento de TOTALYTD indica que el año fiscal cierra el 30 de junio.' },
    { codigo: `Utilidad Año Anterior =
CALCULATE(
    [Utilidad],
    SAMEPERIODLASTYEAR('Dim Calendar'[Date])
)

Variación Interanual Utilidad % =
DIVIDE(
    [Utilidad] - [Utilidad Año Anterior],
    [Utilidad Año Anterior]
)` },
    { codigo: `Ranking Categoría por Año =
RANKX(
    ALL('Fact Table'[Category]),
    [Total Ventas]
)`, nota: 'ALL sobre Category conserva el contexto del año del visual, así el ranking se reinicia en cada año.' },
    { codigo: `Ventas Últimos 6 Meses =
CALCULATE(
    [Total Ventas],
    DATESINPERIOD('Dim Calendar'[Date], MAX('Dim Calendar'[Date]), -6, MONTH)
)` },
    { codigo: `Promedio Mensual de Unidades =
AVERAGEX(
    VALUES('Dim Calendar'[Date]),
    [Total Unidades]
)`, nota: 'El calendario es mensual: VALUES devuelve los meses del contexto (el año del visual) y se promedia el Total Unidades de cada mes.' },
    { codigo: `Nivel de Margen =
SWITCH(
    TRUE(),
    [Margen %] >= 0.20, "Alto",
    [Margen %] >= 0.10, "Medio",
    "Bajo"
)` },
    { codigo: `Diferencia vs Margen Total =
[Margen %]
    - CALCULATE([Margen %], ALL('Fact Table'[Chain]))`, nota: '«Margen % Cadena» es la propia medida Margen % evaluada en el contexto de cada cadena del visual; esta diferencia la compara contra el margen general de todas las cadenas.' },
    { codigo: `Ventas Trimestre Año Anterior =
CALCULATE(
    [Total Ventas],
    SAMEPERIODLASTYEAR('Dim Calendar'[Date])
)`, nota: 'Es la misma medida de año anterior; en un visual agrupado por FY Qtr, la comparación resulta trimestre contra trimestre.' }
  ],
  C: [
    { codigo: `Ventas FYTD =
TOTALYTD([Total Ventas], 'Dim Calendar'[Date], "06-30")

Ventas FYTD Año Anterior =
CALCULATE(
    [Ventas FYTD],
    SAMEPERIODLASTYEAR('Dim Calendar'[Date])
)` },
    { codigo: `Ventas Acumulado Histórico =
CALCULATE(
    [Total Ventas],
    FILTER(
        ALL('Dim Calendar'),
        'Dim Calendar'[Date] <= MAX('Dim Calendar'[Date])
    )
)` },
    { codigo: `Mejor Mes del Año Fiscal =
VAR VentasPorMes =
    ADDCOLUMNS(
        VALUES('Dim Calendar'[FY Month]),
        "VentasMes", [Total Ventas]
    )
VAR MaxVentas = MAXX(VentasPorMes, [VentasMes])
RETURN
    MINX(
        FILTER(VentasPorMes, [VentasMes] = MaxVentas),
        'Dim Calendar'[FY Month]
    )` },
    { codigo: `% Participación Cadena por Año =
DIVIDE(
    [Total Ventas],
    CALCULATE([Total Ventas], ALL('Fact Table'[Chain]))
)` },
    { codigo: `Utilidad Mes Anterior =
CALCULATE(
    [Utilidad],
    DATEADD('Dim Calendar'[Date], -1, MONTH)
)

Variación Mensual Utilidad % =
DIVIDE(
    [Utilidad] - [Utilidad Mes Anterior],
    [Utilidad Mes Anterior]
)` },
    { codigo: `Precio Promedio =
DIVIDE([Total Ventas], [Total Unidades])

Precio Promedio 2017 =
CALCULATE(
    [Precio Promedio],
    FILTER(ALL('Dim Calendar'[Date]), YEAR('Dim Calendar'[Date]) = 2017)
)

Precio Promedio 2016 =
CALCULATE(
    [Precio Promedio],
    FILTER(ALL('Dim Calendar'[Date]), YEAR('Dim Calendar'[Date]) = 2016)
)

Diferencia Precio Promedio 2017 vs 2016 =
[Precio Promedio 2017] - [Precio Promedio 2016]` },
    { codigo: `Meses con Ventas =
DISTINCTCOUNT('Fact Table'[Date])`, nota: 'La Fact Table trae fechas mensuales; el conteo distinto de fechas da los meses con registros dentro de cada año fiscal del visual.' },
    { codigo: `Ventas Último Trimestre =
VAR UltimaFecha =
    CALCULATE(MAX('Dim Calendar'[Date]), ALL('Dim Calendar'))
RETURN
    CALCULATE(
        [Total Ventas],
        DATESINPERIOD('Dim Calendar'[Date], UltimaFecha, -3, MONTH)
    )`, nota: 'La ventana cubre junio, julio y agosto de 2017, los últimos 3 meses de los datos.' }
  ]
};

// ---------- Páginas ----------
app.get('/guia', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'guia.html'));
});

app.get('/aprendizaje', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'aprendizaje.html'));
});

app.get('/aprendizajeAlumnos', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'aprendizajeAlumnos.html'));
});

function paginaProyecto(clave) {
  const p = PROYECTOS[clave];
  let preguntasHTML = '';
  p.preguntas.forEach((q, i) => {
    const n = i + 1;
    preguntasHTML +=
      '<section class="pregunta"><h3>Pregunta ' + n + '</h3>' +
      '<p>' + esc(q.texto) + '</p>' +
      '<p class="visual"><strong>Visual sugerido:</strong> ' + esc(q.visual) + '</p>' +
      '<label for="resp' + n + '">Tu código DAX (pega aquí la medida completa):</label>' +
      '<textarea id="resp' + n + '" name="resp' + n + '" placeholder="Nombre de la medida = &#10;..."></textarea>' +
      '<label for="img' + n + '">Imagen del visual que muestra el resultado:</label>' +
      '<input type="file" id="img' + n + '" name="img' + n + '" accept="image/*">' +
      '</section>';
  });
  return headerHTML(p.nombre + ' — Proyectos de DAX') +
    '<main><h1>' + esc(p.nombre) + '</h1>' +
    '<p>' + esc(p.intro) + '</p>' +
    '<p>Trabaja sobre la base <strong>Retail Analysis</strong> y crea primero las <a href="/">medidas base</a> con los nombres indicados en la página de inicio. Apóyate en la <a href="/guia">guía rápida de funciones DAX</a>.</p>' +
    '<form method="POST" action="/enviar" enctype="multipart/form-data">' +
    '<input type="hidden" name="proyecto" value="' + clave + '">' +
    '<label for="nombre">Nombre completo del alumno (obligatorio):</label>' +
    '<input type="text" id="nombre" name="nombre" required placeholder="Ej. María Fernanda López García">' +
    preguntasHTML +
    '<section class="pregunta"><h3>Archivo final del proyecto</h3>' +
    '<p>Sube tu archivo de Power BI con las medidas.</p>' +
    '<label for="archivoFinal">Archivo final (*.pbix):</label>' +
    '<input type="file" id="archivoFinal" name="archivoFinal" accept=".pbix">' +
    '<p><button type="submit" class="btn btn-enviar">Enviar proyecto</button></p>' +
    '</section></form></main>' + FOOTER;
}

app.get('/proyecto-a', (req, res) => res.send(paginaProyecto('A')));
app.get('/proyecto-b', (req, res) => res.send(paginaProyecto('B')));
app.get('/proyecto-c', (req, res) => res.send(paginaProyecto('C')));

// ---------- Recepción de entregas ----------
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024, files: 12 }
});

app.post('/enviar', upload.any(), (req, res) => {
  const nombre = String(req.body.nombre || '').trim();
  const clave = String(req.body.proyecto || '').toUpperCase();
  if (!nombre || !PROYECTOS[clave]) {
    return res.status(400).send(headerHTML('Datos incompletos') +
      '<main><h1>Datos incompletos</h1><p>Escribe tu nombre completo y usa el formulario de uno de los proyectos.</p>' +
      '<p><a href="/">Volver al inicio</a></p></main>' + FOOTER);
  }
  const ahora = new Date();
  const ts = ahora.toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const carpeta = ts + '_' + sanitizeName(nombre) + '_Proyecto-' + clave;
  const dir = path.join(DATA_DIR, carpeta);
  fs.mkdirSync(dir, { recursive: true });

  const filesByField = {};
  (req.files || []).forEach(f => { filesByField[f.fieldname] = f; });

  const respuestas = [];
  PROYECTOS[clave].preguntas.forEach((q, i) => {
    const n = i + 1;
    let imagenNombre = null;
    const img = filesByField['img' + n];
    if (img) {
      imagenNombre = 'pregunta-' + n + '-' + sanitizeFile(img.originalname);
      fs.writeFileSync(path.join(dir, imagenNombre), img.buffer);
    }
    respuestas.push({
      pregunta: n,
      enunciado: q.texto,
      codigoDAX: String(req.body['resp' + n] || ''),
      imagen: imagenNombre
    });
  });

  let archivoFinalNombre = null;
  const af = filesByField['archivoFinal'];
  if (af) {
    archivoFinalNombre = 'archivo-final-' + sanitizeFile(af.originalname);
    fs.writeFileSync(path.join(dir, archivoFinalNombre), af.buffer);
  }

  const registro = {
    alumno: nombre,
    proyecto: PROYECTOS[clave].nombre,
    fecha: ahora.toISOString(),
    respuestas: respuestas,
    archivoFinal: archivoFinalNombre
  };
  fs.writeFileSync(path.join(dir, 'respuestas.json'), JSON.stringify(registro, null, 2), 'utf8');

  res.send(headerHTML('Proyecto enviado') +
    '<main><h1>Proyecto enviado</h1><div class="ok">' +
    '<p>Gracias, <strong>' + esc(nombre) + '</strong>. Tu entrega del <strong>' + esc(PROYECTOS[clave].nombre) +
    '</strong> quedó guardada el ' + esc(ahora.toLocaleString('es-MX')) + '.</p>' +
    '<p>Carpeta de la entrega: <code>' + esc(carpeta) + '</code></p></div>' +
    '<p><a href="/">Volver al inicio</a></p></main>' + FOOTER);
});

// ---------- Lista de envíos (SOLO el profesor, con contraseña) ----------
// La contraseña se define en la variable de entorno CLAVE_PROFESOR (en Railway: Variables).
// Si no está definida, /envios y las descargas no existen para nadie.
function soloProfesor(req, res, next) {
  const clave = process.env.CLAVE_PROFESOR;
  if (!clave) return res.status(404).send('Página no encontrada.');
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Basic ')) {
    const decoded = Buffer.from(auth.slice(6), 'base64').toString('utf8');
    const pass = decoded.slice(decoded.indexOf(':') + 1);
    if (pass === clave) return next();
  }
  res.set('WWW-Authenticate', 'Basic realm="Envios"');
  return res.status(401).send('Acceso solo para el profesor.');
}

app.get('/envios', soloProfesor, (req, res) => {
  let carpetas = [];
  try {
    carpetas = fs.readdirSync(DATA_DIR, { withFileTypes: true })
      .filter(d => d.isDirectory() && fs.existsSync(path.join(DATA_DIR, d.name, 'respuestas.json')))
      .map(d => d.name).sort().reverse();
  } catch (e) { carpetas = []; }

  let filas = '';
  carpetas.forEach(c => {
    let datos = null;
    try { datos = JSON.parse(fs.readFileSync(path.join(DATA_DIR, c, 'respuestas.json'), 'utf8')); } catch (e) {}
    let archivos = [];
    try { archivos = fs.readdirSync(path.join(DATA_DIR, c)).sort(); } catch (e) {}
    const enlaces = archivos.map(a =>
      '<a href="/descargar/' + encodeURIComponent(c) + '/' + encodeURIComponent(a) + '">' + esc(a) + '</a>'
    ).join('<br>');
    filas += '<tr><td>' + esc(datos ? datos.alumno : c) + '</td>' +
      '<td>' + esc(datos ? datos.proyecto : '') + '</td>' +
      '<td>' + esc(datos ? new Date(datos.fecha).toLocaleString('es-MX') : '') + '</td>' +
      '<td>' + enlaces + '</td></tr>';
  });

  res.send(headerHTML('Envíos recibidos') +
    '<main><h1>Envíos recibidos</h1>' +
    (carpetas.length === 0
      ? '<p>Todavía no hay entregas registradas.</p>'
      : '<table><tr><th>Alumno</th><th>Proyecto</th><th>Fecha</th><th>Archivos</th></tr>' + filas + '</table>') +
    '</main>' + FOOTER);
});

app.get('/descargar/:carpeta/:archivo', soloProfesor, (req, res) => {
  const carpeta = path.basename(req.params.carpeta);
  const archivo = path.basename(req.params.archivo);
  const ruta = path.join(DATA_DIR, carpeta, archivo);
  if (!ruta.startsWith(DATA_DIR) || !fs.existsSync(ruta)) {
    return res.status(404).send('Archivo no encontrado.');
  }
  res.download(ruta);
});

// ---------- Soluciones (SOLO el profesor, con contraseña) ----------
app.get('/soluciones', soloProfesor, (req, res) => {
  let cuerpo = '<main><h1>Soluciones de los proyectos</h1>' +
    '<p>Página privada del profesor. Soluciones de referencia sobre las medidas base ' +
    '(Total Ventas, Total Costo, Total Unidades, Utilidad y Margen %); puede haber variantes igualmente válidas.</p>';
  ['A', 'B', 'C'].forEach(clave => {
    const p = PROYECTOS[clave];
    cuerpo += '<h2>' + esc(p.nombre) + '</h2>';
    p.preguntas.forEach((q, i) => {
      const s = SOLUCIONES[clave][i];
      cuerpo += '<section class="pregunta"><h3>Pregunta ' + (i + 1) + '</h3>' +
        '<p>' + esc(q.texto) + '</p>' +
        '<pre>' + esc(s.codigo) + '</pre>' +
        (s.nota ? '<p class="visual">' + esc(s.nota) + '</p>' : '') +
        '</section>';
    });
  });
  cuerpo += '</main>';
  res.send(headerHTML('Soluciones — Proyectos de DAX') + cuerpo + FOOTER);
});

app.listen(PORT, () => {
  console.log('Proyectos de DAX escuchando en el puerto ' + PORT + ' · Datos en: ' + DATA_DIR);
});
