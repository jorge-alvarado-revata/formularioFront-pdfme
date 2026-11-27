import {describe, expect, it} from 'vitest';
import {createSctrTemplate, mapFormToPdfInputs} from './sctrTemplate';
import {INITIAL_SCTR_DATA, SAMPLE_SCTR_DATA} from '../types/sctr';

describe('sctrTemplate and pdfme mapping', () => {
  it('defines 4 pages (Copia Paciente and Copia Clínica) within A4 bounds', () => {
    const template = createSctrTemplate(new Uint8Array([1, 2, 3]));
    expect(template.schemas).toHaveLength(4);

    for (const pageSchemas of template.schemas) {
      expect(pageSchemas.length).toBeGreaterThan(10);
      for (const schema of pageSchemas) {
        expect(schema.position.x).toBeGreaterThanOrEqual(0);
        expect(schema.position.y).toBeGreaterThanOrEqual(0);
        expect(schema.position.x + schema.width).toBeLessThanOrEqual(210);
        expect(schema.position.y + schema.height).toBeLessThanOrEqual(297);
      }
    }
  });

  it('maps form data to pdfme inputs including date parts, marks, and body circles', () => {
    const [input] = mapFormToPdfInputs(SAMPLE_SCTR_DATA);
    expect(input.empresa).toBe('CONSTRUCTORA ANDINA DEL PERÚ S.A.C.');
    expect(input.ruc).toBe('20548796321');
    expect(input.nac_dia).toBe('14');
    expect(input.nac_mes).toBe('06');
    expect(input.nac_anio).toBe('1991');
    expect(input.chk_primera_atencion).toBe('X');
    expect(input.chk_continuacion).toBe('');
    expect(input.chk_sexo_m).toBe('X');
    expect(input.chk_sexo_f).toBe('');
    expect(input.chk_acc_cortes).toBe('X');
    expect(input.chk_acc_caidas).toBe('');
    expect(input.cir_mano).toBe('true');
    expect(input.cir_ojos).toBe('false');
    expect(input.cie10_1).toBe('S61.9');
  });

  it('handles non-DNI document type and sanitizes unsafe signature URLs', () => {
    const [input] = mapFormToPdfInputs({
      ...INITIAL_SCTR_DATA,
      tipoDocumento: 'CE',
      numeroDocumento: '00123456',
      firmaEmpresa: 'data:image/svg+xml;base64,PHN2Zz4=',
    });
    expect(input.tipo_documento_extra).toBe('(CE)');
    expect(input.numero_documento).toBe('00123456');
    expect(input.firma_empresa).toBe('');
  });
});
