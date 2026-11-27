import type {SctrFormData} from '../types/sctr';

const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const MULTILINE_CONTROL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const SAFE_DATA_IMAGE_RE = /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/;
const MAX_SIGNATURE_LENGTH = 512 * 1024;

export function sanitizeText(value: string, maxLength = 120): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value
    .replace(CONTROL_CHARS_RE, '')
    .replace(/[\r\n\t]+/g, ' ')
    .slice(0, maxLength);
}

export function sanitizeMultilineText(value: string, maxLength = 750): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value
    .replace(/\r\n/g, '\n')
    .replace(MULTILINE_CONTROL_RE, '')
    .slice(0, maxLength);
}

export function sanitizeDigits(value: string, maxLength = 20): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value.replace(/\D/g, '').slice(0, maxLength);
}

export function sanitizeSignatureDataUrl(value: string): string {
  if (typeof value !== 'string' || value.length === 0) {
    return '';
  }
  if (value.length > MAX_SIGNATURE_LENGTH) {
    return '';
  }
  return SAFE_DATA_IMAGE_RE.test(value) ? value : '';
}

export function splitDateParts(dateStr: string): {
  day: string;
  month: string;
  year: string;
} {
  const clean = sanitizeText(dateStr, 10).trim();
  const match = clean.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (!match) {
    return {day: '', month: '', year: ''};
  }
  return {
    day: match[1].padStart(2, '0'),
    month: match[2].padStart(2, '0'),
    year: match[3],
  };
}

export interface ValidationErrors {
  ruc?: string;
  correo?: string;
  numeroDocumento?: string;
  fechaNacimiento?: string;
  fechaAccidente?: string;
  horaAccidente?: string;
  edad?: string;
  fechaAtencion?: string;
}

const DATE_RE = /^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TIME_RE = /^([01]?\d|2[0-3]):[0-5]\d$/;

export function validateSctrForm(data: SctrFormData): ValidationErrors {
  const errors: ValidationErrors = {};

  if (data.ruc && !/^\d{11}$/.test(data.ruc.trim())) {
    errors.ruc = 'El RUC debe tener 11 dígitos.';
  }
  if (data.correo && !EMAIL_RE.test(data.correo.trim())) {
    errors.correo = 'Correo electrónico inválido.';
  }
  if (
    data.numeroDocumento &&
    data.tipoDocumento === 'DNI' &&
    !/^\d{8}$/.test(data.numeroDocumento.trim())
  ) {
    errors.numeroDocumento = 'El DNI debe tener 8 dígitos.';
  } else if (
    data.numeroDocumento &&
    !/^[A-Za-z0-9-]{6,15}$/.test(data.numeroDocumento.trim())
  ) {
    errors.numeroDocumento = 'Documento inválido (6-15 caracteres).';
  }
  if (data.fechaNacimiento && !DATE_RE.test(data.fechaNacimiento.trim())) {
    errors.fechaNacimiento = 'Formato DD/MM/AAAA.';
  }
  if (data.fechaAccidente && !DATE_RE.test(data.fechaAccidente.trim())) {
    errors.fechaAccidente = 'Formato DD/MM/AAAA.';
  }
  if (data.horaAccidente && !TIME_RE.test(data.horaAccidente.trim())) {
    errors.horaAccidente = 'Formato HH:MM.';
  }
  if (data.edad) {
    const age = Number(data.edad);
    if (!Number.isInteger(age) || age < 14 || age > 110) {
      errors.edad = 'Edad válida: 14-110.';
    }
  }
  if (data.fechaAtencion && !DATE_RE.test(data.fechaAtencion.trim())) {
    errors.fechaAtencion = 'Formato DD/MM/AAAA.';
  }

  return errors;
}

export function buildSafePdfFilename(
  empresa: string,
  numeroDocumento: string,
): string {
  const docPart = numeroDocumento.replace(/[^A-Za-z0-9]/g, '').slice(0, 15);
  const empPart = empresa
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 24);

  const suffix = [empPart, docPart].filter(Boolean).join('_');
  return suffix ? `Solicitud_SCTR_${suffix}.pdf` : 'Solicitud_SCTR_La_Positiva.pdf';
}
