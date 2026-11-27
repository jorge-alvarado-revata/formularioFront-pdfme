import {fireEvent, render, screen, waitFor} from '@testing-library/react';
import {describe, expect, it, vi} from 'vitest';
import App from './App';

vi.mock('./lib/pdfGenerator', () => ({
  SCTR_BASE_PDF_URL: '/assets/aistudio/EPS_-_SOLICITUD_DE_ATENCION_SALUD_SCTR_13b95233.pdf',
  generateSctrPdf: vi.fn(async () => new Uint8Array([37, 80, 68, 70, 45])),
}));

vi.mock('pdfjs-dist', () => ({
  GlobalWorkerOptions: {workerSrc: ''},
  getDocument: vi.fn(() => ({
    promise: Promise.resolve({
      numPages: 4,
      getPage: vi.fn(async () => ({
        getViewport: ({scale}: {scale: number}) => ({
          width: 595 * scale,
          height: 842 * scale,
        }),
        render: () => ({
          promise: Promise.resolve(),
          cancel: vi.fn(),
        }),
      })),
      destroy: vi.fn(async () => {}),
      cleanup: vi.fn(async () => {}),
    }),
    destroy: vi.fn(async () => {}),
  })),
}));

vi.mock('pdfjs-dist/build/pdf.worker.min.mjs?url', () => ({
  default: '/assets/pdf.worker.min.mjs',
}));

describe('Minimalist SCTR Form & PDF Preview App', () => {
  it('renders form sections, updates inputs, loads sample data, and resets cleanly', async () => {
    render(<App />);

    const empresaInput = screen.getByLabelText('Empresa') as HTMLInputElement;
    expect(empresaInput.value).toBe('');

    fireEvent.change(empresaInput, {
      target: {value: 'EMPRESA DEMO S.A.C.'},
    });
    expect(empresaInput.value).toBe('EMPRESA DEMO S.A.C.');

    fireEvent.click(screen.getByRole('button', {name: /cargar ejemplo/i}));
    expect(empresaInput.value).toBe('CONSTRUCTORA ANDINA DEL PERÚ S.A.C.');

    await waitFor(() => {
      const downloadBtn = screen.getByRole('button', {name: /descargar pdf/i});
      expect(downloadBtn).not.toBeDisabled();
    });

    fireEvent.click(screen.getByRole('button', {name: /limpiar/i}));
    expect(empresaInput.value).toBe('');
  });
});
