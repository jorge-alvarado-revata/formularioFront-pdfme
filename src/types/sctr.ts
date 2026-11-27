export type TipoAtencion = '' | 'primera' | 'continuacion';
export type TipoDocumento = 'DNI' | 'CE' | 'PASAPORTE';
export type SexoPaciente = '' | 'M' | 'F';
export type UbicacionOcurrencia = '' | 'fuera' | 'dentro';
export type TurnoHora = '' | 'AM' | 'PM';
export type LaborHabitual = '' | 'SI' | 'NO';

export type TipoAccidenteKey =
  | 'golpes'
  | 'cortes'
  | 'caidas'
  | 'contacto'
  | 'quemadura'
  | 'intoxicacion'
  | 'atrapamientos'
  | 'choques'
  | 'sobreEsfuerzo'
  | 'atropello'
  | 'exposicion'
  | 'eventos';

export type FuenteLesionKey =
  | 'calor'
  | 'madera'
  | 'electricos'
  | 'vidrio'
  | 'quimicos'
  | 'metales'
  | 'herramientaManual'
  | 'escaleras';

export type ParteCuerpoKey =
  | 'ojos'
  | 'orejas'
  | 'nariz'
  | 'boca'
  | 'brazo'
  | 'torax'
  | 'abdomen'
  | 'cadera'
  | 'pelvis'
  | 'pierna'
  | 'pie'
  | 'cabeza'
  | 'cuello'
  | 'hombro'
  | 'columna'
  | 'antebrazo'
  | 'codo'
  | 'mano'
  | 'dedosMano'
  | 'muslo'
  | 'tobillo'
  | 'dedosPie';

export type LesionSufridaKey =
  | 'amputacion'
  | 'quemaduras'
  | 'raspaduras'
  | 'fractura'
  | 'contusion'
  | 'laceracion'
  | 'lesionesMultiples'
  | 'luxacion'
  | 'pinchazo'
  | 'electrocucion';

export type IndicacionMedicaKey =
  | 'atencion'
  | 'hospitalizacion'
  | 'ambulatorio'
  | 'alta'
  | 'observacion'
  | 'referencia'
  | 'muerte';

export interface SctrFormData {
  // Cabecera empresa
  tipoAtencion: TipoAtencion;
  empresa: string;
  ruc: string;
  correo: string;
  telefono: string;

  // 1. Datos del paciente
  nombresApellidos: string;
  fechaNacimiento: string;
  tipoDocumento: TipoDocumento;
  numeroDocumento: string;
  sexo: SexoPaciente;
  edad: string;
  cargoPuesto: string;

  // 2. Detalle del accidente o enfermedad profesional
  lugarOcurrencia: string;
  ubicacionOcurrencia: UbicacionOcurrencia;
  fechaAccidente: string;
  horaAccidente: string;
  turnoHora: TurnoHora;
  enLaborHabitual: LaborHabitual;
  horasExtras: boolean;

  // 3. Tipo de accidente
  tiposAccidente: Record<TipoAccidenteKey, boolean>;
  tipoAccidenteOtros: string;

  // 4. Fuente o causa de la lesión
  fuentesLesion: Record<FuenteLesionKey, boolean>;
  fuenteLesionOtros: string;

  // 5. Partes del cuerpo afectadas
  partesCuerpo: Record<ParteCuerpoKey, boolean>;

  // 6. Lesión o daño sufrido
  lesionesSufridas: Record<LesionSufridaKey, boolean>;
  lesionOtros: string;

  // 7. Descripción y firma empresa (Página 2 y 4)
  descripcionAccidente: string;
  firmaEmpresa: string;

  // Sección médico tratante (Página 2 y 4)
  establecimientoSalud: string;
  fechaAtencion: string;
  nombreMedico: string;
  cmp: string;
  diagnostico1: string;
  diagnostico2: string;
  diagnostico3: string;
  diagnostico4: string;
  cie10_1: string;
  cie10_2: string;
  indicacionesMedicas: Record<IndicacionMedicaKey, boolean>;
  firmaMedico: string;
}

