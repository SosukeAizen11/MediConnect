import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Ticket,
  Building2,
  Clock,
  Users,
  Loader2,
  ArrowLeft,
  RefreshCw,
  Info,
  AlertCircle,
  MapPin,
} from 'lucide-react';
import { getMyToken } from '../../api/token.api';
import { EmptyState, PageHeader, StatusPill } from '../../components/patient/PatientUI';

function MyToken() {
  const navigate = useNavigate();
  const [tokenData, setTokenData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchTokenStatus = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError('');

    try {
      const response = await getMyToken();
      setTokenData(response);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load your live token status.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchTokenStatus(false);

    // Calm automatic polling while tab is visible
    const interval = setInterval(() => {
      if (!document.hidden) {
        fetchTokenStatus(true);
      }
    }, 20000);

    return () => clearInterval(interval);
  }, [fetchTokenStatus]);

  const updatedLabel = lastUpdated
    ? `Updated ${lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
    : '';

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-7 h-7 text-clinical animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        leading={
          <button
            type="button"
            onClick={() => navigate('/patient/dashboard')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary hover:text-ink transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to dashboard
          </button>
        }
        eyebrow="Live queue"
        title="My Token Status"
        description="Checks automatically every 20 seconds while this page is open."
        actions={
          <div className="flex items-center gap-3">
            {updatedLabel && (
              <span className="text-xs text-ink-muted tabular-nums hidden sm:inline">
                {updatedLabel}
              </span>
            )}
            <button
              type="button"
              onClick={() => fetchTokenStatus(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-border-strong bg-surface text-xs font-semibold text-ink hover:bg-mist transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        }
      />

      {error ? (
        <div className="bg-surface border border-[#ecc9c6] rounded-2xl p-8 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#fdf1f0] flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-6 h-6 text-[#9b2c2c]" />
          </div>
          <h2 className="text-base font-semibold text-ink">Unable to check token status</h2>
          <p className="text-sm text-ink-muted mt-1">{error}</p>
          <button
            type="button"
            onClick={() => fetchTokenStatus(true)}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-clinical text-white text-sm font-medium hover:bg-clinical-hover transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Try again
          </button>
        </div>
      ) : tokenData?.hasActiveToken ? (
        <>
          <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-card">
            {/* Clinic Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-border bg-canvas/60 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-sage-wash border border-sage-soft flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5 text-sage" strokeWidth={1.7} />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-ink">{tokenData.data.clinicName}</h2>
                  {tokenData.data.clinicAddress && (
                    <p className="text-xs text-ink-muted flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span>{tokenData.data.clinicAddress}</span>
                    </p>
                  )}
                </div>
              </div>

              <StatusPill tone={tokenData.data.status === 'CALLED' ? 'sage' : 'clinical'}>
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    tokenData.data.status === 'CALLED' ? 'bg-sage' : 'bg-clinical'
                  }`}
                />
                {tokenData.data.status === 'CALLED'
                  ? 'Your turn — proceed to counter'
                  : 'Waiting in queue'}
              </StatusPill>
            </div>

            {/* Token Numbers */}
            <div className="p-5 sm:p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl bg-sage-wash/55 border border-sage-soft p-6 text-center">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-sage mb-2">
                    Your token
                  </p>
                  <p className="text-5xl font-semibold text-ink tabular-nums tracking-[-0.03em] leading-none">
                    #{tokenData.data.tokenNumber}
                  </p>
                </div>

                <div className="rounded-xl bg-canvas border border-border p-6 text-center">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted mb-2">
                    Currently serving
                  </p>
                  <p className="text-5xl font-semibold text-ink tabular-nums tracking-[-0.03em] leading-none">
                    #{tokenData.data.currentToken || '—'}
                  </p>
                </div>
              </div>

              {/* Queue Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-border p-4 flex items-center gap-3.5 bg-surface">
                  <span className="w-10 h-10 rounded-lg bg-blue-wash text-clinical flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" strokeWidth={1.7} />
                  </span>
                  <div>
                    <p className="text-xs text-ink-muted">Patients ahead</p>
                    <p className="text-lg font-semibold text-ink tabular-nums">
                      {tokenData.data.tokensAhead}
                    </p>
                  </div>
                </div>
                <div className="rounded-xl border border-border p-4 flex items-center gap-3.5 bg-surface">
                  <span className="w-10 h-10 rounded-lg bg-sage-wash text-sage flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" strokeWidth={1.7} />
                  </span>
                  <div>
                    <p className="text-xs text-ink-muted">Estimated wait</p>
                    <p className="text-lg font-semibold text-ink tabular-nums">
                      {tokenData.data.estimatedWait}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-blue-wash border border-clinical-soft flex items-start gap-3 text-sm text-ink-secondary">
            <Info className="w-4 h-4 text-clinical shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Please plan to arrive shortly before your number is called. The waiting-room TV
              display mirrors the same queue status shown here.
            </p>
          </div>
        </>
      ) : (
        <EmptyState
          icon={Ticket}
          title="No active token right now"
          description="You are not currently in any walk-in token queue. Browse token-based clinics to join a queue for today."
          action={
            <button
              type="button"
              onClick={() => navigate('/patient/clinics')}
              className="px-5 py-2.5 rounded-lg bg-clinical text-white text-sm font-medium hover:bg-clinical-hover transition-colors"
            >
              Browse clinics
            </button>
          }
        />
      )}
    </div>
  );
}

export default MyToken;
