# Cómo pasar la web a un año nuevo

Cada diciembre el CGE aprueba por resolución el calendario escolar del año siguiente. Esta guía dice qué cambiar para que la web muestre el ciclo nuevo. Está pensada para 2028, pero sirve para cualquier año.

**Tiempo estimado:** una tarde. Casi todo el trabajo es pasar las fechas de la resolución nueva a los archivos de datos y revisarlas.

## Lo que se cambia y lo que no

| Archivo | Qué tiene | ¿Se toca cada año? |
|---|---|---|
| `src/data/ciclo.ts` | Año, número de resolución, PDF, inicio y fin de clases, recesos | **Sí**, son 10 renglones |
| `public/` | El PDF oficial | **Sí**, se agrega el nuevo |
| `src/data/efemerides.ts` | Las efemérides del Capítulo XI | **Sí**, con ayuda de IA (paso 4) |
| `src/data/cronograma.ts` | Jornadas, recesos y cronograma por nivel | **Sí**, con ayuda de IA (paso 5) |
| `src/main.ts`, `index.html`, `src/components/` | La web en sí | **No**: toman el año de `ciclo.ts` |

La web calcula sola los días de cada mes (febrero de 2028 tiene 29) y en qué día de la semana empieza cada uno. No hay que tocar eso.

## Pasos

### 1. Conseguí la resolución nueva

Bajá el PDF de la resolución del CGE que aprueba el "Calendario Escolar 2028". Anotá su número (por ejemplo `1234/27`), la fecha de emisión y el número de expediente.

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

`src/data/efemerides.ts` tiene una entrada por efeméride. Muchas se repiten de un año al otro, pero la resolución puede sumar, sacar o cambiar la forma de alguna. Lo más rápido es pedírselo a una IA (Claude, Gemini) con el PDF adjunto y este pedido:

> Te adjunto la resolución del CGE de Entre Ríos que aprueba el calendario escolar 2028 y el archivo `efemerides.ts` de 2027. Actualizá el arreglo `EFEMERIDES` según el Capítulo XI de la resolución nueva. Mantené exactamente la interfaz `Efemeride` y el formato de cada entrada. Usá `iso(mes, día)` para las fechas. En `normativa` poné la norma que cita la resolución, o "Resolución Nº 1234/27 CGE" si no cita otra. No inventes efemérides: si algo no está en el PDF, no va. Al final, listame qué efemérides agregaste, cuáles sacaste y a cuáles les cambió la forma (F1, F2, F3).

Revisá esa lista contra el PDF antes de aceptar el archivo. Actualizá también los resúmenes de cada mes en `MONTHS_BASE`, al principio del mismo archivo.

### 5. Actualizá el cronograma

En `src/data/cronograma.ts` cambian cada año:

- `JORNADAS`: las jornadas institucionales e interinstitucionales.
- `RECESOS`: recesos y días sin clases.
- `NIVELES_CRONOGRAMA`: los períodos e hitos de cada capítulo (I a X).
- `marcoLegal` dentro de `DOCUMENTO_OFICIAL`, si cambió el Plan Educativo o las resoluciones del CFE.

Sirve el mismo pedido a la IA, adaptado a los Capítulos I a X.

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
