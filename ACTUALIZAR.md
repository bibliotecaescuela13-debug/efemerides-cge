# Cómo pasar la web a un año nuevo

Cada diciembre el CGE aprueba por resolución el calendario escolar del año siguiente. Esta guía dice qué cambiar para que la web muestre el ciclo nuevo. Está pensada para 2028, pero sirve para cualquier año.

**Tiempo estimado:** una tarde. Casi todo el trabajo es pasar las fechas de la resolución nueva a los archivos de datos y revisarlas.

## Lo que se cambia y lo que no

| Archivo | Qué tiene | ¿Se toca cada año? |
|---|---|---|
| `src/data/ciclo.ts` | Año, número de resolución, PDF, inicio y fin de clases, recesos | **Sí**, son 10 renglones |
| `public/` | El PDF oficial | **Sí**, se agrega el nuevo |
| `datos/efemerides-AAAA.csv` | Las efemérides en planilla, para revisar | **Sí**, se arma la del año nuevo (paso 4) |
| `src/data/efemerides.ts` | Las efemérides del Capítulo XI | **Sí**, con ayuda de IA (paso 4) |
| `src/data/cronograma.ts` | Jornadas, recesos y cronograma por nivel | **Sí**, con ayuda de IA (paso 5) |
| `src/main.ts`, `index.html`, `src/components/` | La web en sí | **No**: toman el año de `ciclo.ts` |

La web calcula sola los días de cada mes (febrero de 2028 tiene 29) y en qué día de la semana empieza cada uno. No hay que tocar eso.

## Pasos

### 1. Conseguí la resolución nueva

Bajá el PDF de la resolución del CGE que aprueba el "Calendario Escolar 2028". Anotá su número (por ejemplo `1234/27`), la fecha de emisión y el número de expediente.

El PDF no necesita conversión: se usa tal cual, como botón de descarga y como fuente para la IA. Tené en cuenta una cosa: suele ser un escaneo con texto reconocido por OCR, y ese texto trae errores ("Dla" por "Día", "Lev" por "Ley", "Belqrano" por "Belgrano", acentos perdidos). Por eso las fechas no se copian a mano del PDF: se pasan primero a una planilla que revisás (paso 4).

### 2. Agregá el PDF

Copialo a `public/resoluciones/`, con un nombre simple, por ejemplo:

```
public/resoluciones/resolucion-1234-27-cge.pdf
```

Podés borrar el PDF del año anterior o dejarlo: si no lo nombra ningún archivo, no molesta.

### 3. Editá `src/data/ciclo.ts`

Es el único archivo con el año escrito. Cambiá los valores:

```ts
export const CICLO = {
  anio: 2028,
  resolucion: '1234/27',
  fechaEmision: '05 de diciembre de 2027',
  expediente: 'Expediente Grabado Nº 0000000',
  pdf: '/resoluciones/resolucion-1234-27-cge.pdf',
  inicioClases: '03-01',
  finClases: '12-21',
  recesoInvierno: { desde: '07-10', hasta: '07-21' },
  diasSinClases: ['09-11', '09-21'],
};
```

Las fechas van como `MM-DD`, sin el año. Los valores de arriba son un ejemplo: copiá los de la resolución.

### 4. Actualizá las efemérides

Se hace en dos vueltas, con una planilla en el medio para revisar con calma.

**4a. Del PDF a una planilla.** En `datos/efemerides-2027.csv` está el año anterior, una fila por efeméride, con estas columnas:

| Columna | Qué va | Ejemplo |
|---|---|---|
| `id` | Identificador; si la efeméride ya existía, se deja igual | `feb-03-caseros` |
| `mes`, `dia` | Fecha de inicio, en números | `2`, `3` |
| `mes_fin`, `dia_fin` | Solo para semanas o meses; si no, vacío | `4`, `7` |
| `tipo` | `dia`, `semana` o `mes` | `dia` |
| `titulo` | Como figura en el Capítulo XI, ya corregido | `Batalla de Caseros (1852)` |
| `formas` | `F1`, `F2`, `F3` separadas por espacio | `F1 F2 F3` |
| `niveles` | Como lo dice la resolución | `Todos los niveles y modalidades` |
| `normativa` | La ley o resolución que cita | `Ley 26.110` |

Pasale a la IA el PDF nuevo y ese CSV con este pedido:

> Te adjunto la resolución del CGE de Entre Ríos que aprueba el calendario escolar 2028 y el CSV de efemérides de 2027. Armá `efemerides-2028.csv` con las mismas columnas, a partir del Capítulo XI. Si una efeméride ya existía, conservá su `id`. Corregí los errores de OCR del PDF (acentos, "Lev" por "Ley", etc.). No inventes nada: si algo no está en el PDF, no va. Al final, listame qué filas agregaste, cuáles sacaste y a cuáles les cambió la fecha o la forma.

Guardalo como `datos/efemerides-2028.csv`. Abrilo en Google Sheets o LibreOffice y revisalo contra el PDF, mes por mes. Este es el paso que más importa: lo que quede bien acá queda bien en la web.

**4b. De la planilla al código.** Pasale a la IA el CSV revisado y `src/data/efemerides.ts`:

> Actualizá el arreglo `EFEMERIDES` de este archivo con el CSV adjunto, que ya está revisado. Mantené exactamente la interfaz `Efemeride`. Para las filas cuyo `id` ya existe, conservá la `description` actual. Para las nuevas, escribí una `description` breve y neutra. Usá `iso(mes, día)` para las fechas. No cambies nada que no esté en el CSV.

Actualizá también los resúmenes de cada mes en `MONTHS_BASE`, al principio del mismo archivo.

Dejá el CSV de 2028 en `datos/`: el año que viene es el punto de partida.

### 5. Actualizá el cronograma

En `src/data/cronograma.ts` cambian cada año:

- `JORNADAS`: las jornadas institucionales e interinstitucionales.
- `RECESOS`: recesos y días sin clases.
- `NIVELES_CRONOGRAMA`: los períodos e hitos de cada capítulo (I a X).
- `marcoLegal` dentro de `DOCUMENTO_OFICIAL`, si cambió el Plan Educativo o las resoluciones del CFE.

Pasale a la IA el PDF y `cronograma.ts`, con un pedido como el del paso 4b, adaptado a los Capítulos I a X. Revisá las fechas que cambió contra el PDF.

### 6. Probá en tu compu

```bash
npm install
npm run lint
npm run dev
```

Abrí `http://localhost:3000` y revisá:

- [ ] El encabezado y el pie dicen 2028.
- [ ] El botón del PDF abre la resolución nueva.
- [ ] Febrero tiene 29 días y el 1 de marzo de 2028 cae miércoles.
- [ ] El receso de invierno aparece pintado en las fechas correctas.
- [ ] El Explorador muestra la cantidad de efemérides que esperabas.
- [ ] Tres o cuatro fechas al azar coinciden con el PDF.

Si `npm run lint` marca un error, casi siempre es una coma o una comilla de más en los archivos de datos.

### 7. Publicá

Subí los cambios a la rama `main` de GitHub. Netlify detecta el cambio y publica la web nueva solo, en unos minutos.

Si preferís revisarla antes de que salga al público, subí los cambios a otra rama y abrí un pull request: Netlify arma una vista previa con su propio link. Cuando esté bien, unís el pull request y se publica.

## Si sale algo mal

Netlify guarda cada publicación. Desde el panel del sitio, en **Deploys**, podés volver a la versión anterior con un clic mientras corregís.
