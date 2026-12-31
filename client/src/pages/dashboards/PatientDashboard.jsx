import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  Clock,
  FileText,
  Bell,
  Building2,
  Upload,
  Ticket,
  Users,
  ArrowRight,
  AlertCircle,
  RefreshCw,
  Newspaper,
} from 'lucide-react';
import { getMyToken } from '../../api/token.api';
import { getDashboardStats } from '../../api/patient.api';
import { useAuthContext } from '../../context/AuthContext';
import { EmptyState, PageHeader, StatusPill } from '../../components/patient/PatientUI';

function PatientDashboard() {
  const navigate = useNavigate();
  const { user } = useAuthContext();

  const [tokenData, setTokenData] = useState(null);
  const [tokenLoading, setTokenLoading] = useState(true);
  const [tokenError, setTokenError] = useState(false);

  const [kpiData, setKpiData] = useState({
    totalAppointments: 0,
    upcomingAppointments: 0,
    medicalRecords: 0,
    notifications: 0,
  });
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(false);

  const fetchTokenStatus = useCallback(async () => {
    setTokenLoading(true);
    setTokenError(false);
    try {
      const response = await getMyToken();
      setTokenData(response);
    } catch (err) {
      console.error('Failed to fetch token status:', err);
      setTokenError(true);
    } finally {
      setTokenLoading(false);
    }
  }, []);

  const fetchDashboardData = useCallback(async () => {
    setStatsLoading(true);
    setStatsError(false);
    try {
      const res = await getDashboardStats();
      if (res.success) {
        setKpiData(res.kpiData);
        setUpcomingAppointments(res.upcomingAppointments || []);
      }
    } catch (err) {
      console.error('Failed to fetch dashboard stats:', err);
      setStatsError(true);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTokenStatus();
    fetchDashboardData();
  }, [fetchTokenStatus, fetchDashboardData]);

  const firstName = user?.name?.split(' ')[0];

  const kpiCards = [
    {
      label: 'Total Appointments',
      value: kpiData.totalAppointments,
      icon: CalendarCheck,
      tone: 'clinical',
      path: '/patient/appointments',
    },
    {
      label: 'Upcoming Visits',
      value: kpiData.upcomingAppointments,
      icon: Clock,
      tone: 'sage',
      path: '/patient/appointments',
    },
    {
      label: 'Medical Records',
      value: kpiData.medicalRecords,
      icon: FileText,
      tone: 'clinical',
      path: '/patient/records',
    },
    {
      label: 'Notifications',
      value: kpiData.notifications,
      icon: Bell,
      tone: 'sage',
      path: '/patient/notifications',
    },
  ];

  const quickActions = [
    {
      label: 'Browse Clinics',
      description: 'Find approved clinics & doctors',
      icon: Building2,
      path: '/patient/clinics',
      tone: 'clinical',
    },
    {
      label: 'Upload Report',
      description: 'Store PDFs or run AI summaries',
      icon: Upload,
      path: '/patient/records',
      tone: 'sage',
    },
    {
      label: 'Doctor Feed',
      description: 'Read physician health articles',
      icon: Newspaper,
      path: '/patient/feed',
      tone: 'clinical',
    },
  ];

  const formatEstimatedWait = (value) => {
    if (!value) return 'Calculating';
    const str = String(value);
    return str.startsWith('~') ? str : `~${str}`;
  };

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Patient overview"
        title={firstName ? `Welcome back, ${firstName}.` : 'Welcome back.'}
        description="Track your live clinic queue, review upcoming visits, and keep your records in one place."
        actions={
          <button
            type="button"
            onClick={() => navigate('/patient/clinics')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-clinical text-white text-sm font-medium hover:bg-clinical-hover transition-colors"
          >
            <Building2 className="w-4 h-4" />
            Book or join queue
          </button>
        }
      />

      {/* Active Token Status Card */}
      <section
        aria-label="Live token status"
        className="bg-surface border border-border rounded-2xl overflow-hidden shadow-card"
      >
        <div className="px-5 sm:px-6 py-4 border-b border-border bg-sage-wash/40 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-sage-wash border border-sage-soft flex items-center justify-center">
              <Ticket className="w-4 h-4 text-sage" strokeWidth={1.8} />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-ink">My Token Status</h2>
              <p className="text-xs text-ink-muted">Live walk-in queue position</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/patient/token')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sage hover:text-ink px-3 py-1.5 rounded-lg bg-surface border border-sage-soft transition-colors"
          >
            Open queue view
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {tokenLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-pulse">
              <div className="h-24 bg-mist rounded-xl" />
              <div className="h-24 bg-mist rounded-xl" />
              <div className="h-24 bg-mist rounded-xl" />
            </div>
          ) : tokenError ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-[#fdf1f0] border border-[#ecc9c6]">
              <div className="flex items-center gap-2.5 text-sm text-[#9b2c2c]">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Could not load your current token status.</span>
              </div>
              <button
                type="button"
                onClick={fetchTokenStatus}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink px-3 py-1.5 rounded-lg bg-surface border border-border hover:bg-mist transition-colors self-start sm:self-auto"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry
              </button>
            </div>
          ) : tokenData?.hasActiveToken ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 text-sm text-ink-secondary">
                  <Building2 className="w-4 h-4 text-ink-muted" />
                  <span className="font-medium text-ink">{tokenData.data.clinicName}</span>
                </div>
                <StatusPill tone={tokenData.data.status === 'CALLED' ? 'sage' : 'clinical'}>
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      tokenData.data.status === 'CALLED' ? 'bg-sage' : 'bg-clinical'
                    }`}
                  />
                  {tokenData.data.status === 'CALLED' ? 'Your turn now' : 'Waiting in queue'}
                </StatusPill>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-xl bg-sage-wash/50 border border-sage-soft p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-sage mb-1">
                    Your token
                  </p>
                  <p className="text-3xl font-semibold text-ink tabular-nums tracking-[-0.03em]">
                    #{tokenData.data.tokenNumber}
                  </p>
                </div>

                <div className="rounded-xl bg-canvas border border-border p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-ink-muted mb-1">
                    Now serving
                  </p>
                  <p className="text-3xl font-semibold text-ink tabular-nums tracking-[-0.03em]">
                    #{tokenData.data.currentToken || '—'}
                  </p>
                </div>

                <div className="rounded-xl bg-canvas border border-border p-4 flex flex-col justify-between">
                  <div className="flex items-center gap-1.5 text-xs text-ink-muted">
                    <Users className="w-3.5 h-3.5" />
                    <span>Patients ahead</span>
                  </div>
                  <p className="text-2xl font-semibold text-ink tabular-nums mt-2">
                    {tokenData.data.tokensAhead}
                  </p>
                </div>

                <div className="rounded-xl bg-canvas border border-border p-4 flex flex-col justify-between">
                  <div className="flex items-center gap-1.5 text-xs text-ink-muted">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Estimated wait</span>
                  </div>
                  <p className="text-lg font-semibold text-ink tabular-nums mt-2">
                    {formatEstimatedWait(tokenData.data.estimatedWait)}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-mist border border-border flex items-center justify-center shrink-0">
                  <Ticket className="w-5 h-5 text-ink-muted" strokeWidth={1.65} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">No active token right now</p>
                  <p className="text-xs text-ink-muted mt-0.5 leading-relaxed">
                    Join a token-based clinic queue remotely to track your turn from here.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/patient/clinics')}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-border-strong bg-surface text-sm font-medium text-ink hover:bg-mist transition-colors shrink-0"
              >
                Browse clinics
              </button>
            </div>
          )}
        </div>
      </section>

      {/* KPI Strip */}
      <section aria-label="Account summary">
        {statsError && (
          <div className="mb-4 flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#fdf1f0] border border-[#ecc9c6] text-sm text-[#9b2c2c]">
            <span className="inline-flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              Unable to load dashboard summary.
            </span>
            <button
              type="button"
              onClick={fetchDashboardData}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink px-3 py-1.5 rounded-lg bg-surface border border-border hover:bg-mist"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            const isSage = card.tone === 'sage';
            return (
              <button
                key={card.label}
                type="button"
                onClick={() => navigate(card.path)}
                className="text-left bg-surface border border-border rounded-xl p-5 hover:border-border-strong hover:shadow-card transition-all group"
              >
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span
                    className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                      isSage ? 'bg-sage-wash text-sage' : 'bg-blue-wash text-clinical'
                    }`}
                  >
                    <Icon className="w-[18px] h-[18px]" strokeWidth={1.7} />
                  </span>
                  <ArrowRight className="w-4 h-4 text-ink-muted opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                </div>
                {statsLoading ? (
                  <div className="h-8 w-14 bg-mist rounded animate-pulse mb-1" />
                ) : (
                  <p className="text-3xl font-semibold text-ink tabular-nums tracking-[-0.02em] leading-none mb-1.5">
                    {card.value}
                  </p>
                )}
                <p className="text-xs font-medium text-ink-muted">{card.label}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Split: Upcoming Appointments + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upcoming Appointments */}
        <section className="lg:col-span-7 bg-surface border border-border rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-base font-semibold text-ink">Upcoming Appointments</h2>
              <p className="text-xs text-ink-muted mt-0.5">Your next scheduled clinic visits</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/patient/appointments')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-clinical hover:text-clinical-hover transition-colors"
            >
              View all
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {statsLoading ? (
            <div className="space-y-3 animate-pulse">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-mist rounded-xl" />
              ))}
            </div>
          ) : upcomingAppointments.length === 0 ? (
            <EmptyState
              icon={CalendarCheck}
              title="No upcoming appointments"
              description="Schedule a slot with an approved clinic when you are ready."
              className="border-dashed bg-canvas py-10"
              action={
                <button
                  type="button"
                  onClick={() => navigate('/patient/clinics')}
                  className="px-4 py-2 rounded-lg bg-clinical text-white text-sm font-medium hover:bg-clinical-hover transition-colors"
                >
                  Browse clinics
                </button>
              }
            />
          ) : (
            <div className="divide-y divide-border/80 border border-border rounded-xl overflow-hidden">
              {upcomingAppointments.map((apt) => (
                <div
                  key={`${apt.clinicName}-${apt.doctorName}-${apt.date}-${apt.time}`}
                  className="flex items-center justify-between gap-4 px-4 py-3.5 bg-surface hover:bg-canvas/70 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink truncate">
                      {apt.doctorName?.startsWith('Dr.')
                        ? apt.doctorName
                        : `Dr. ${apt.doctorName || 'Doctor'}`}
                    </p>
                    <p className="text-xs text-ink-muted truncate mt-0.5">{apt.clinicName}</p>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <p className="text-sm font-medium text-ink">{apt.date}</p>
                    <p className="text-xs text-ink-muted mt-0.5">{apt.time}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Quick Actions */}
        <section className="lg:col-span-5 bg-surface border border-border rounded-2xl p-5 sm:p-6">
          <h2 className="text-base font-semibold text-ink mb-1">Quick Actions</h2>
          <p className="text-xs text-ink-muted mb-5">Common tasks in one click</p>

          <div className="space-y-3">
            {quickActions.map((action) => {
              const Icon = action.icon;
              const isSage = action.tone === 'sage';
              return (
                <button
                  key={action.label}
                  type="button"
                  onClick={() => navigate(action.path)}
                  className="w-full flex items-center justify-between gap-3 p-3.5 rounded-xl border border-border bg-canvas/50 hover:bg-surface hover:border-border-strong hover:shadow-card transition-all text-left group"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                        isSage ? 'bg-sage-wash text-sage' : 'bg-blue-wash text-clinical'
                      }`}
                    >
                      <Icon className="w-[18px] h-[18px]" strokeWidth={1.7} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink">{action.label}</p>
                      <p className="text-xs text-ink-muted truncate">{action.description}</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-ink-muted shrink-0 group-hover:text-ink group-hover:translate-x-0.5 transition-all" />
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

export default PatientDashboard;
