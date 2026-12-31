import { useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Download, ExternalLink, FileWarning } from 'lucide-react';

const isSafeUrl = (raw) => {
  if (!raw) return false;
  try {
    const parsed = new URL(raw, window.location.origin);
    return ['http:', 'https:', 'blob:'].includes(parsed.protocol);
  } catch {
    return false;
  }
};

const isImageUrl = (raw) => /\.(jpe?g|png|webp|gif)(\?.*)?$/i.test(raw || '');

export default function ReportViewer() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const rawUrl = params.get('url');

  const safeUrl = useMemo(() => (isSafeUrl(rawUrl) ? rawUrl : null), [rawUrl]);
  const showAsImage = useMemo(() => isImageUrl(safeUrl), [safeUrl]);

  if (!safeUrl) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-6 font-sans">
        <div className="bg-surface border border-border rounded-2xl p-8 max-w-md w-full text-center shadow-card">
          <div className="w-12 h-12 rounded-xl bg-mist border border-border flex items-center justify-center mx-auto mb-4">
            <FileWarning className="w-6 h-6 text-ink-muted" />
          </div>
          <h1 className="text-base font-semibold text-ink">Report unavailable</h1>
          <p className="text-sm text-ink-muted mt-1.5 leading-relaxed">
            No valid document link was provided for this report.
          </p>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-clinical text-white text-sm font-medium hover:bg-clinical-hover transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Go back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-canvas font-sans">
      <header className="h-14 bg-surface border-b border-border px-4 sm:px-6 flex items-center justify-between gap-3 shrink-0">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <span className="text-sm font-semibold text-ink truncate hidden sm:inline">
          Medical Report Viewer
        </span>

        <div className="flex items-center gap-2">
          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-strong bg-surface text-xs font-medium text-ink hover:bg-mist transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Open tab</span>
          </a>
          <a
            href={safeUrl}
            download
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-clinical text-white text-xs font-medium hover:bg-clinical-hover transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Download</span>
          </a>
        </div>
      </header>

      <main className="flex-1 overflow-auto bg-mist/60 flex items-center justify-center p-2 sm:p-4">
        {showAsImage ? (
          <img
            src={safeUrl}
            alt="Uploaded medical report"
            className="max-w-full max-h-full object-contain rounded-lg border border-border bg-surface shadow-card"
          />
        ) : (
          <iframe
            src={safeUrl}
            title="Medical Report Viewer"
            className="w-full h-full rounded-lg border border-border bg-surface"
          />
        )}
      </main>
    </div>
  );
}
