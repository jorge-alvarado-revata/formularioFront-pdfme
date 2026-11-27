import type {Schema, Template} from '@pdfme/common';
import type {
  FuenteLesionKey,
  IndicacionMedicaKey,
  LesionSufridaKey,
  ParteCuerpoKey,
  SctrFormData,
  TipoAccidenteKey,
} from '../types/sctr';
import {
  sanitizeMultilineText,
  sanitizeSignatureDataUrl,
  sanitizeText,
  splitDateParts,
} from './validation';

const FONT_REGULAR = 'DejaVuSans';
const FONT_BOLD = 'DejaVuSansBold';

function textField(
  name: string,
  x: number,
  y: number,
  width: number,
  height = 4.4,
  options: {
    fontSize?: number;
    bold?: boolean;
    alignment?: 'left' | 'center' | 'right';
    lineHeight?: number;
  } = {},
): Schema {
  return {
    name,
    type: 'text',
    position: {x, y},
    width,
    height,
    fontName: options.bold ? FONT_BOLD : FONT_REGULAR,
    fontSize: options.fontSize ?? 8,
    fontColor: '#0F172A',
    alignment: options.alignment ?? 'left',
    verticalAlignment: 'middle',
    lineHeight: options.lineHeight ?? 1.15,
  };
}

function checkMark(name: string, x: number, y: number, w = 4.9, h = 4.6): Schema {
  return {
    name,
    type: 'text',
    position: {x, y},
    width: w,
    height: h,
    fontName: FONT_BOLD,
    fontSize: 9.5,
    fontColor: '#0F172A',
    alignment: 'center',
    verticalAlignment: 'middle',
    lineHeight: 1,
  };
}

function bodyCircle(
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
): Schema {
  return {
    name,
    type: 'circleMark',
    position: {x, y},
    width,
    height,
    color: '#DC2626',
    borderWidth: 1.1,
    opacity: 0.95,
    rotate: 0,
  };
}

function signatureBox(
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
): Schema {
  return {
    name,
    type: 'signature',
    position: {x, y},
    width,
    height,
  };
}

const BODY_CIRCLE_COORDS: Record<
  ParteCuerpoKey,
  {p1: [number, number, number, number]; p3: [number, number, number, number]}
> = {
  ojos: {p1: [69.7, 182.1, 10.2, 4.4], p3: [69.5, 180.8, 10.2, 4.4]},
  orejas: {p1: [67.2, 186.5, 13.0, 4.4], p3: [67.0, 185.3, 13.0, 4.4]},
  nariz: {p1: [69.0, 191.0, 11.2, 4.4], p3: [68.8, 189.7, 11.2, 4.4]},
  boca: {p1: [69.7, 194.8, 10.5, 4.4], p3: [69.6, 193.5, 10.5, 4.4]},
  brazo: {p1: [67.8, 198.9, 12.2, 4.4], p3: [67.6, 197.6, 12.2, 4.4]},
  torax: {p1: [68.0, 204.4, 12.2, 4.4], p3: [67.8, 203.2, 12.2, 4.4]},
  abdomen: {p1: [61.8, 208.6, 18.4, 4.4], p3: [61.6, 207.3, 18.4, 4.4]},
  cadera: {p1: [64.8, 212.9, 15.2, 4.4], p3: [64.6, 211.7, 15.2, 4.4]},
  pelvis: {p1: [68.0, 218.1, 12.0, 4.4], p3: [67.9, 216.8, 12.0, 4.4]},
  pierna: {p1: [66.8, 226.2, 13.5, 4.4], p3: [66.6, 224.9, 13.5, 4.4]},
  pie: {p1: [71.7, 243.8, 8.6, 4.4], p3: [71.6, 242.6, 8.6, 4.4]},
  cabeza: {p1: [126.7, 183.7, 14.5, 4.4], p3: [126.6, 182.4, 14.5, 4.4]},
  cuello: {p1: [126.7, 189.0, 13.5, 4.4], p3: [126.6, 187.8, 13.5, 4.4]},
  hombro: {p1: [126.7, 194.0, 15.8, 4.4], p3: [126.6, 192.7, 15.8, 4.4]},
  columna: {p1: [126.8, 197.6, 16.8, 4.4], p3: [126.6, 196.4, 16.8, 4.4]},
  antebrazo: {p1: [126.7, 201.6, 19.2, 4.4], p3: [126.5, 200.4, 19.2, 4.4]},
  codo: {p1: [126.7, 207.2, 11.8, 4.4], p3: [126.5, 206.0, 11.8, 4.4]},
  mano: {p1: [126.7, 213.4, 12.2, 4.4], p3: [126.5, 212.2, 12.2, 4.4]},
  dedosMano: {p1: [126.7, 220.4, 21.5, 7.6], p3: [126.5, 219.1, 21.5, 7.6]},
  muslo: {p1: [126.7, 229.5, 13.0, 4.4], p3: [126.5, 228.2, 13.0, 4.4]},
  tobillo: {p1: [126.7, 235.8, 13.8, 4.4], p3: [126.5, 234.6, 13.8, 4.4]},
  dedosPie: {p1: [126.5, 241.5, 20.5, 7.6], p3: [126.3, 240.2, 20.5, 7.6]},
};

