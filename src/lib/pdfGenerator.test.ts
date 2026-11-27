import fs from 'fs';
import path from 'path';
import {PDFDocument} from '@pdfme/pdf-lib';
import {describe, expect, it} from 'vitest';
import {SAMPLE_SCTR_DATA} from '../types/sctr';
import {generateSctrPdf} from './pdfGenerator';

describe('pdfme real PDF generation with bundled assets', () => {
  it('generates a valid 4-page SCTR PDF from base PDF and local TTF fonts', async () => {
    const rootDir = process.cwd();
    const basePdfBytes = Uint8Array.from(
      fs.readFileSync(
        path.join(
          rootDir,
          'public/assets/aistudio/EPS_-_SOLICITUD_DE_ATENCION_SALUD_SCTR_13b95233.pdf',
        ),
      ),
    );
    const fontRegularBytes = Uint8Array.from(
      fs.readFileSync(path.join(rootDir, 'src/assets/fonts/DejaVuSans.ttf')),
    );
    const fontBoldBytes = Uint8Array.from(
      fs.readFileSync(
        path.join(rootDir, 'src/assets/fonts/DejaVuSans-Bold.ttf'),
      ),
    );

    const outputBytes = await generateSctrPdf(SAMPLE_SCTR_DATA, {
      basePdfBytes,
      fontRegularBytes,
      fontBoldBytes,
    });

    expect(outputBytes).toBeInstanceOf(Uint8Array);
    expect(outputBytes.byteLength).toBeGreaterThan(50_000);

    const header = new TextDecoder().decode(outputBytes.slice(0, 5));
    expect(header).toBe('%PDF-');

    const generatedDoc = await PDFDocument.load(outputBytes);
    expect(generatedDoc.getPageCount()).toBe(4);
  });
});
