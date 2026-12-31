import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Ticket,
  ArrowLeft,
  Building2,
  Clock,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Users,
  MapPin,
  Info,
  RefreshCw,
} from 'lucide-react';
import { joinTokenQueue } from '../../api/token.api';
import { getClinicById } from '../../api/clinic.api';
import { PageHeader, StatusPill } from '../../components/patient/PatientUI';

function JoinTokenQueue() {
  const { clinicId } = useParams();
  const navigate = useNavigate();

  const [clinic, setClinic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [joining, setJoining] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState('');

  const fetchClinic = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const response = await getClinicById(clinicId);
      setClinic(response.data || null);
    } catch (err) {
      setLoadError(err.response?.data?.message || 'Failed to load clinic information');
    } finally {
      setLoading(false);
    }
  }, [clinicId]);

  useEffect(() => {
    fetchClinic();
  }, [fetchClinic]);

  const handleJoinQueue = async () => {
    setJoining(true);
    setError('');
    try {
      const response = await joinTokenQueue(clinicId);
      setSuccess(response);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to join queue');
    } finally {
      setJoining(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-7 h-7 text-clinical animate-spin" />
      </div>
    );
  }

  if (loadError || !clinic) {
    return (
      <div className="space-y-6">
        <PageHeader
          leading={
            <button
              type="button"
              onClick={() => navigate('/patient/clinics')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary hover:text-ink transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to clinics
            </button>
          }
          eyebrow="Walk-in queue"
          title="Join Token Queue"
        />
        <div className="bg-surface border border-[#ecc9c6] rounded-2xl p-8 text-center">
          <AlertCircle className="w-8 h-8 text-[#9b2c2c] mx-auto mb-3" />
          <p className="text-base font-semibold text-ink">Clinic could not be loaded</p>
          <p className="text-sm text-ink-muted mt-1">{loadError || 'Clinic not found.'}</p>
          <button
            type="button"
            onClick={fetchClinic}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-clinical text-white text-sm font-medium hover:bg-clinical-hover transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (clinic.clinicType && clinic.clinicType !== 'TOKEN') {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Scheduling"
          title={clinic.name}
          description="This clinic uses scheduled appointment slots rather than a walk-in token queue."
        />
        <div className="bg-surface border border-border rounded-2xl p-8 text-center">
          <p className="text-sm text-ink-secondary mb-5">
            Select a physician from this clinic to book a scheduled time slot.
          </p>
          <button
            type="button"
            onClick={() => navigate(`/patient/clinics/${clinicId}`)}
            className="px-5 py-2.5 rounded-lg bg-clinical text-white text-sm font-medium hover:bg-clinical-hover transition-colors"
          >
            View doctors &amp; book
          </button>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="max-w-xl mx-auto">
        <div className="bg-surface border border-border rounded-2xl p-8 text-center shadow-card">
          <div className="w-14 h-14 rounded-2xl bg-sage-wash border border-sage-soft flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-7 h-7 text-sage" strokeWidth={1.8} />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-sage mb-1">
            Confirmed
          </p>
          <h1 className="font-serif font-medium text-2xl sm:text-3xl text-ink">
            Your token is ready.
          </h1>

          <div className="my-7 py-5 px-8 rounded-2xl bg-sage-wash/60 border border-sage-soft inline-flex items-center gap-3">
            <Ticket className="w-7 h-7 text-sage" strokeWidth={1.7} />
            <span className="text-4xl font-semibold text-ink tabular-nums tracking-[-0.03em]">
              #{success.tokenNumber}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left mb-6">
            <div className="p-3.5 rounded-xl bg-canvas border border-border">
              <p className="text-[11px] text-ink-muted mb-1 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5" /> Clinic
              </p>
              <p className="text-xs font-semibold text-ink truncate">{clinic.name}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-canvas border border-border">
              <p className="text-[11px] text-ink-muted mb-1 flex items-center gap-1">
                <Users className="w-3.5 h-3.5" /> Ahead
              </p>
              <p className="text-sm font-semibold text-ink tabular-nums">
                {success.tokensAhead} patient{success.tokensAhead === 1 ? '' : 's'}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-canvas border border-border">
              <p className="text-[11px] text-ink-muted mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Est. wait
              </p>
              <p className="text-sm font-semibold text-ink tabular-nums">{success.estimatedWait}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/patient/token')}
              className="w-full sm:w-auto px-6 py-3 rounded-lg bg-sage text-white text-sm font-semibold hover:opacity-92 transition-opacity"
            >
              Track live token
            </button>
            <button
              type="button"
              onClick={() => navigate('/patient/dashboard')}
              className="w-full sm:w-auto px-6 py-3 rounded-lg border border-border-strong bg-surface text-ink text-sm font-medium hover:bg-mist transition-colors"
            >
              Back to dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader
        leading={
          <button
            type="button"
            onClick={() => navigate(`/patient/clinics/${clinicId}`)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary hover:text-ink transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to clinic
          </button>
        }
        eyebrow="Walk-in queue"
        title="Join Token Queue"
        description="Request a virtual token number for today’s outpatient session."
      />

      {/* Clinic Summary Card */}
      <div className="bg-surface border border-border rounded-2xl p-5 sm:p-6 space-y-5 shadow-card">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-sage-wash border border-sage-soft flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5 text-sage" strokeWidth={1.7} />
            </div>
            <div>
              <h2 className="text-base font-semibold text-ink">{clinic.name}</h2>
              <p className="text-sm text-ink-secondary mt-0.5 flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-ink-muted shrink-0 mt-1" />
                <span>{clinic.address}</span>
              </p>
              {clinic.workingHours && (
                <p className="text-xs text-ink-muted mt-1">{clinic.workingHours}</p>
              )}
            </div>
          </div>
          <StatusPill tone="sage">Token queue</StatusPill>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-[#fdf1f0] border border-[#ecc9c6] flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#9b2c2c] shrink-0 mt-0.5" />
            <p className="text-sm text-[#9b2c2c]">{error}</p>
          </div>
        )}

        <button
          type="button"
          onClick={handleJoinQueue}
          disabled={joining}
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-sage text-white text-sm font-semibold hover:opacity-92 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {joining ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Assigning token...
            </>
          ) : (
            <>
              <Ticket className="w-4 h-4" />
              Confirm &amp; Join Queue
            </>
          )}
        </button>
      </div>

      {/* Info Note */}
      <div className="p-4 rounded-xl bg-blue-wash border border-clinical-soft flex items-start gap-3 text-sm text-ink-secondary">
        <Info className="w-4 h-4 text-clinical shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Once assigned, follow your position live from the <strong>My Token</strong> page and
          head to the clinic shortly before your number is called.
        </p>
      </div>
    </div>
  );
}

export default JoinTokenQueue;
