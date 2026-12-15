export interface FormaDefinicion {
  code: 'F1' | 'F2' | 'F3';
  name: string;
  shortLabel: string;
  colorHex: string;
  textHex: string;
  summary: string;
  detail: string;
}

export interface HitoItem {
  fecha: string;
  actividad: string;
  normativa?: string;
}

export interface NivelCronograma {
  id: string;
  capitulo: string;
  nombre: string;
  resumen: string;
  periodos: { label: string; rango: string }[];
  hitos: HitoItem[];
}

export const DOCUMENTO_OFICIAL = {
  organismo: 'Consejo General de Educación · Provincia de Entre Ríos',
  resolucion: 'Resolución Nº 2242 CGE',
  fechaEmision: '03 de diciembre de 2026',
  expediente: 'Expediente Grabado Nº 3505178',
  marcoLegal:
    'Ley de Educación Provincial Nº 9.890 (Art. 166 inc. h) · Plan Educativo Provincial 2023–2027 (Res. Nº 0860/24 CGE) · Res. CFE Nº 508/25 y Nº 529/26',
  pdfPath: '/assets/aistudio/resolucion_2242-26_cge_f7a6d63c.pdf',
};

export const FORMAS_CONMEMORACION: FormaDefinicion[] = [
  {
    code: 'F1',
    name: 'Forma 1 · Acto solemne',
    shortLabel: 'F1 · Acto solemne',
    colorHex: '#1D64D8',
    textHex: '#FFFFFF',
    summary: 'Conmemoración el mismo día en 2 horas de clase de cada turno, sin suspensión de actividades.',
    detail:
      'Si la conmemoración fuese día no laborable, el acto se realizará el día hábil anterior. Serán solemnes con la Bandera de Ceremonias ubicada en el lugar de honor, acompañada de la Bandera de Entre Ríos y otras banderas si las hubiere, entonándose el Himno Nacional Argentino y la Marcha de Entre Ríos.',
  },
  {
    code: 'F2',
    name: 'Forma 2 · Clase alusiva',
    shortLabel: 'F2 · Clase alusiva',
    colorHex: '#22986B',
    textHex: '#FFFFFF',
    summary: 'Clase alusiva en el aula, a cargo de docentes del curso en el horario asignado de clases.',
    detail:
      'Se desarrolla en el aula en el horario asignado al dictado de clases u otras actividades, abordando los objetivos históricos, cívicos, científicos o culturales de la fecha con participación activa del estudiantado.',
  },
  {
    code: 'F3',
    name: 'Forma 3 · Cartelera e iniciativa transversal',
    shortLabel: 'F3 · Cartelera / Transversal',
    colorHex: '#A98BF7',
    textHex: '#0A0A0A',
    summary: 'Cartelera destacada al inicio de la jornada o referencia en el izamiento/arrío de la bandera.',
    detail:
      'Se colocará al inicio de la jornada escolar en un lugar destacado y perfectamente visible para toda la comunidad educativa, o mediante breve referencia durante el izamiento/arrío. Incluye las iniciativas pedagógicas transversales planificadas en el Proyecto Político Pedagógico Institucional.',
  },
];

export const RECESOS_2027 = [
  { rango: '12 al 23 de julio', nombre: 'Receso de invierno', nota: 'En todos los niveles y modalidades del CGE.' },
  { rango: '11 de septiembre', nombre: 'Día del Maestro', nota: 'Receso escolar en homenaje a Domingo F. Sarmiento.' },
  { rango: '21 de septiembre', nombre: 'Día del Estudiante', nota: 'Receso escolar para estudiantes.' },
  {
    rango: 'Según Ley Nacional',
    nombre: 'Feriados nacionales y días no laborables',
    nota: 'Establecidos por Ley Nacional Nº 27.399 y decreto correspondiente a feriados 2027.',
  },
  {
    rango: '1 por localidad',
    nombre: 'Festividad local fundacional, civil o religiosa',
    nota: 'Declarada por ordenanza, resolución o disposición, con previa aprobación de DDE o Dirección de Gestión Privada.',
  },
  {
    rango: 'Según Poder Ejecutivo',
    nombre: 'Feriados provinciales y asuetos escolares',
    nota: 'Dispuestos por el Gobierno de la Provincia de Entre Ríos.',
  },
];

