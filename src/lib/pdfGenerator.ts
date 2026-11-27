import type {Font} from '@pdfme/common';
import {generate} from '@pdfme/generator';
import {circleMark, signature, text} from '@pdfme/schemas';
import fontBoldUrl from '../assets/fonts/DejaVuSans-Bold.ttf?url';
import fontRegularUrl from '../assets/fonts/DejaVuSans.ttf?url';
import type {SctrFormData} from '../types/sctr';
import {createSctrTemplate, mapFormToPdfInputs} from './sctrTemplate';

export const SCTR_BASE_PDF_URL =
  '/assets/aistudio/EPS_-_SOLICITUD_DE_ATENCION_SALUD_SCTR_13b95233.pdf';

export interface PdfAssets {
  basePdfBytes: Uint8Array<ArrayBuffer>;
  fontRegularBytes: Uint8Array<ArrayBuffer>;
  fontBoldBytes: Uint8Array<ArrayBuffer>;
}

let cachedAssetsPromise: Promise<PdfAssets> | null = null;

async function fetchBinaryAsset(url: string): Promise<Uint8Array<ArrayBuffer>> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`No se pudo cargar el recurso requerido (${response.status})`);
  }
  const buffer = await response.arrayBuffer();
  return new Uint8Array(buffer);
}

export async function loadPdfAssets(): Promise<PdfAssets> {
  if (!cachedAssetsPromise) {
    cachedAssetsPromise = Promise.all([
      fetchBinaryAsset(SCTR_BASE_PDF_URL),
      fetchBinaryAsset(fontRegularUrl),
      fetchBinaryAsset(fontBoldUrl),
    ])
      .then(([basePdfBytes, fontRegularBytes, fontBoldBytes]) => ({
        basePdfBytes,
        fontRegularBytes,
        fontBoldBytes,
      }))
      .catch((error) => {
        cachedAssetsPromise = null;
        throw error;
      });
  }
  return cachedAssetsPromise;
}

export async function generateSctrPdf(
  data: SctrFormData,
  providedAssets?: PdfAssets,
): Promise<Uint8Array> {
  const assets = providedAssets ?? (await loadPdfAssets());
  const template = createSctrTemplate(assets.basePdfBytes);
  const inputs = mapFormToPdfInputs(data);

  const font: Font = {
    DejaVuSans: {
      data: assets.fontRegularBytes,
      fallback: true,
    },
    DejaVuSansBold: {
      data: assets.fontBoldBytes,
    },
  };

  return generate({
    template,
    inputs,
    plugins: {
      text,
      circleMark,
      signature,
    },
    options: {
      font,
    },
  });
}
