import React, {useEffect, useRef, useState} from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileWarning,
  Loader2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorkerUrl;

interface PdfPreviewProps {
  pdfBytes: Uint8Array | null;
  isGenerating: boolean;
  error: string | null;
  onDownload: () => void;
}

export const PdfPreview: React.FC<PdfPreviewProps> = ({
  pdfBytes,
  isGenerating,
  error,
  onDownload,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(4);
  const [zoom, setZoom] = useState(1);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [isRenderingPage, setIsRenderingPage] = useState(false);

  useEffect(() => {
    if (!pdfBytes || pdfBytes.byteLength === 0) {
      return;
    }

    let cancelled = false;
    let loadingTask: pdfjsLib.PDFDocumentLoadingTask | null = null;
    let renderTask: pdfjsLib.RenderTask | null = null;

    const renderPage = async () => {
      setIsRenderingPage(true);
      setRenderError(null);
      try {
        // Clone bytes because pdf.js transfers/detaches the underlying ArrayBuffer to the worker
        const copy = new Uint8Array(pdfBytes);
        loadingTask = pdfjsLib.getDocument({data: copy});
        const pdfDoc = await loadingTask.promise;
        if (cancelled) {
          return;
        }

        setTotalPages(pdfDoc.numPages);
        const safePage = Math.min(Math.max(1, currentPage), pdfDoc.numPages);
        if (safePage !== currentPage) {
          setCurrentPage(safePage);
        }

        const page = await pdfDoc.getPage(safePage);
        if (cancelled) {
          return;
        }

        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (!canvas || !container) {
          return;
        }

        const baseViewport = page.getViewport({scale: 1});
        const availableWidth = Math.max(container.clientWidth - 32, 320);
        const fitScale = availableWidth / baseViewport.width;
        const cssScale = fitScale * zoom;
        const outputScale = Math.min(window.devicePixelRatio || 1, 2);

        const viewport = page.getViewport({scale: cssScale});
        canvas.width = Math.floor(viewport.width * outputScale);
        canvas.height = Math.floor(viewport.height * outputScale);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          return;
        }

        ctx.setTransform(outputScale, 0, 0, outputScale, 0, 0);
        renderTask = page.render({
          canvas,
          canvasContext: ctx,
          viewport,
        });
        await renderTask.promise;
        await pdfDoc.cleanup();
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error ? err.message : 'Error al renderizar vista previa PDF.';
          setRenderError(message);
        }
      } finally {
        if (!cancelled) {
          setIsRenderingPage(false);
        }
      }
    };

    void renderPage();

    return () => {
      cancelled = true;
      renderTask?.cancel();
      void loadingTask?.destroy();
    };
  }, [pdfBytes, currentPage, zoom]);

  const pageLabel =
    currentPage <= 2
      ? `Copia Paciente (${currentPage}/${totalPages})`
      : `Copia Clínica (${currentPage}/${totalPages})`;

  return (
    <div className="flex flex-col h-full bg-slate-100 border-l border-slate-200">
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-white border-b border-slate-200">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage <= 1}
            aria-label="Página anterior"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-1 px-1" role="group" aria-label="Páginas del PDF">
            {[1, 2, 3, 4].map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => setCurrentPage(pageNum)}
                className={`h-8 min-w-8 px-2 rounded-md text-xs font-medium tabular-nums transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] ${
                  currentPage === pageNum
                    ? 'bg-[#0F4C81] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {pageNum}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage >= totalPages}
            aria-label="Página siguiente"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <span className="hidden xl:inline-block ml-2 text-xs text-slate-500 tabular-nums whitespace-nowrap">
            {pageLabel}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.15).toFixed(2)))}
            disabled={zoom <= 0.75}
            aria-label="Alejar"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81]"
          >
            <ZoomOut className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="text-xs font-medium text-slate-600 tabular-nums w-11 text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.75, +(z + 0.15).toFixed(2)))}
            disabled={zoom >= 1.75}
            aria-label="Acercar"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81]"
          >
            <ZoomIn className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        ref={containerRef}
        className="relative flex-1 overflow-auto p-4 flex justify-center items-start"
      >
        {(error || renderError) && (
          <div className="max-w-md my-12 rounded-lg border border-red-200 bg-white p-5 text-center">
            <FileWarning className="h-7 w-7 text-red-600 mx-auto mb-2" aria-hidden="true" />
            <p className="text-sm font-semibold text-slate-900">
              No se pudo generar la vista previa
            </p>
            <p className="text-xs text-slate-600 mt-1">{error ?? renderError}</p>
          </div>
        )}

        {!error && !renderError && !pdfBytes && (
          <div className="my-20 flex flex-col items-center gap-2 text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin text-[#0F4C81]" aria-hidden="true" />
            <span className="text-xs font-medium">Preparando plantilla SCTR...</span>
          </div>
        )}

        {!error && !renderError && pdfBytes && (
          <div className="relative bg-white shadow-sm border border-slate-200">
            <canvas
              ref={canvasRef}
              aria-label={`Vista previa PDF ${pageLabel}`}
              className="block"
            />
            {(isGenerating || isRenderingPage) && (
              <div className="absolute top-2 right-2 inline-flex items-center gap-1.5 rounded bg-white/95 border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-600 shadow-xs">
                <Loader2 className="h-3 w-3 animate-spin text-[#0F4C81]" aria-hidden="true" />
                Actualizando
              </div>
            )}
          </div>
        )}
      </div>

      <div className="px-4 py-2.5 bg-white border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
        <span className="tabular-nums">{pageLabel}</span>
        <button
          type="button"
          onClick={onDownload}
          disabled={!pdfBytes || isGenerating}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F4C81] hover:underline disabled:opacity-40 whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Guardar PDF ({totalPages} págs.)
        </button>
      </div>
    </div>
  );
};