export const INITIAL_SCTR_DATA: SctrFormData = {
  tipoAtencion: 'primera',
  empresa: '',
  ruc: '',
  correo: '',
  telefono: '',
  nombresApellidos: '',
  fechaNacimiento: '',
  tipoDocumento: 'DNI',
  numeroDocumento: '',
  sexo: '',
  edad: '',
  cargoPuesto: '',
  lugarOcurrencia: '',
  ubicacionOcurrencia: '',
  fechaAccidente: '',
  horaAccidente: '',
  turnoHora: '',
  enLaborHabitual: '',
  horasExtras: false,
  tiposAccidente: {
    golpes: false,
    cortes: false,
    caidas: false,
    contacto: false,
    quemadura: false,
    intoxicacion: false,
    atrapamientos: false,
    choques: false,
    sobreEsfuerzo: false,
    atropello: false,
    exposicion: false,
    eventos: false,
  },
  tipoAccidenteOtros: '',
  fuentesLesion: {
    calor: false,
    madera: false,
    electricos: false,
    vidrio: false,
    quimicos: false,
    metales: false,
    herramientaManual: false,
    escaleras: false,
  },
  fuenteLesionOtros: '',
  partesCuerpo: {
    ojos: false,
    orejas: false,
    nariz: false,
    boca: false,
    brazo: false,
    torax: false,
    abdomen: false,
    cadera: false,
    pelvis: false,
    pierna: false,
    pie: false,
    cabeza: false,
    cuello: false,
    hombro: false,
    columna: false,
    antebrazo: false,
    codo: false,
    mano: false,
    dedosMano: false,
    muslo: false,
    tobillo: false,
    dedosPie: false,
  },
  lesionesSufridas: {
    amputacion: false,
    quemaduras: false,
    raspaduras: false,
    fractura: false,
    contusion: false,
    laceracion: false,
    lesionesMultiples: false,
    luxacion: false,
    pinchazo: false,
    electrocucion: false,
  },
  lesionOtros: '',
  descripcionAccidente: '',
  firmaEmpresa: '',
  establecimientoSalud: '',
  fechaAtencion: '',
  nombreMedico: '',
  cmp: '',
  diagnostico1: '',
  diagnostico2: '',
  diagnostico3: '',
  diagnostico4: '',
  cie10_1: '',
  cie10_2: '',
  indicacionesMedicas: {
    atencion: false,
    hospitalizacion: false,
    ambulatorio: false,
    alta: false,
    observacion: false,
    referencia: false,
    muerte: false,
  },
  firmaMedico: '',
};

export const SAMPLE_SCTR_DATA: SctrFormData = {
  ...INITIAL_SCTR_DATA,
  tipoAtencion: 'primera',
  empresa: 'CONSTRUCTORA ANDINA DEL PERÚ S.A.C.',
  ruc: '20548796321',
  correo: 'sst@andina.pe',
  telefono: '01-4285510',
  nombresApellidos: 'MENDOZA QUISPE CARLOS ALBERTO',
  fechaNacimiento: '14/06/1991',
  tipoDocumento: 'DNI',
  numeroDocumento: '46892315',
  sexo: 'M',
  edad: '35',
  cargoPuesto: 'OPERARIO DE MONTAJE',
  lugarOcurrencia: 'PLANTA CALLAO - ZONA B',
  ubicacionOcurrencia: 'dentro',
  fechaAccidente: '27/11/2026',
  horaAccidente: '09:15',
  turnoHora: 'AM',
  enLaborHabitual: 'SI',
  horasExtras: false,
  tiposAccidente: {
    ...INITIAL_SCTR_DATA.tiposAccidente,
    cortes: true,
    golpes: true,
  },
  fuentesLesion: {
    ...INITIAL_SCTR_DATA.fuentesLesion,
    herramientaManual: true,
    metales: true,
  },
  partesCuerpo: {
    ...INITIAL_SCTR_DATA.partesCuerpo,
    mano: true,
    dedosMano: true,
  },
  lesionesSufridas: {
    ...INITIAL_SCTR_DATA.lesionesSufridas,
    laceracion: true,
    contusion: true,
  },
  descripcionAccidente:
    'Durante el corte de perfil metálico con amoladora manual, el trabajador sufrió deslizamiento de la pieza generando herida cortante en mano derecha y contusión en dedos.',
  establecimientoSalud: 'CLÍNICA SAN PABLO - SEDE SURCO',
  fechaAtencion: '27/11/2026',
  nombreMedico: 'DRA. VALERIA PAREDES RUIZ',
  cmp: '068412',
  diagnostico1: 'Herida cortante en palma de mano derecha',
  diagnostico2: 'Contusión de dedos de mano derecha',
  cie10_1: 'S61.9',
  cie10_2: 'S60.0',
  indicacionesMedicas: {
    ...INITIAL_SCTR_DATA.indicacionesMedicas,
    atencion: true,
    ambulatorio: true,
  },
};

