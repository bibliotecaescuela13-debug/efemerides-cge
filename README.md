# Efemérides CGE 2027

Calendario oficial de efemérides escolares 2027 de Entre Ríos, en una web que se puede recorrer, buscar y llevar al aula.

Toma como fuente la **Resolución N.º 2242/26 del Consejo General de Educación** (Capítulo XI y cronogramas por nivel y modalidad), aprobada el 3 de diciembre de 2026. El PDF oficial viene incluido en la app.

> Herramienta independiente, hecha por un bibliotecario escolar. No es un sitio oficial del CGE: ante cualquier duda, vale lo que dice la resolución.

## Qué hace

- **Inicio:** las efemérides de hoy, las próximas fechas y un resumen del año mes por mes.
- **Calendario:** la grilla de 2027, de febrero a diciembre, con el receso de invierno (12 al 23 de julio). Se filtra por forma de realización y se imprime el día.
- **Explorador:** las 215 efemérides en una tabla con buscador (por ejemplo: Malvinas, Urquiza, ESI, Chamamé).
- **Mi agenda:** marcá las fechas que te interesan. Quedan guardadas en tu navegador, sin cuentas ni servidores.
- **Cronograma:** los diez capítulos por nivel y modalidad, con sus períodos e hitos.
- **Cartelera:** arma una placa de cualquier efeméride con el pie de tu escuela o biblioteca y la descarga en SVG, lista para imprimir o compartir.

Cada fecha muestra su **forma de realización** (F1, F2 o F3), el nivel al que corresponde y la normativa que la respalda.

## Cómo está hecha

- TypeScript sin frameworks y Vite.
- Los datos están en archivos propios, fáciles de revisar y corregir:
  - `src/data/efemerides.ts`: cada efeméride con su fecha, forma, nivel y normativa.
  - `src/data/cronograma.ts`: formas de realización y cronogramas por nivel.
- La navegación usa rutas con `#` (`#/calendario`, `#/explorador`...), así que funciona como sitio estático.
- Prototipada con Google AI Studio y Gemini, y revisada a mano contra la resolución.

## Correrla en tu compu

Necesitás Node.js 20 o más nuevo.

```bash
npm install
npm run dev
```

Se abre en `http://localhost:3000`.

Para generar la versión publicable:

```bash
npm run build
```

Queda en la carpeta `dist/`, lista para subir a Netlify, Vercel o GitHub Pages.

## Corregir una fecha

1. Buscá la efeméride en `src/data/efemerides.ts`.
2. Cambiá el dato y anotá en `normativa` de dónde sale.
3. Corré `npm run lint` para chequear que no se rompió nada.

## Pasar a un año nuevo

El año, la resolución y las fechas clave están en un solo archivo: `src/data/ciclo.ts`. La web calcula sola los días de cada mes y los años bisiestos. Los pasos completos para cargar el calendario de 2028 (o el que venga) están en [ACTUALIZAR.md](ACTUALIZAR.md).

## Autor

Walter Cuesta, bibliotecario escolar y desarrollador web, Entre Ríos.
