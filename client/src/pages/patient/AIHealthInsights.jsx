import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Brain,
  Upload,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Info,
  X,
  ArrowRight,
} from 'lucide-react';
import { PageHeader, StatusPill } from '../../components/patient/PatientUI';

const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

function AIHealthInsights() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [insights, setInsights] = useState(null);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Please select a PDF, JPG, or PNG file.');
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB.');
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    setSelectedFile(file);
    setError('');
    setInsights(null);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setError('Please select a file first.');
      return;
    }

    setAnalyzing(true);
    setError('');

    // Simulated preview delay (live AI analysis runs inside Medical Records)
    await new Promise((resolve) => setTimeout(resolve, 1600));

    setInsights({
      summary:
        'Sample preview output: general indicators appear within standard reference ranges, with one area suggested for routine follow-up discussion.',
      conditions: [
        {
          name: 'Vitamin D Levels',
          status: 'attention',
          description: 'Slightly below optimal range in this sample summary.',
        },
        {
          name: 'Cholesterol',
          status: 'normal',
          description: 'Within healthy limits in this sample summary.',
        },
        {
          name: 'Blood Pressure',
          status: 'normal',
          description: 'Normal range in this sample summary.',
        },
      ],
      actions: [
        'Note questions about Vitamin D intake for your next physician visit',
        'Maintain regular physical activity and balanced nutrition',
        'Confirm follow-up lab intervals with your doctor',
      ],
    });

    setAnalyzing(false);
  };

  const clearResults = () => {
    setSelectedFile(null);
    setInsights(null);
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Informational preview"
        title="AI Health Insights"
        description="Preview how MediConnect summarizes lab documents into plain-language discussion points."
        actions={<StatusPill tone="sage">Sample preview</StatusPill>}
      />

      {/* Bridge to real AI analysis in Medical Records */}
      <div className="bg-blue-wash border border-clinical-soft rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 text-sm text-ink-secondary">
          <Info className="w-4 h-4 text-clinical shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            This standalone page shows a <strong className="text-ink">simulated preview</strong>.
            To run live AI report analysis on your actual uploaded documents, use{' '}
            <strong className="text-ink">Medical Records</strong>.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/patient/records')}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface border border-clinical-soft text-xs font-semibold text-clinical hover:bg-mist transition-colors shrink-0"
        >
          Open Medical Records
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Preview Upload Card */}
      <section className="bg-surface border border-border rounded-2xl p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-semibold text-ink">Try a Sample Summary</h2>

        {error && (
          <div className="p-3.5 rounded-xl bg-[#fdf1f0] border border-[#ecc9c6] flex items-center gap-2.5 text-sm text-[#9b2c2c]">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          id="ai-file-input"
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={handleFileChange}
          className="hidden"
        />
        <label
          htmlFor="ai-file-input"
          className="flex flex-col items-center justify-center gap-2 w-full p-8 border border-dashed border-border-strong rounded-xl bg-canvas hover:bg-blue-wash/40 hover:border-clinical cursor-pointer transition-colors text-center"
        >
          <Upload className="w-6 h-6 text-clinical" strokeWidth={1.7} />
          <p className="text-sm font-medium text-ink">
            {selectedFile ? selectedFile.name : 'Choose a PDF, JPG, or PNG file'}
          </p>
          <p className="text-xs text-ink-muted">No file leaves your browser on this preview screen.</p>
        </label>

        {selectedFile && (
          <div className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-canvas border border-border">
            <span className="inline-flex items-center gap-2 text-xs text-ink-secondary truncate">
              <FileText className="w-4 h-4 text-clinical shrink-0" />
              <span className="truncate">{selectedFile.name}</span>
            </span>
            <button
              type="button"
              onClick={clearResults}
              aria-label="Clear selected file"
              className="p-1 rounded text-ink-muted hover:text-[#9b2c2c]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={handleAnalyze}
          disabled={analyzing || !selectedFile}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-clinical text-white text-sm font-medium hover:bg-clinical-hover transition-colors disabled:bg-border-strong disabled:cursor-not-allowed"
        >
          {analyzing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating sample preview...
            </>
          ) : (
            <>
              <Brain className="w-4 h-4" />
              Preview Sample Summary
            </>
          )}
        </button>
      </section>

      {/* Output */}
      {insights && (
        <div className="space-y-4">
          <div className="bg-sage-wash/55 border border-sage-soft rounded-xl p-5">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-sage mb-2">
              Summary
            </h3>
            <p className="text-sm text-ink leading-relaxed">{insights.summary}</p>
          </div>

          <div className="bg-surface border border-border rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-ink">Indicators Highlighted</h3>
            {insights.conditions.map((condition) => (
              <div
                key={condition.name}
                className={`p-3.5 rounded-lg border ${
                  condition.status === 'attention'
                    ? 'bg-[#fdf6ea] border-[#ebd6ad]'
                    : 'bg-sage-wash/45 border-sage-soft'
                }`}
              >
                <div className="flex items-center gap-2">
                  {condition.status === 'attention' ? (
                    <AlertTriangle className="w-4 h-4 text-[#8a5b12] shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-sage shrink-0" />
                  )}
                  <span className="text-sm font-medium text-ink">{condition.name}</span>
                </div>
                <p className="text-xs text-ink-secondary mt-1 ml-6">{condition.description}</p>
              </div>
            ))}
          </div>

          <div className="bg-surface border border-border rounded-xl p-5">
            <h3 className="text-sm font-semibold text-ink mb-3">Suggested Questions</h3>
            <ul className="space-y-2">
              {insights.actions.map((action) => (
                <li key={action} className="flex items-start gap-2 text-sm text-ink-secondary">
                  <CheckCircle2 className="w-4 h-4 text-clinical mt-0.5 shrink-0" />
                  <span>{action}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <div className="p-4 rounded-xl bg-[#fdf6ea] border border-[#ebd6ad] flex items-start gap-3">
        <Info className="w-4 h-4 text-[#8a5b12] shrink-0 mt-0.5" />
        <p className="text-xs text-[#8a5b12] leading-relaxed">
          AI summaries are for informational purposes only and do not constitute medical advice,
          diagnosis, or treatment. Always consult a qualified healthcare professional.
        </p>
      </div>
    </div>
  );
}

export default AIHealthInsights;