function buildFrontPageSchemas(variant: 'p1' | 'p3'): Schema[] {
  const isP1 = variant === 'p1';
  const colX = isP1 ? [50.95, 94.25, 141.15, 185.65] : [50.75, 94.1, 141.0, 185.65];
  const accY = isP1 ? [125.1, 130.85, 136.6] : [124.6, 130.4, 135.95];
  const fueY = isP1 ? [156.65, 162.4] : [156.5, 161.8];
  const lesY = isP1 ? [256.5, 262.25, 267.4] : [255.5, 260.8, 266.6];

  const accidenteKeys: TipoAccidenteKey[] = [
    'golpes',
    'cortes',
    'caidas',
    'contacto',
    'quemadura',
    'intoxicacion',
    'atrapamientos',
    'choques',
    'sobreEsfuerzo',
    'atropello',
    'exposicion',
    'eventos',
  ];

  const fuenteKeys: FuenteLesionKey[] = [
    'calor',
    'madera',
    'electricos',
    'vidrio',
    'quimicos',
    'metales',
    'herramientaManual',
    'escaleras',
  ];

  const lesionKeys: LesionSufridaKey[] = [
    'amputacion',
    'quemaduras',
    'raspaduras',
    'fractura',
    'contusion',
    'laceracion',
    'lesionesMultiples',
    'luxacion',
    'pinchazo',
    'electrocucion',
  ];

  const schemas: Schema[] = [
    checkMark('chk_primera_atencion', isP1 ? 49.8 : 49.6, isP1 ? 38.3 : 38.0),
    checkMark('chk_continuacion', isP1 ? 124.1 : 123.9, isP1 ? 38.3 : 38.0),
    textField('empresa', isP1 ? 14.51 : 14.2, isP1 ? 45.11 : 44.5, isP1 ? 180.09 : 178.4, 4.4, {
      bold: true,
      fontSize: 8.5,
    }),
    textField('ruc', isP1 ? 14.51 : 14.2, isP1 ? 54.5 : 53.55, isP1 ? 54.49 : 55.15),
    textField('correo', isP1 ? 71.25 : 71.0, isP1 ? 54.5 : 53.55, isP1 ? 66.6 : 66.85, 4.4, {
      fontSize: 7.5,
    }),
    textField('telefono', isP1 ? 140.11 : 139.4, isP1 ? 54.5 : 53.55, isP1 ? 54.49 : 54.0),

    textField(
      'nombres_apellidos',
      isP1 ? 14.3 : 13.95,
      isP1 ? 71.1 : 70.7,
      isP1 ? 151.05 : 151.65,
      4.4,
      {bold: true},
    ),
    textField('nac_dia', isP1 ? 167.6 : 167.25, isP1 ? 71.1 : 70.7, 7.2, 4.4, {
      alignment: 'center',
    }),
    textField('nac_mes', isP1 ? 176.75 : 176.35, isP1 ? 71.1 : 70.7, 7.2, 4.4, {
      alignment: 'center',
    }),
    textField('nac_anio', isP1 ? 185.65 : 185.45, isP1 ? 71.1 : 70.7, 8.05, 4.4, {
      alignment: 'center',
    }),

    textField(
      'tipo_documento_extra',
      isP1 ? 24.0 : 24.0,
      isP1 ? 81.7 : 80.88,
      isP1 ? 13.5 : 16.0,
      4.4,
      {fontSize: 7},
    ),
    textField(
      'numero_documento',
      isP1 ? 38.4 : 41.09,
      isP1 ? 81.7 : 80.88,
      isP1 ? 49.0 : 46.11,
    ),
    checkMark('chk_sexo_m', isP1 ? 88.95 : 88.75, isP1 ? 81.6 : 81.1, isP1 ? 4.05 : 4.3, 4.6),
    checkMark('chk_sexo_f', isP1 ? 94.05 : 93.95, isP1 ? 81.6 : 81.1, isP1 ? 4.05 : 4.3, 4.6),
    textField('edad', 99.15, isP1 ? 81.7 : 80.88, 27.35, 4.4, {alignment: 'center'}),
    textField('cargo_puesto', isP1 ? 127.94 : 128.0, isP1 ? 81.7 : 80.88, isP1 ? 65.76 : 65.4, 4.4, {
      fontSize: 7.5,
    }),

    textField(
      'lugar_ocurrencia',
      isP1 ? 14.16 : 135.5,
      isP1 ? 98.76 : 98.4,
      isP1 ? 55.84 : 58.0,
      4.4,
      {fontSize: 7.5},
    ),
    checkMark('chk_fuera_instalaciones', isP1 ? 125.0 : 67.1, isP1 ? 98.75 : 98.4),
    checkMark('chk_dentro_instalaciones', isP1 ? 186.4 : 128.25, isP1 ? 98.75 : 98.4),

    textField('acc_dia', isP1 ? 14.16 : 14.1, isP1 ? 107.9 : 107.3, 6.8, 4.4, {
      alignment: 'center',
    }),
    textField('acc_mes', isP1 ? 22.8 : 22.5, isP1 ? 107.9 : 107.3, 6.8, 4.4, {
      alignment: 'center',
    }),
    textField('acc_anio', isP1 ? 32.3 : 31.9, isP1 ? 107.9 : 107.3, 11.6, 4.4, {
      alignment: 'center',
    }),
    checkMark('chk_hora_am', isP1 ? 53.4 : 53.0, isP1 ? 107.9 : 107.55),
    checkMark('chk_hora_pm', isP1 ? 69.2 : 69.0, isP1 ? 107.9 : 107.55),
    textField('hora_accidente', 76.5, isP1 ? 107.9 : 107.55, 22.0, 4.4, {
      alignment: 'center',
    }),
    checkMark('chk_labor_si', isP1 ? 109.15 : 108.8, isP1 ? 107.9 : 107.55),
    checkMark('chk_labor_no', isP1 ? 125.0 : 124.8, isP1 ? 107.9 : 107.55),
    checkMark('chk_horas_extras', isP1 ? 160.45 : 160.1, isP1 ? 107.9 : 107.55),
  ];

  accidenteKeys.forEach((key, idx) => {
    const row = Math.floor(idx / 4);
    const col = idx % 4;
    const x = !isP1 && row === 2 && col === 1 ? 93.95 : colX[col];
    schemas.push(checkMark(`chk_acc_${key}`, x, accY[row]));
  });
  schemas.push(
    textField(
      'tipo_accidente_otros',
      27.0,
      isP1 ? 142.2 : 141.5,
      isP1 ? 166.7 : 165.6,
    ),
  );

  fuenteKeys.forEach((key, idx) => {
    const row = Math.floor(idx / 4);
    const col = idx % 4;
    schemas.push(checkMark(`chk_fue_${key}`, colX[col], fueY[row]));
  });
  schemas.push(
    textField(
      'fuente_lesion_otros',
      27.0,
      isP1 ? 167.9 : 167.1,
      isP1 ? 166.7 : 165.6,
    ),
  );

  (Object.keys(BODY_CIRCLE_COORDS) as ParteCuerpoKey[]).forEach((partKey) => {
    const [x, y, w, h] = isP1
      ? BODY_CIRCLE_COORDS[partKey].p1
      : BODY_CIRCLE_COORDS[partKey].p3;
    schemas.push(bodyCircle(`cir_${partKey}`, x, y, w, h));
  });

  lesionKeys.forEach((key, idx) => {
    const row = Math.floor(idx / 4);
    const col = idx % 4;
    const x = !isP1 && row === 2 && col === 1 ? 93.95 : colX[col];
    schemas.push(checkMark(`chk_les_${key}`, x, lesY[row]));
  });
  schemas.push(
    textField(
      'lesion_otros',
      isP1 ? 117.25 : 117.6,
      isP1 ? 267.4 : 266.1,
      isP1 ? 75.0 : 75.75,
    ),
  );

  return schemas;
}

