import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Download} from 'lucide-react';
import {PdfPreview} from './components/PdfPreview';
import {SctrForm} from './components/SctrForm';
import {generateSctrPdf} from './lib/pdfGenerator';
import {buildSafePdfFilename, validateSctrForm} from './lib/validation';
import {
  INITIAL_SCTR_DATA,
  SAMPLE_SCTR_DATA,
  type SctrFormData,
} from './types/sctr';

export default function App() {
  const [formData, setFormData] = useState<SctrFormData>(INITIAL_SCTR_DATA);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<'form' | 'preview'>('form');
  const generationSeqRef = useRef(0);

  const errors = useMemo(() => validateSctrForm(formData), [formData]);

  useEffect(() => {
    const seq = ++generationSeqRef.current;
    setIsGenerating(true);

    const timer = window.setTimeout(async () => {
      try {
        const bytes = await generateSctrPdf(formData);
        if (seq === generationSeqRef.current) {
          setPdfBytes(bytes);
          setGenerationError(null);
        }
      } catch (err) {
        if (seq === generationSeqRef.current) {
          const message =
            err instanceof Error
              ? err.message
              : 'Error inesperado al generar el documento PDF.';
          setGenerationError(message);
        }
      } finally {
        if (seq === generationSeqRef.current) {
          setIsGenerating(false);
        }
      }
    }, 180);

    return () => {
      window.clearTimeout(timer);
    };
  }, [formData]);

  const handleDownload = useCallback(() => {
    if (!pdfBytes) return;
    const filename = buildSafePdfFilename(
      formData.empresa,
      formData.numeroDocumento,
    );
    const blob = new Blob([new Uint8Array(pdfBytes)], {type: 'application/pdf'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [pdfBytes, formData.empresa, formData.numeroDocumento]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* 3-Zone Top Bar */}
      <header className="sticky top-0 z-20 h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-8">
        <span className="text-sm sm:text-base font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
          Solicitud SCTR · La Positiva EPS
        </span>

        <div className="flex items-center gap-4">
          <span className="hidden lg:inline text-xs text-slate-500 whitespace-nowrap shrink-0">
            Copia Paciente y Clínica · Generación en navegador
          </span>

          <div
            className="flex lg:hidden items-center gap-1 p-1 bg-slate-100 rounded-md"
            role="tablist"
            aria-label="Cambiar vista"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mobileView === 'form'}
              onClick={() => setMobileView('form')}
              className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                mobileView === 'form'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              Formulario
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileView === 'preview'}
              onClick={() => setMobileView('preview')}
              className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                mobileView === 'preview'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              Vista previa PDF
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownload}
          disabled={!pdfBytes || isGenerating}
          className="inline-flex items-center gap-2 rounded-md bg-[#0F4C81] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B3B66] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] focus-visible:ring-offset-2"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Descargar PDF
        </button>
      </header>

      {/* Main Split Workspace */}
      <main className="flex-1 flex flex-col lg:flex-row">
        <section
          aria-label="Formulario de solicitud SCTR"
          className={`w-full lg:w-[54%] bg-white ${
            mobileView === 'preview' ? 'hidden lg:block' : 'block'
          }`}
        >
          <SctrForm
            data={formData}
            errors={errors}
            onChange={setFormData}
            onLoadSample={() => setFormData(SAMPLE_SCTR_DATA)}
            onReset={() => setFormData(INITIAL_SCTR_DATA)}
          />
        </section>

        <section
          aria-label="Vista previa del PDF generado"
          className={`w-full lg:w-[46%] lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem)] ${
            mobileView === 'form' ? 'hidden lg:block' : 'block h-[calc(100vh-3.5rem)]'
          }`}
        >
          <PdfPreview
            pdfBytes={pdfBytes}
            isGenerating={isGenerating}
            error={generationError}
            onDownload={handleDownload}
          />
        </section>
      </main>
    </div>
  );
}
