// ============================================================
// CICLO LECTIVO: el único lugar donde se cambia el año.
// Para pasar a un año nuevo, seguí ACTUALIZAR.md (en la raíz del repo).
// Las fechas van como 'MM-DD'; el año se toma de `anio`.
// ============================================================

export const CICLO = {
  /** Año del ciclo lectivo que muestra la web. */
  anio: 2027,

  /** Resolución del CGE que aprueba el calendario escolar de ese año. */
  resolucion: '2242/26',
  fechaEmision: '03 de diciembre de 2026',
  expediente: 'Expediente Grabado Nº 3505178',

  /** PDF oficial, guardado dentro de la carpeta public/ (la ruta empieza en /). */
  pdf: '/assets/aistudio/resolucion_2242-26_cge_f7a6d63c.pdf',

  /** Inicio y fin de clases (Inicial, Primario y Secundario). */
  inicioClases: '03-01',
  finClases: '12-22',

  /** Receso de invierno, desde y hasta (inclusive). */
  recesoInvierno: { desde: '07-12', hasta: '07-23' },

  /** Otros días sin clases que se pintan como receso en el calendario. */
  diasSinClases: ['09-11', '09-21'],
};

/** Número corto de la resolución, por ejemplo "2242". */
export const RES_NUMERO = CICLO.resolucion.split('/')[0];

/** Arma una fecha ISO del ciclo: isoCiclo('03-01') -> '2027-03-01'. */
export function isoCiclo(mmdd: string): string {
  return `${CICLO.anio}-${mmdd}`;
}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** Fecha legible: fechaLarga('03-01') -> '01 de marzo'. */
export function fechaLarga(mmdd: string): string {
  const [m, d] = mmdd.split('-').map(Number);
  return `${String(d).padStart(2, '0')} de ${MESES[m - 1]}`;
}

/** Días del mes en el año del ciclo (tiene en cuenta los bisiestos). */
export function diasDelMes(mes: number): number {
  return new Date(CICLO.anio, mes, 0).getDate();
}

/** Día de la semana del 1.º del mes: 0 = lunes ... 6 = domingo. */
export function primerDiaSemana(mes: number): number {
  return (new Date(CICLO.anio, mes - 1, 1).getDay() + 6) % 7;
}