function buildBackPageSchemas(variant: 'p2' | 'p4'): Schema[] {
  const isP2 = variant === 'p2';
  const indY1 = 135.4;
  const indY2 = isP2 ? 140.95 : 141.08;

  const indicacionCoords: {key: IndicacionMedicaKey; x: number; y: number}[] = [
    {key: 'atencion', x: isP2 ? 50.7 : 50.75, y: indY1},
    {key: 'hospitalizacion', x: 94.35, y: indY1},
    {key: 'ambulatorio', x: isP2 ? 141.0 : 141.1, y: indY1},
    {key: 'alta', x: isP2 ? 185.2 : 185.6, y: indY1},
    {key: 'observacion', x: isP2 ? 50.7 : 50.75, y: indY2},
    {key: 'referencia', x: 94.35, y: indY2},
    {key: 'muerte', x: isP2 ? 141.0 : 141.1, y: indY2},
  ];

  return [
    {
      name: 'descripcion_accidente',
      type: 'text',
      position: {x: isP2 ? 14.6 : 14.5, y: isP2 ? 13.0 : 12.8},
      width: isP2 ? 178.9 : 178.5,
      height: isP2 ? 27.0 : 27.2,
      fontName: FONT_REGULAR,
      fontSize: 8.5,
      fontColor: '#0F172A',
      alignment: 'left',
      verticalAlignment: 'top',
      lineHeight: 1.3,
    },
    signatureBox(
      'firma_empresa',
      76.6,
      isP2 ? 62.6 : 60.5,
      isP2 ? 52.9 : 52.6,
      isP2 ? 11.99 : 14.0,
    ),
    textField(
      'establecimiento_salud',
      isP2 ? 14.1 : 14.35,
      isP2 ? 92.7 : 92.35,
      isP2 ? 150.3 : 150.1,
    ),
    textField(
      'atencion_dia',
      isP2 ? 165.85 : 165.8,
      isP2 ? 92.7 : 92.35,
      isP2 ? 7.1 : 7.35,
      4.4,
      {alignment: 'center'},
    ),
    textField(
      'atencion_mes',
      isP2 ? 174.9 : 174.95,
      isP2 ? 92.7 : 92.35,
      isP2 ? 7.1 : 7.35,
      4.4,
      {alignment: 'center'},
    ),
    textField(
      'atencion_anio',
      isP2 ? 183.7 : 184.1,
      isP2 ? 92.7 : 92.35,
      isP2 ? 9.55 : 9.05,
      4.4,
      {alignment: 'center'},
    ),
    textField(
      'nombre_medico',
      isP2 ? 14.1 : 14.15,
      isP2 ? 101.91 : 101.6,
      150.3,
    ),
    textField(
      'cmp',
      isP2 ? 165.85 : 166.05,
      isP2 ? 101.91 : 101.6,
      isP2 ? 27.4 : 27.1,
    ),
    textField(
      'diagnostico_1',
      isP2 ? 17.6 : 17.5,
      isP2 ? 116.4 : 116.1,
      isP2 ? 70.5 : 70.7,
      4.4,
      {fontSize: 7.5},
    ),
    textField(
      'diagnostico_2',
      isP2 ? 17.6 : 17.5,
      isP2 ? 121.75 : 121.6,
      isP2 ? 70.5 : 70.7,
      4.4,
      {fontSize: 7.5},
    ),
    textField(
      'diagnostico_3',
      isP2 ? 93.0 : 92.85,
      isP2 ? 116.4 : 116.1,
      isP2 ? 71.4 : 71.6,
      4.4,
      {fontSize: 7.5},
    ),
    textField(
      'diagnostico_4',
      isP2 ? 93.0 : 92.85,
      isP2 ? 121.75 : 121.6,
      isP2 ? 71.4 : 71.6,
      4.4,
      {fontSize: 7.5},
    ),
    textField(
      'cie10_1',
      isP2 ? 165.85 : 165.8,
      isP2 ? 116.2 : 116.1,
      isP2 ? 27.4 : 27.35,
      4.4,
      {alignment: 'center'},
    ),
    textField(
      'cie10_2',
      isP2 ? 165.85 : 165.8,
      isP2 ? 121.5 : 121.6,
      isP2 ? 27.4 : 27.35,
      4.4,
      {alignment: 'center'},
    ),
    ...indicacionCoords.map((item) =>
      checkMark(`chk_ind_${item.key}`, item.x, item.y),
    ),
    signatureBox(
      'firma_medico',
      isP2 ? 76.5 : 76.52,
      isP2 ? 158.81 : 162.5,
      isP2 ? 52.9 : 52.98,
      isP2 ? 11.19 : 8.1,
    ),
  ];
}

