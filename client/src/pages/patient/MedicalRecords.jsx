import { useState, useEffect, useCallback, useRef } from 'react';
import {
  FileText,
  Upload,
  File,
  Image as ImageIcon,
  Calendar,
  Eye,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  X,
  Brain,
  Stethoscope,
  Building2,
  Download,
  Ticket,
  CalendarCheck,
  RefreshCw,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { uploadReport, getMyReports, deleteReport } from '../../api/report.api';
import { getPatientConsultationHistory } from '../../api/consultation.api';
import apiClient from '../../api/apiClient';
import {
  EmptyState,
  PageHeader,
  StatusPill,
  ToastBanner,
} from '../../components/patient/PatientUI';
import { CALM_EASE } from '../../components/landing/motionConfig';

const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];

function MedicalRecords() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState('reports');

  // Uploaded reports state
  const [reports, setReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(true);
  const [reportsError, setReportsError] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [title, setTitle] = useState('');
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDeleteReport, setConfirmDeleteReport] = useState(null);

  // Consultation history state (real backend endpoint!)
  const [consultations, setConsultations] = useState([]);
  const [loadingConsults, setLoadingConsults] = useState(true);
  const [consultsError, setConsultsError] = useState('');

  // Toast
  const [toast, setToast] = useState(null);

  // AI Analysis Modal state
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiReportTitle, setAiReportTitle] = useState('');

  const fetchReports = useCallback(async () => {
    setLoadingReports(true);
    setReportsError('');
    try {
      const res = await getMyReports();
      setReports(res.reports || []);
    } catch (error) {
      setReportsError(error.response?.data?.message || 'Failed to fetch reports');
    } finally {
      setLoadingReports(false);
    }
  }, []);

  const fetchConsultations = useCallback(async () => {
    setLoadingConsults(true);
    setConsultsError('');
    try {
      const res = await getPatientConsultationHistory();
      setConsultations(res.data || []);
    } catch (error) {
      setConsultsError(error.response?.data?.message || 'Failed to load consultation history');
    } finally {
      setLoadingConsults(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
    fetchConsultations();
  }, [fetchReports, fetchConsultations]);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        if (showAiModal) {
          setShowAiModal(false);
          setAiResult(null);
        }
        if (confirmDeleteReport) {
          setConfirmDeleteReport(null);
        }
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [showAiModal, confirmDeleteReport]);

  const resetFileInput = () => {
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) {
      setToast({ type: 'error', message: 'Please upload PDF, JPG, or PNG files only.' });
      resetFileInput();
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setToast({ type: 'error', message: 'File size must be less than 10MB.' });
      resetFileInput();
      return;
    }
    setSelectedFile(file);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setToast({ type: 'error', message: 'Please select a file to upload.' });
      return;
    }
    if (!title.trim()) {
      setToast({ type: 'error', message: 'Please enter a report title.' });
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('file', selectedFile);

    try {
      await uploadReport(formData);
      setToast({ type: 'success', message: 'Report uploaded successfully.' });
      setTitle('');
      resetFileInput();
      await fetchReports();
    } catch (error) {
      setToast({
        type: 'error',
        message: error.response?.data?.message || 'Failed to upload report',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteReport) return;
    const id = confirmDeleteReport._id;
    setDeletingId(id);
    try {
      await deleteReport(id);
      setToast({ type: 'success', message: 'Report deleted.' });
      setConfirmDeleteReport(null);
      await fetchReports();
    } catch (error) {
      setToast({
        type: 'error',
        message: error.response?.data?.message || 'Failed to delete report',
      });
    } finally {
      setDeletingId(null);
    }
  };

  const handleAnalyze = async (report) => {
    setAiReportTitle(report.title);
    setShowAiModal(true);
    setLoadingAI(true);
    setAiResult(null);

    try {
      const response = await apiClient.post(`/ai-insights/analyze-report/${report._id}`);
      setAiResult(response.data.aiResult);
    } catch (error) {
      setToast({
        type: 'error',
        message: error.response?.data?.message || 'Failed to analyze report',
      });
      setShowAiModal(false);
    } finally {
      setLoadingAI(false);
    }
  };

  const getFileIcon = (type) => {
    const normalized = (type || '').toLowerCase();
    if (normalized.includes('pdf')) return File;
    if (normalized.includes('image') || ['jpg', 'jpeg', 'png'].includes(normalized)) {
      return ImageIcon;
    }
    return FileText;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '—';
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const parseAiResult = (rawResult) => {
    if (typeof rawResult === 'string') {
      const extract = (text, header, nextHeaders) => {
        const pattern = new RegExp(
          `${header}[^:\\n]*:\\s*([\\s\\S]*?)(?=${nextHeaders.map((h) => `${h}[^:\\n]*:`).join('|')}|$)`,
          'i'
        );
        const m = text.match(pattern);
        return m ? m[1].trim() : '';
      };
      const toList = (txt) =>
        txt
          ? txt
              .split(/\n/)
              .map((l) => l.replace(/^[-*•\d.]+\s*/, '').trim())
              .filter(Boolean)
          : [];
      const parsed = {
        summary: extract(rawResult, 'Summary', [
          'Key Findings',
          'Possible Conditions',
          'Suggested Next Steps',
          'Disclaimer',
        ]),
        keyFindings: toList(
          extract(rawResult, 'Key Findings', [
            'Possible Conditions',
            'Suggested Next Steps',
            'Disclaimer',
          ])
        ),
        possibleConditions: toList(
          extract(rawResult, 'Possible Conditions', ['Suggested Next Steps', 'Disclaimer'])
        ),
        suggestedNextSteps: toList(
          extract(rawResult, 'Suggested Next Steps', ['Disclaimer'])
        ),
        disclaimer: extract(rawResult, 'Disclaimer', []),
      };
      if (!parsed.summary && parsed.keyFindings.length === 0) {
        return { rawText: rawResult };
      }
      return parsed;
    }

    return {
      summary: rawResult.aiSummary || '',
      keyFindings: rawResult.keyFindings || [],
      possibleConditions: rawResult.possibleConditions || [],
      suggestedNextSteps: rawResult.suggestedNextSteps || [],
    };
  };

  return (
    <div className="space-y-6">
      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

      <PageHeader
        eyebrow="Health documents"
        title="Medical Records"
        description="Store uploaded lab reports, review AI-assisted summaries, and browse past consultations."
      />

      {/* Segmented Tabs */}
      <div
        role="tablist"
        aria-label="Medical record sections"
        className="inline-flex items-center p-1 rounded-full bg-surface border border-border"
      >
        {[
          { id: 'reports', label: `Uploaded Reports (${reports.length})` },
          { id: 'consultations', label: `Consultation History (${consultations.length})` },
        ].map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTab(tab.id)}
              className={`relative px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors ${
                isSelected ? 'text-ink' : 'text-ink-muted hover:text-ink-secondary'
              }`}
            >
              {isSelected && (
                <motion.span
                  layoutId="records-tab-pill"
                  transition={{ duration: 0.25, ease: CALM_EASE }}
                  className="absolute inset-0 bg-blue-wash border border-clinical-soft rounded-full"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: UPLOADED REPORTS */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          {/* Upload Card */}
          <section className="bg-surface border border-border rounded-2xl p-5 sm:p-6">
            <div className="mb-5">
              <h2 className="text-base font-semibold text-ink">Upload New Report</h2>
              <p className="text-xs text-ink-muted mt-0.5">
                PDF, JPG, or PNG files up to 10MB.
              </p>
            </div>

            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label htmlFor="report-title" className="block text-sm font-medium text-ink mb-2">
                  Report Title <span className="text-[#9b2c2c]">*</span>
                </label>
                <input
                  type="text"
                  id="report-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Complete blood count, Chest X-ray..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border-strong bg-surface text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-clinical-soft focus:border-clinical"
                  required
                />
              </div>

              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  id="file-input"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label
                  htmlFor="file-input"
                  className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full p-6 rounded-xl border border-dashed border-border-strong bg-canvas hover:bg-blue-wash/40 hover:border-clinical cursor-pointer transition-colors"
                >
                  <Upload className="w-5 h-5 text-clinical shrink-0" strokeWidth={1.75} />
                  <span className="text-sm text-ink-secondary text-center">
                    {selectedFile ? (
                      <span className="font-medium text-ink">{selectedFile.name}</span>
                    ) : (
                      'Choose a PDF, JPG, or PNG file (max 10MB)'
                    )}
                  </span>
                </label>

                {selectedFile && (
                  <div className="mt-2.5 flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-canvas border border-border">
                    <span className="inline-flex items-center gap-2 text-xs text-ink-secondary truncate">
                      <File className="w-4 h-4 text-clinical shrink-0" />
                      <span className="truncate">{selectedFile.name}</span>
                    </span>
                    <button
                      type="button"
                      onClick={resetFileInput}
                      aria-label="Remove selected file"
                      className="p-1 rounded text-ink-muted hover:text-[#9b2c2c] transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={uploading || !selectedFile || !title.trim()}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-clinical text-white text-sm font-medium hover:bg-clinical-hover transition-colors disabled:bg-border-strong disabled:cursor-not-allowed"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      Upload Report
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>

          {/* Reports List */}
          <section className="space-y-4">
            <h2 className="text-base font-semibold text-ink">Your Reports</h2>

            {loadingReports ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-40 bg-surface border border-border rounded-xl animate-pulse"
                  />
                ))}
              </div>
            ) : reportsError ? (
              <div className="bg-surface border border-[#ecc9c6] rounded-xl p-6 text-center">
                <p className="text-sm font-medium text-[#9b2c2c]">{reportsError}</p>
                <button
                  type="button"
                  onClick={fetchReports}
                  className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface border border-border text-xs font-semibold text-ink hover:bg-mist"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Retry
                </button>
              </div>
            ) : reports.length === 0 ? (
              <EmptyState
                icon={FileText}
                title="No reports uploaded yet"
                description="Upload your lab tests or scans above to keep them handy for appointments."
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {reports.map((report) => {
                  const FileIcon = getFileIcon(report.fileType);
                  const isDeleting = deletingId === report._id;

                  return (
                    <article
                      key={report._id}
                      className="bg-surface border border-border rounded-xl p-5 flex flex-col justify-between transition-all duration-200 hover:border-border-strong hover:shadow-card"
                    >
                      <div>
                        <div className="flex items-start gap-3 mb-3">
                          <div className="w-10 h-10 rounded-lg bg-blue-wash border border-clinical-soft flex items-center justify-center shrink-0">
                            <FileIcon className="w-5 h-5 text-clinical" strokeWidth={1.7} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3
                              className="text-sm font-semibold text-ink truncate"
                              title={report.title}
                            >
                              {report.title}
                            </h3>
                            <p className="text-xs text-ink-muted flex items-center gap-1 mt-1">
                              <Calendar className="w-3 h-3 shrink-0" />
                              {formatDate(report.uploadedAt)}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 mt-2 border-t border-border/80 space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/report-viewer?url=${encodeURIComponent(report.fileUrl)}`)
                            }
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-border-strong bg-surface text-xs font-medium text-ink hover:bg-mist transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAnalyze(report)}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-sage-soft bg-sage-wash text-xs font-medium text-sage hover:bg-[#e1eeea] transition-colors"
                          >
                            <Brain className="w-3.5 h-3.5" />
                            AI Summary
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteReport(report)}
                          disabled={isDeleting}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-ink-muted hover:text-[#9b2c2c] hover:bg-[#fdf1f0] transition-colors disabled:opacity-50"
                        >
                          {isDeleting ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                          Delete report
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: CONSULTATION HISTORY */}
      {activeTab === 'consultations' && (
        <section className="space-y-4">
          {loadingConsults ? (
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="h-36 bg-surface border border-border rounded-xl animate-pulse"
                />
              ))}
            </div>
          ) : consultsError ? (
            <div className="bg-surface border border-[#ecc9c6] rounded-xl p-6 text-center">
              <p className="text-sm font-medium text-[#9b2c2c]">{consultsError}</p>
              <button
                type="button"
                onClick={fetchConsultations}
                className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface border border-border text-xs font-semibold text-ink hover:bg-mist"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry
              </button>
            </div>
          ) : consultations.length === 0 ? (
            <EmptyState
              icon={Stethoscope}
              title="No consultation records yet"
              description="Completed clinic visits, diagnoses, and prescriptions will appear here automatically."
            />
          ) : (
            <div className="space-y-4">
              {consultations.map((consult) => (
                <article
                  key={consult._id}
                  className="bg-surface border border-border rounded-2xl p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-sage-wash border border-sage-soft flex items-center justify-center shrink-0">
                        <Stethoscope className="w-5 h-5 text-sage" strokeWidth={1.7} />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-ink">
                          Dr. {consult.doctor?.user?.name || 'Physician'}
                        </h3>
                        <p className="text-xs text-ink-muted flex items-center gap-1.5 mt-0.5">
                          <Building2 className="w-3.5 h-3.5 shrink-0" />
                          <span>{consult.clinic?.name || 'Outpatient clinic'}</span>
                          <span>·</span>
                          <span className="tabular-nums">
                            {formatDate(consult.completedAt || consult.consultationDate)}
                          </span>
                        </p>
                      </div>
                    </div>

                    <StatusPill tone={consult.originType === 'TOKEN' ? 'sage' : 'clinical'}>
                      {consult.originType === 'TOKEN' ? (
                        <>
                          <Ticket className="w-3 h-3" />
                          Token visit
                        </>
                      ) : (
                        <>
                          <CalendarCheck className="w-3 h-3" />
                          Appointment
                        </>
                      )}
                    </StatusPill>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-border/80">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-ink-muted mb-1">
                        Diagnosis
                      </p>
                      <p className="text-sm text-ink leading-relaxed">
                        {consult.diagnosis || '—'}
                      </p>
                    </div>
                    {consult.prescription && (
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-ink-muted mb-1">
                          Prescription Notes
                        </p>
                        <p className="text-sm text-ink-secondary leading-relaxed whitespace-pre-wrap">
                          {consult.prescription}
                        </p>
                      </div>
                    )}
                    {consult.consultationNotes && (
                      <div className="md:col-span-2">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-ink-muted mb-1">
                          Consultation Notes
                        </p>
                        <p className="text-sm text-ink-secondary leading-relaxed whitespace-pre-wrap">
                          {consult.consultationNotes}
                        </p>
                      </div>
                    )}
                  </div>

                  {consult.prescriptionUrl && (
                    <div className="pt-3 border-t border-border/80 flex justify-end">
                      <button
                        type="button"
                        onClick={() => window.open(consult.prescriptionUrl, '_blank')}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sage-wash border border-sage-soft text-sage text-xs font-semibold hover:bg-[#e1eeea] transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download Prescription PDF
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Delete Confirmation Modal (replaces window.confirm) */}
      <AnimatePresence>
        {confirmDeleteReport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-ink/35 backdrop-blur-[2px]"
              onClick={() => setConfirmDeleteReport(null)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-report-title"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.2, ease: CALM_EASE }}
              className="relative bg-surface border border-border rounded-2xl shadow-float w-full max-w-sm p-6 z-10"
            >
              <h3 id="delete-report-title" className="text-base font-semibold text-ink">
                Delete this report?
              </h3>
              <p className="text-sm text-ink-secondary mt-2 leading-relaxed">
                <span className="font-medium text-ink">{confirmDeleteReport.title}</span> will be
                permanently removed from your medical records.
              </p>
              <div className="mt-6 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteReport(null)}
                  className="px-4 py-2 rounded-lg border border-border-strong bg-surface text-sm font-medium text-ink hover:bg-mist"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deletingId === confirmDeleteReport._id}
                  onClick={handleConfirmDelete}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#b33832] text-white text-sm font-medium hover:bg-[#992d28] disabled:opacity-60"
                >
                  {deletingId === confirmDeleteReport._id && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* AI Analysis Modal */}
      <AnimatePresence>
        {showAiModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-ink/35 backdrop-blur-[2px]"
              onClick={() => {
                setShowAiModal(false);
                setAiResult(null);
              }}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="ai-modal-title"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.22, ease: CALM_EASE }}
              className="relative bg-surface border border-border rounded-2xl shadow-float w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden z-10"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-canvas/60">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-sage-wash border border-sage-soft text-sage flex items-center justify-center shrink-0">
                    <Brain className="w-5 h-5" strokeWidth={1.7} />
                  </div>
                  <div className="min-w-0">
                    <h3 id="ai-modal-title" className="text-base font-semibold text-ink">
                      AI Report Summary
                    </h3>
                    <p className="text-xs text-ink-muted truncate">
                      {aiReportTitle || 'Automated informational summary'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close AI summary modal"
                  onClick={() => {
                    setShowAiModal(false);
                    setAiResult(null);
                  }}
                  className="p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-mist transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div data-lenis-prevent className="p-6 overflow-y-auto flex-1">
                {loadingAI ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <Loader2 className="w-8 h-8 text-sage animate-spin mb-3" />
                    <p className="text-sm font-medium text-ink">Reviewing report contents...</p>
                    <p className="text-xs text-ink-muted mt-1">This usually takes a few seconds.</p>
                  </div>
                ) : aiResult ? (
                  (() => {
                    const data = parseAiResult(aiResult);
                    if (data.rawText) {
                      return (
                        <div className="space-y-4">
                          <div className="whitespace-pre-wrap text-sm text-ink-secondary bg-canvas p-5 rounded-xl border border-border leading-relaxed">
                            {data.rawText}
                          </div>
                          <div className="p-4 bg-[#fdf6ea] border border-[#ebd6ad] rounded-xl flex items-start gap-3">
                            <AlertCircle className="w-4 h-4 text-[#8a5b12] shrink-0 mt-0.5" />
                            <p className="text-xs text-[#8a5b12] leading-relaxed">
                              This summary is informational only and does not constitute medical
                              advice, diagnosis, or treatment. Always consult a qualified physician.
                            </p>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div className="space-y-5">
                        {data.summary && (
                          <div className="bg-sage-wash/55 p-5 rounded-xl border border-sage-soft">
                            <h4 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-sage mb-2">
                              Summary
                            </h4>
                            <p className="text-sm text-ink leading-relaxed whitespace-pre-wrap">
                              {data.summary}
                            </p>
                          </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {data.keyFindings?.length > 0 && (
                            <div className="bg-surface p-4 rounded-xl border border-border">
                              <h4 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted mb-3">
                                Key Findings
                              </h4>
                              <ul className="space-y-2">
                                {data.keyFindings.map((finding, idx) => (
                                  <li
                                    key={`${finding}-${idx}`}
                                    className="flex items-start gap-2 text-sm text-ink-secondary leading-relaxed"
                                  >
                                    <span className="w-1.5 h-1.5 rounded-full bg-clinical mt-2 shrink-0" />
                                    {finding}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {data.possibleConditions?.length > 0 && (
                            <div className="bg-surface p-4 rounded-xl border border-border">
                              <h4 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted mb-3">
                                Possible Topics to Discuss
                              </h4>
                              <ul className="space-y-2">
                                {data.possibleConditions.map((condition, idx) => (
                                  <li
                                    key={`${condition}-${idx}`}
                                    className="flex items-start gap-2 text-sm text-ink-secondary leading-relaxed"
                                  >
                                    <span className="w-1.5 h-1.5 rounded-full bg-sage mt-2 shrink-0" />
                                    {condition}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>

                        {data.suggestedNextSteps?.length > 0 && (
                          <div className="bg-blue-wash/60 p-5 rounded-xl border border-clinical-soft">
                            <h4 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-clinical mb-3">
                              Suggested Next Steps
                            </h4>
                            <ul className="space-y-2">
                              {data.suggestedNextSteps.map((step, idx) => (
                                <li
                                  key={`${step}-${idx}`}
                                  className="flex items-start gap-2 text-sm text-ink leading-relaxed"
                                >
                                  <CheckCircle2 className="w-4 h-4 text-clinical mt-0.5 shrink-0" />
                                  {step}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="p-4 bg-[#fdf6ea] border border-[#ebd6ad] rounded-xl flex items-start gap-3">
                          <AlertCircle className="w-4 h-4 text-[#8a5b12] shrink-0 mt-0.5" />
                          <p className="text-xs text-[#8a5b12] leading-relaxed">
                            {data.disclaimer ||
                              'This AI analysis is provided for informational purposes only and does not constitute medical advice, diagnosis, or treatment. Always consult a qualified healthcare provider.'}
                          </p>
                        </div>
                      </div>
                    );
                  })()
                ) : null}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default MedicalRecords;
