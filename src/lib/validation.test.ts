import {describe, expect, it} from 'vitest';
import {
  buildSafePdfFilename,
  sanitizeDigits,
  sanitizeMultilineText,
  sanitizeSignatureDataUrl,
  sanitizeText,
  splitDateParts,
  validateSctrForm,
} from './validation';
import {INITIAL_SCTR_DATA, SAMPLE_SCTR_DATA} from '../types/sctr';

describe('validation and sanitization security controls', () => {
  it('strips ASCII control characters and collapses line breaks in single-line text', () => {
    expect(sanitizeText('ACME\x00\x07\nPERU\tS.A.C.')).toBe('ACME PERU S.A.C.');
  });

  it('enforces maxLength on sanitized strings', () => {
    expect(sanitizeText('a'.repeat(200), 50)).toHaveLength(50);
    expect(sanitizeMultilineText('line1\r\nline2\x00', 100)).toBe('line1\nline2');
  });

  it('extracts digits only for numeric identifiers', () => {
    expect(sanitizeDigits('20-548.796/321abc', 11)).toBe('20548796321');
  });

  it('allows only valid base64 PNG/JPEG signature data URLs and rejects SVG/JS', () => {
    const validPng =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJ';
    expect(sanitizeSignatureDataUrl(validPng)).toBe(validPng);
    expect(
      sanitizeSignatureDataUrl('data:image/svg+xml;base64,PHN2Zz4='),
    ).toBe('');
    expect(sanitizeSignatureDataUrl('javascript:alert(1)')).toBe('');
    expect(sanitizeSignatureDataUrl('https://evil.example/sig.png')).toBe('');
  });

  it('splits DD/MM/YYYY dates into padded parts', () => {
    expect(splitDateParts('4/6/1991')).toEqual({
      day: '04',
      month: '06',
      year: '1991',
    });
    expect(splitDateParts('invalid')).toEqual({
      day: '',
      month: '',
      year: '',
    });
  });

  it('validates sample SCTR data with zero errors and flags malformed inputs', () => {
    expect(validateSctrForm(SAMPLE_SCTR_DATA)).toEqual({});

    const invalid = {
      ...INITIAL_SCTR_DATA,
      ruc: '123',
      correo: 'correo-invalido',
      numeroDocumento: '1234',
      fechaNacimiento: '1991-06-14',
      horaAccidente: '99:99',
      edad: '10',
    };
    const errors = validateSctrForm(invalid);
    expect(errors.ruc).toBeDefined();
    expect(errors.correo).toBeDefined();
    expect(errors.numeroDocumento).toBeDefined();
    expect(errors.fechaNacimiento).toBeDefined();
    expect(errors.horaAccidente).toBeDefined();
    expect(errors.edad).toBeDefined();
  });

  it('builds safe ASCII filenames without path traversal or special characters', () => {
    expect(
      buildSafePdfFilename('../Constructora Perú S.A.C.', '46892315'),
    ).toBe('Solicitud_SCTR_Constructora_Peru_S_A_C_46892315.pdf');
    expect(buildSafePdfFilename('', '')).toBe('Solicitud_SCTR_La_Positiva.pdf');
  });
});