export const JORNADAS_2027: HitoItem[] = [
  {
    fecha: '16 de febrero',
    actividad: 'Jornada Regional de Educación 2027 (docentes, directivos y supervisores de todos los niveles y modalidades, modalidad híbrida).',
  },
  {
    fecha: '19 de febrero',
    actividad: 'Primera Jornada Interinstitucional 2027 (equipos de conducción, presencial o híbrida, sin suspensión de actividades).',
  },
  {
    fecha: '26 de febrero',
    actividad: 'Primera Jornada Institucional 2027 (día único presencial de 4 h en Inicial, Primario, Secundario y modalidades; Superior: 01 al 05 de marzo).',
  },
  {
    fecha: '08 al 12 de marzo',
    actividad: 'Primera Jornada Institucional de las Áreas (Música, Artes Visuales, Tecnología, Ed. Física y talleristas Nina; 3 h, sin suspensión).',
  },
  {
    fecha: '24 al 28 de mayo',
    actividad: 'Jornada Preinstitucional 2027 (supervisores y equipos técnicos de niveles y modalidades, sin suspensión).',
  },
  {
    fecha: '31 de mayo al 04 de junio',
    actividad: 'Segunda Jornada Interinstitucional 2027 (supervisores y directores, sin suspensión).',
  },
  {
    fecha: '11 de junio',
    actividad: 'Segunda Jornada Institucional 2027 (día único presencial con suspensión de actividades; Superior: 14 al 18 de junio).',
  },
  {
    fecha: '28 de junio al 02 de julio',
    actividad: 'Segunda Jornada Institucional de las Áreas (3 h, un día a elección en Nivel Primario, sin suspensión).',
  },
  {
    fecha: '13 al 17 de septiembre',
    actividad: 'Jornada Preinstitucional 2027 (supervisores y equipos técnicos de niveles y modalidades, sin suspensión).',
  },
  {
    fecha: '20 al 24 de septiembre',
    actividad: 'Tercera Jornada Interinstitucional 2027 (supervisores y directores, sin suspensión).',
  },
  {
    fecha: '01 de octubre',
    actividad: 'Tercera Jornada Institucional 2027 (día único presencial con suspensión de actividades; Superior: 04 al 08 de octubre).',
  },
];