export function createSctrTemplate(
  basePdfBytes: Uint8Array<ArrayBuffer>,
): Template {
  return {
    basePdf: basePdfBytes,
    schemas: [
      buildFrontPageSchemas('p1'),
      buildBackPageSchemas('p2'),
      buildFrontPageSchemas('p3'),
      buildBackPageSchemas('p4'),
    ],
  };
}

export function mapFormToPdfInputs(data: SctrFormData): Record<string, string>[] {
  const nac = splitDateParts(data.fechaNacimiento);
  const acc = splitDateParts(data.fechaAccidente);
  const ate = splitDateParts(data.fechaAtencion);

  const pageInput: Record<string, string> = {
    chk_primera_atencion: data.tipoAtencion === 'primera' ? 'X' : '',
    chk_continuacion: data.tipoAtencion === 'continuacion' ? 'X' : '',
    empresa: sanitizeText(data.empresa, 120),
    ruc: sanitizeText(data.ruc, 15),
    correo: sanitizeText(data.correo, 80),
    telefono: sanitizeText(data.telefono, 30),

    nombres_apellidos: sanitizeText(data.nombresApellidos, 120),
    nac_dia: nac.day,
    nac_mes: nac.month,
    nac_anio: nac.year,
    tipo_documento_extra:
      data.tipoDocumento !== 'DNI' ? `(${data.tipoDocumento})` : '',
    numero_documento: sanitizeText(data.numeroDocumento, 20),
    chk_sexo_m: data.sexo === 'M' ? 'X' : '',
    chk_sexo_f: data.sexo === 'F' ? 'X' : '',
    edad: sanitizeText(data.edad, 4),
    cargo_puesto: sanitizeText(data.cargoPuesto, 80),

    lugar_ocurrencia: sanitizeText(data.lugarOcurrencia, 80),
    chk_fuera_instalaciones: data.ubicacionOcurrencia === 'fuera' ? 'X' : '',
    chk_dentro_instalaciones: data.ubicacionOcurrencia === 'dentro' ? 'X' : '',
    acc_dia: acc.day,
    acc_mes: acc.month,
    acc_anio: acc.year,
    chk_hora_am: data.turnoHora === 'AM' ? 'X' : '',
    chk_hora_pm: data.turnoHora === 'PM' ? 'X' : '',
    hora_accidente: sanitizeText(data.horaAccidente, 8),
    chk_labor_si: data.enLaborHabitual === 'SI' ? 'X' : '',
    chk_labor_no: data.enLaborHabitual === 'NO' ? 'X' : '',
    chk_horas_extras: data.horasExtras ? 'X' : '',

    tipo_accidente_otros: sanitizeText(data.tipoAccidenteOtros, 120),
    fuente_lesion_otros: sanitizeText(data.fuenteLesionOtros, 120),
    lesion_otros: sanitizeText(data.lesionOtros, 80),

    descripcion_accidente: sanitizeMultilineText(data.descripcionAccidente, 750),
    firma_empresa: sanitizeSignatureDataUrl(data.firmaEmpresa),
    establecimiento_salud: sanitizeText(data.establecimientoSalud, 120),
    atencion_dia: ate.day,
    atencion_mes: ate.month,
    atencion_anio: ate.year,
    nombre_medico: sanitizeText(data.nombreMedico, 120),
    cmp: sanitizeText(data.cmp, 20),
    diagnostico_1: sanitizeText(data.diagnostico1, 80),
    diagnostico_2: sanitizeText(data.diagnostico2, 80),
    diagnostico_3: sanitizeText(data.diagnostico3, 80),
    diagnostico_4: sanitizeText(data.diagnostico4, 80),
    cie10_1: sanitizeText(data.cie10_1, 16),
    cie10_2: sanitizeText(data.cie10_2, 16),
    firma_medico: sanitizeSignatureDataUrl(data.firmaMedico),
  };

  (Object.keys(data.tiposAccidente) as TipoAccidenteKey[]).forEach((key) => {
    pageInput[`chk_acc_${key}`] = data.tiposAccidente[key] ? 'X' : '';
  });

  (Object.keys(data.fuentesLesion) as FuenteLesionKey[]).forEach((key) => {
    pageInput[`chk_fue_${key}`] = data.fuentesLesion[key] ? 'X' : '';
  });

  (Object.keys(data.partesCuerpo) as ParteCuerpoKey[]).forEach((key) => {
    pageInput[`cir_${key}`] = data.partesCuerpo[key] ? 'true' : 'false';
  });

  (Object.keys(data.lesionesSufridas) as LesionSufridaKey[]).forEach((key) => {
    pageInput[`chk_les_${key}`] = data.lesionesSufridas[key] ? 'X' : '';
  });

  (Object.keys(data.indicacionesMedicas) as IndicacionMedicaKey[]).forEach(
    (key) => {
      pageInput[`chk_ind_${key}`] = data.indicacionesMedicas[key] ? 'X' : '';
    },
  );

  return [pageInput];
}