export const TIPO_ACCIDENTE_OPTIONS: {key: TipoAccidenteKey; label: string}[] = [
  {key: 'golpes', label: 'Golpes'},
  {key: 'cortes', label: 'Cortes'},
  {key: 'caidas', label: 'Caídas'},
  {key: 'contacto', label: 'Contacto'},
  {key: 'quemadura', label: 'Quemadura'},
  {key: 'intoxicacion', label: 'Intoxicación'},
  {key: 'atrapamientos', label: 'Atrapamientos'},
  {key: 'choques', label: 'Choques'},
  {key: 'sobreEsfuerzo', label: 'Sobre esfuerzo'},
  {key: 'atropello', label: 'Atropello'},
  {key: 'exposicion', label: 'Exposición'},
  {key: 'eventos', label: 'Eventos'},
];

export const FUENTE_LESION_OPTIONS: {key: FuenteLesionKey; label: string}[] = [
  {key: 'calor', label: 'Calor'},
  {key: 'madera', label: 'Madera'},
  {key: 'electricos', label: 'Eléctricos'},
  {key: 'vidrio', label: 'Vidrio'},
  {key: 'quimicos', label: 'Químicos'},
  {key: 'metales', label: 'Metales'},
  {key: 'herramientaManual', label: 'Herramienta manual'},
  {key: 'escaleras', label: 'Escaleras'},
];

export const PARTES_CUERPO_OPTIONS: {
  key: ParteCuerpoKey;
  label: string;
  vista: 'anterior' | 'posterior';
}[] = [
  {key: 'ojos', label: 'Ojos', vista: 'anterior'},
  {key: 'orejas', label: 'Orejas', vista: 'anterior'},
  {key: 'nariz', label: 'Nariz', vista: 'anterior'},
  {key: 'boca', label: 'Boca', vista: 'anterior'},
  {key: 'brazo', label: 'Brazo', vista: 'anterior'},
  {key: 'torax', label: 'Tórax', vista: 'anterior'},
  {key: 'abdomen', label: 'Abdomen', vista: 'anterior'},
  {key: 'cadera', label: 'Cadera', vista: 'anterior'},
  {key: 'pelvis', label: 'Pelvis', vista: 'anterior'},
  {key: 'pierna', label: 'Pierna', vista: 'anterior'},
  {key: 'pie', label: 'Pie', vista: 'anterior'},
  {key: 'cabeza', label: 'Cabeza', vista: 'posterior'},
  {key: 'cuello', label: 'Cuello', vista: 'posterior'},
  {key: 'hombro', label: 'Hombro', vista: 'posterior'},
  {key: 'columna', label: 'Columna', vista: 'posterior'},
  {key: 'antebrazo', label: 'Antebrazo', vista: 'posterior'},
  {key: 'codo', label: 'Codo', vista: 'posterior'},
  {key: 'mano', label: 'Mano', vista: 'posterior'},
  {key: 'dedosMano', label: 'Dedos (mano)', vista: 'posterior'},
  {key: 'muslo', label: 'Muslo', vista: 'posterior'},
  {key: 'tobillo', label: 'Tobillo', vista: 'posterior'},
  {key: 'dedosPie', label: 'Dedos (pies)', vista: 'posterior'},
];

export const LESION_SUFRIDA_OPTIONS: {key: LesionSufridaKey; label: string}[] = [
  {key: 'amputacion', label: 'Amputación'},
  {key: 'quemaduras', label: 'Quemaduras'},
  {key: 'raspaduras', label: 'Raspaduras'},
  {key: 'fractura', label: 'Fractura'},
  {key: 'contusion', label: 'Contusión'},
  {key: 'laceracion', label: 'Laceración'},
  {key: 'lesionesMultiples', label: 'Lesiones múltiples'},
  {key: 'luxacion', label: 'Luxación'},
  {key: 'pinchazo', label: 'Pinchazo'},
  {key: 'electrocucion', label: 'Electrocución'},
];

export const INDICACION_MEDICA_OPTIONS: {
  key: IndicacionMedicaKey;
  label: string;
}[] = [
  {key: 'atencion', label: 'Atención'},
  {key: 'hospitalizacion', label: 'Hospitalización'},
  {key: 'ambulatorio', label: 'Ambulatorio'},
  {key: 'alta', label: 'Alta'},
  {key: 'observacion', label: 'Observación'},
  {key: 'referencia', label: 'Referencia'},
  {key: 'muerte', label: 'Muerte'},
];