export const NIVELES_CRONOGRAMA: NivelCronograma[] = [
  {
    id: 'general',
    capitulo: 'Capítulo I',
    nombre: 'Cronograma General',
    resumen: 'Fechas estructurales del Ciclo Lectivo 2027 para todos los niveles, modalidades y tipos de gestión del CGE.',
    periodos: [
      { label: 'Inicio de clases (Inicial, Primario, Secundario)', rango: '01 de marzo de 2027' },
      { label: 'Inicio año académico (Nivel Superior)', rango: '08 de marzo de 2027' },
      { label: 'Receso de Invierno', rango: '12 al 23 de julio de 2027' },
      { label: 'Finalización y cierre de ciclo', rango: 'Inicial 07/12 · Primario/Secundario 22/12' },
    ],
    hitos: [
      { fecha: '05 de febrero', actividad: 'Finalización de las Acciones de Verano 2026–2027.' },
      { fecha: '11 de febrero', actividad: 'Presentación de equipos de supervisión, equipos directivos y equipos docentes de todos los niveles y modalidades.' },
      { fecha: '16 de febrero', actividad: 'Jornadas Regionales de Educación 2027 (modalidad híbrida).' },
      { fecha: '15 feb al 31 mar', actividad: 'Nominalización y matriculación obligatoria en Legajo Único de Alumnos (LUA SAGE).' },
      { fecha: '15 feb al 16 abr', actividad: 'Validación de estudiantes en SAGE por parte de madres, padres, tutores o responsables.', normativa: 'Res. Nº 705/25 CGE' },
      { fecha: '08 al 19 de marzo', actividad: 'Asamblea Anual Ordinaria para actualización de Acuerdos Escolares de Convivencia (AEC).', normativa: 'Res. Nº 1692/09 y 1020/13 CGE' },
      { fecha: '05 al 09 de abril', actividad: 'Primera Semana de la ESI. Entrega de Proyectos Institucionales de ESI (PIESI).', normativa: 'Ley 26.150 · Res. 5063/18 CGE' },
      { fecha: '03 may al 02 jul', actividad: 'Relevamiento Anual de Escuelas (RA 2027): lanzamiento 03/05, carga desde 06/05 y cierre 02/07.' },
      { fecha: '20 al 24 de septiembre', actividad: 'Semana "Educar en Igualdad" para la prevención y erradicación de la violencia de género.', normativa: 'Ley Nac. Nº 27.234/15' },
      { fecha: '27 sep al 01 oct', actividad: 'Segunda Semana de la ESI: socialización y visibilización con familias y comunidad.' },
      { fecha: 'Octubre y Noviembre', actividad: 'Operativo Nacional Aprender Secundaria 2027 (octubre, censal) y Operativo Piloto Aprender Primaria 3.º y 6.º (noviembre).', normativa: 'Res. CFE Nº 515/26' },
      { fecha: 'Desde 06 de diciembre', actividad: 'Actos de colación para todos los niveles, modalidades y tipos de gestión.' },
      { fecha: '22 de diciembre', actividad: 'Finalización de clases con cierre diversificado de trayectorias en Primario y Secundario. Fin de actividades escolares.' },
      { fecha: '23 de diciembre', actividad: 'Inicio de Receso de Verano y comienzo de Acciones de Verano 2027–2028.' },
    ],
  },
  {
    id: 'inicial',
    capitulo: 'Capítulo II',
    nombre: 'Nivel Inicial',
    resumen: 'Períodos de inicio y seguimiento de trayectorias, Plan Provincial de Alfabetización Cohorte 2027 y el Juego como pilar cultural.',
    periodos: [
      { label: 'Período de Inicio', rango: '01/03/27 al 31/03/27' },
      { label: 'Primer Período', rango: '01/04/27 al 09/07/27' },
      { label: 'Segundo Período', rango: '26/07/27 al 03/12/27' },
      { label: 'Profesionalización Docente', rango: '09/12/27 al 17/12/27' },
    ],
    hitos: [
      { fecha: 'Febrero', actividad: 'Finalización de entrevistas con familias, organización de legajos y articulación inter salas/interniveles.' },
      { fecha: 'Marzo', actividad: 'Envío de Planilla de Organización Institucional (POI) digital y papel.', normativa: 'Res. Nº 3581/18 CGE' },
      { fecha: 'Abril', actividad: 'Inicio del Plan Provincial de Alfabetización de Nivel Inicial, Cohorte 2027.' },
      { fecha: '20 al 23 de abril', actividad: 'Socialización del informe evaluativo del Período de Inicio.', normativa: 'Res. Nº 4385/11 y 1800/22 CGE' },
      { fecha: 'Mayo', actividad: 'Mes de la Educación Inicial (Semana conmemorativa del 03 al 07 de mayo en Cap. XI).' },
      { fecha: '17 al 23 de agosto', actividad: 'Socialización del informe evaluativo del Primer Período.', normativa: 'Res. Nº 4385/11 CGE' },
      { fecha: 'Septiembre / Octubre', actividad: 'Inscripción de niños/as (grupo de prioridad en septiembre y general en octubre).', normativa: 'Res. Nº 3945/10 CGE' },
      { fecha: '18 de octubre', actividad: 'Inicio de evaluación censal de conciencia fonológica, vocabulario y sistema de escritura (salas de 5 años).' },
      { fecha: '07 de diciembre', actividad: 'Finalización de las actividades escolares de los niños de Nivel Inicial.' },
      { fecha: '09 al 16 de diciembre', actividad: 'Socialización a familias del informe evaluativo del Segundo Período y actos de colación.' },
    ],
  },
  {
    id: 'primario',
    capitulo: 'Capítulo III',
    nombre: 'Nivel Primario',
    resumen: 'Trimestres, boletines digitales en SAGE, fluidez lectora, alfabetización e instancias de intensificación de aprendizajes.',
    periodos: [
      { label: 'Primer Trimestre', rango: '01/03/27 al 28/05/27' },
      { label: 'Segundo Trimestre', rango: '31/05/27 al 10/09/27' },
      { label: 'Tercer Trimestre', rango: '13/09/27 al 22/12/27' },
      { label: 'Intensificación de saberes', rango: '12–19 feb · 06–17 dic · Feb 2028' },
    ],
    hitos: [
      { fecha: '12 al 19 de febrero', actividad: 'Instancias de intensificación e integración de saberes para Nivel Primario.', normativa: 'Res. Nº 920/19 CGE' },
      { fecha: '01 al 12 de marzo', actividad: 'Jornadas escuela, familia y comunidad para actualizar el contrato pedagógico.' },
      { fecha: '01 de marzo', actividad: 'Inicio del primer trimestre y del Plan Provincial de Alfabetización de Nivel Primario.' },
      { fecha: '19 al 23 de abril', actividad: 'Carga en SAGE del primer informe pedagógico "Seguimiento de la trayectoria escolar".', normativa: 'Res. 0920/19 y 1800/22 CGE' },
      { fecha: '07 al 11 de junio', actividad: 'Socialización de boletines digitales a familias y estudiantes (1er trimestre).', normativa: 'Res. Nº 1800/22 CGE' },
      { fecha: '20 al 24 de septiembre', actividad: 'Socialización de boletines digitales a familias y estudiantes (2do trimestre).' },
      { fecha: '18 al 22 de octubre', actividad: 'Semana de implementación de la evaluación de fluidez lectora en 2do grado.' },
      { fecha: '06 al 17 de diciembre', actividad: 'Período de intensificación de aprendizajes e informe para Nivel Primario.' },
      { fecha: '06 al 22 de diciembre', actividad: 'Carga en LUA SAGE y cierre diversificado de trayectorias (desde el 3 de diciembre).' },
    ],
  },
  {
    id: 'secundario',
    capitulo: 'Capítulo IV',
    nombre: 'Nivel Secundario',
    resumen: 'Trimestres, comisiones evaluadoras, Red Secundarias Innovadoras, Programa ACOMPAÑAR, ATACALAR y Centros de Estudiantes.',
    periodos: [
      { label: 'Primer Trimestre', rango: '01/03/27 al 28/05/27' },
      { label: 'Segundo Trimestre', rango: '31/05/27 al 10/09/27' },
      { label: 'Tercer Trimestre', rango: '13/09/27 al 22/12/27' },
      { label: 'Integración de saberes', rango: '24–28 may · 06–10 sep · 29 nov–3 dic' },
    ],
    hitos: [
      { fecha: '15 al 25 de febrero', actividad: 'Revisión y Comisión Evaluadora (espacios pendientes, regulares, previos, libres y movilidad).' },
      { fecha: '01 de marzo', actividad: 'Inicio del primer trimestre y del Programa Red Secundarias Innovadoras.' },
      { fecha: '31 de marzo', actividad: 'Cierre de carga de títulos de egresados y envío de planillas a Departamento Títulos.', normativa: 'Res. Nº 059/08 CFE' },
      { fecha: 'Abril', actividad: 'Inicio Red de Escuelas que Transforman, Programa ACOMPAÑAR y Asambleas de Centros de Estudiantes.', normativa: 'Ley Prov. Nº 10.215' },
      { fecha: '05 al 09 de abril', actividad: 'Comisión Evaluadora para egresados con espacios pendientes (sin suspensión).' },
      { fecha: '28 jun al 02 jul', actividad: 'Comisión Evaluadora (egresados, previos, libres y movilidad estudiantil).' },
      { fecha: '30 ago al 03 sep', actividad: 'Comisión Evaluadora para estudiantes que finalizaron el nivel con espacios pendientes.' },
      { fecha: '23 al 29 de noviembre', actividad: 'Comisión Evaluadora previa al período de intensificación.' },
      { fecha: '06 al 17 de diciembre', actividad: 'Período de revisión y evaluación ante comisión evaluadora (regulares y libres concurrentes).', normativa: 'Res. 1582/11 y 1834/25 CGE' },
    ],
  },
  {
    id: 'tecnica',
    capitulo: 'Capítulo V',
    nombre: 'Educación Técnico Profesional',
    resumen: 'Escuelas Técnicas, Agrotécnicas y Formación Profesional: seguridad e higiene, Registro Federal ETP y muestra anual.',
    periodos: [
      { label: 'Primer Trimestre', rango: '01/03/27 al 28/05/27' },
      { label: 'Segundo Trimestre', rango: '31/05/27 al 10/09/27' },
      { label: 'Tercer Trimestre', rango: '13/09/27 al 22/12/27' },
      { label: 'Semana ETP · Muestra', rango: '08 al 12 de noviembre de 2027' },
    ],
    hitos: [
      { fecha: '17 de febrero', actividad: 'Conformación y/o renovación del Comité de Seguridad e Higiene.', normativa: 'Res. Nº 2417/12 CGE' },
      { fecha: '15 al 23 de marzo', actividad: 'Segunda semana obligatoria de revisión y evaluación ante comisión para Sector de Tecnologías específicas del Ciclo Básico.' },
      { fecha: '03 may al 30 jun', actividad: 'Inscripción al Registro Federal de instituciones educativas de Educación Técnico Profesional.' },
      { fecha: '30 ago al 03 sep', actividad: 'Comisión Evaluadora para egresados con espacios pendientes (sin suspensión).' },
      { fecha: '08 al 12 de noviembre', actividad: 'Semana de la Educación Técnico Profesional: Muestra de Trabajos en las instituciones.' },
      { fecha: '29 nov al 03 dic', actividad: 'Período de intensificación de saberes, revisión, acompañamiento y apoyo en espacios pendientes.' },
    ],
  },
  {
    id: 'adultos',
    capitulo: 'Capítulo VI',
    nombre: 'Jóvenes y Adultos · Oportunidades · Encierro',
    resumen: 'Educación Permanente de Jóvenes y Adultos (EPJA), Formación Profesional, Programa Oportunid@des y Contextos de Privación de Libertad.',
    periodos: [
      { label: 'Inicio clases y Módulos', rango: '01 al 05 de marzo de 2027' },
      { label: '1.º y 2.º Cuatrimestre FP/CL', rango: '01/03–30/06 · 02/08–10/12/27' },
      { label: 'Trimestres Secundaria EPJA', rango: '01/03–28/05 · 31/05–10/09 · 13/09–22/12' },
      { label: 'Ingreso Modular Primaria', rango: 'Abierto todo el año (Res. 2860/22)' },
    ],
    hitos: [
      { fecha: '10 al 22 de febrero', actividad: 'Mesas de Evaluación de Proyectos de Acciones del Programa Oportunid@des.' },
      { fecha: '15 al 19 de febrero', actividad: 'Presentación de instructores (15/02), difusión de perfiles e inscripción de Formación Profesional y Cap. Laboral.' },
      { fecha: '01 de marzo', actividad: 'Inicio de clases, 1.º cuatrimestre de Formación Profesional y módulos en Primaria y Oportunidades (01 al 05/03).' },
      { fecha: '26 al 30 de julio', actividad: 'Difusión e inscripción al 2.º cuatrimestre de Formación Profesional y Capacitación Laboral.' },
      { fecha: '02 al 09 de agosto', actividad: 'Inicio 2.º cuatrimestre FP/CL (02/08) e inicio de cursado del Programa Oportunidades en Cohortes y módulos (03 al 09/08).' },
      { fecha: 'Septiembre', actividad: 'Mes de la Educación Permanente de Jóvenes y Adultos y socialización de experiencias de alfabetización.' },
      { fecha: '27 oct al 01 nov', actividad: 'Comisión Evaluadora del Programa Oportunid@des: Acceso Digital a la Educación Secundaria.' },
      { fecha: '10 de diciembre', actividad: 'Finalización del segundo cuatrimestre y de las clases de Formación Profesional y Capacitación Laboral.' },
    ],
  },
  {
    id: 'especial',
    capitulo: 'Capítulo VII',
    nombre: 'Educación Especial',
    resumen: 'Escuelas y Centros de Educación Integral (EEI / CEI / EPEI), configuraciones de apoyo y procesos de inclusión escolar.',
    periodos: [
      { label: 'Primer Trimestre / 1er Cuatrim.', rango: '01/03–28/05/27 (Cuatrim. al 28/06)' },
      { label: 'Segundo Trimestre / 2do Cuatrim.', rango: '31/05–10/09/27 (2do Cuatrim. desde 29/06)' },
      { label: 'Cierre 3° Trim. / 2° Cuatrim.', rango: '17 de diciembre (cierre diversif. desde 03/12)' },
      { label: 'Puertas abiertas', rango: '09 de agosto · 04 al 08 de octubre' },
    ],
    hitos: [
      { fecha: 'Febrero', actividad: 'Organización de agrupamientos y configuraciones de apoyo.', normativa: 'Res. 0444/22, 3750/21, 2940/23, 4740/23 CGE' },
      { fecha: 'Marzo', actividad: 'Mes de sensibilización de la Convención de Derechos de Personas con Discapacidad y Derechos del Niño.' },
      { fecha: '31 may al 04 jun', actividad: 'Presentación de informes y libretas del primer trimestre.', normativa: 'Res. Nº 0444/22 CGE' },
      { fecha: '09 de agosto', actividad: 'Día Nacional de la Educación Especial: día de puertas abiertas ("Modalidad que Educa").' },
      { fecha: '04 al 08 de octubre', actividad: 'Encuentros de Escuelas y Centros de Educación Integral "Abriendo puertas a la comunidad".' },
      { fecha: '17 de diciembre', actividad: 'Finalización del tercer trimestre y segundo cuatrimestre según agrupamientos.' },
    ],
  },
  {
    id: 'artistica',
    capitulo: 'Capítulo VIII',
    nombre: 'Educación Artística',
    resumen: 'Escuelas Especializadas de Arte (FAV, FAB, FAPIC), Coros Escolares, Encuentros Regionales y Semana de las Artes.',
    periodos: [
      { label: 'Inicio de actividades', rango: '01 de marzo · Escuelas FAV/FAB/FAPIC: 08 de marzo' },
      { label: 'Encuentros Regionales', rango: 'Junio a Octubre 2027' },
      { label: 'Semana de las Artes', rango: '12 al 18 de octubre de 2027' },
      { label: 'Finalización', rango: '22 de diciembre de 2027' },
    ],
    hitos: [
      { fecha: '08 de marzo', actividad: 'Inicio de actividades escolares en escuelas artísticas FAV, FAB y FAPIC. Presentación de proyectos de Coros Escolares.' },
      { fecha: 'Junio – Octubre', actividad: 'II Encuentros Regionales de Educación Artística.' },
      { fecha: '13 al 17 de septiembre', actividad: 'Semana alusiva al Día del Estudiante.' },
      { fecha: '20 al 24 de septiembre', actividad: 'Semana de concientización de los Derechos de Niños y Adolescentes (Ley Nº 23.849).' },
      { fecha: '12 al 18 de octubre', actividad: 'Semana de las Artes: muestras en el marco de proyectos y producciones artísticas anuales.' },
      { fecha: '01 al 12 de noviembre', actividad: 'Presentación de propuestas de renovación de trayectos formativos FAB y FAPIC.' },
      { fecha: '08 al 12 de noviembre', actividad: 'Semana de reflexión sobre "La Convención de los Derechos del Niño".' },
    ],
  },
  {
    id: 'fisica',
    capitulo: 'Capítulo IX',
    nombre: 'Educación Física',
    resumen: 'Programas Entrerrianada, Entre Ríos Acampa, Moverse Más, Educación Olímpica, Seguridad Vial y Centros de Educación Física.',
    periodos: [
      { label: 'Inicio Entrerrianada / Acampa', rango: '01 de marzo de 2027' },
      { label: 'Mes Actividad Física y Salud', rango: 'Abril 2027 (inicio Moverse Más)' },
      { label: 'Mes Ed. Olímpica y Ambiental', rango: 'Junio 2027' },
      { label: 'Mes de la Educación Física', rango: 'Octubre 2027' },
    ],
    hitos: [
      { fecha: '01 de marzo', actividad: 'Inicio de los programas Entrerrianada y Entre Ríos Acampa.', normativa: 'Res. Nº 4548/18 CGE' },
      { fecha: 'Abril', actividad: 'Mes de la Actividad Física y la Salud e inicio del programa Moverse Más ("El juego como espacio educativo").', normativa: 'Res. Nº 920/25 CGE' },
      { fecha: '07 al 11 de junio', actividad: 'Semana de Educación y Seguridad Vial.' },
      { fecha: '04 al 08 de octubre', actividad: 'Semana de los Entornos Escolares Saludables.', normativa: 'Res. Nº 3748/19 CGE' },
      { fecha: '12 de noviembre', actividad: 'Fecha límite para campamentos en Nivel Secundario y cierre del programa Moverse Más.' },
      { fecha: '03 de diciembre', actividad: 'Finalización de actividades de Centros de Educación Física adscritos por convenio municipal.' },
    ],
  },
  {
    id: 'superior',
    capitulo: 'Capítulo X',
    nombre: 'Nivel Superior',
    resumen: 'Profesorados y Tecnicaturas Superiores: Ciclo Introductorio, cuatrimestres, mesas examinadoras, prácticas y vinculación.',
    periodos: [
      { label: 'Ciclo Introductorio Ingresantes', rango: '15/03/27 al 01/04/27' },
      { label: '1.º Cuatrimestre (2do+ / 1ro)', rango: '22/03 o 05/04 al 08/07/27' },
      { label: '2.º Cuatrimestre', rango: '09/08/27 al 26/11/27' },
      { label: 'Mesas Evaluadoras Ordinarias', rango: '18 feb–11 mar · 26 jul–6 ago · 2–22 dic' },
    ],
    hitos: [
      { fecha: '18 feb al 11 mar', actividad: 'Mesas evaluadoras ordinarias turno febrero–marzo (2 llamados).', normativa: 'Res. Nº 0249/24 CGE' },
      { fecha: '08 de marzo', actividad: 'Inicio del Año Académico 2027 (finalización Año Académico 2026 el 07 de marzo).' },
      { fecha: '15 mar al 01 abr', actividad: 'Ciclo Introductorio para ingresantes a todas las carreras (RAM).' },
      { fecha: '22 mar y 05 abr', actividad: 'Inicio de cursado: 22/03 a partir de 2do año y 05/04 para estudiantes de 1er año.' },
      { fecha: '17 al 21 de mayo', actividad: 'Mesas evaluadoras extraordinarias (un llamado).' },
      { fecha: '06 al 10 de septiembre', actividad: 'Mesas evaluadoras extraordinarias de septiembre.' },
      { fecha: '26 de noviembre', actividad: 'Finalización del Segundo Cuatrimestre.' },
      { fecha: '02 al 22 de diciembre', actividad: 'Mesas evaluadoras ordinarias turno diciembre (2 llamados).' },
    ],
  },
];
