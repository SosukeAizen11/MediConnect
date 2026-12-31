import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  User,
  Building2,
  Clock,
  Calendar,
  AlertCircle,
  Download,
  FileText,
  RefreshCw,
  Loader2,
  CheckCircle2,
  CreditCard,
} from 'lucide-react';
import { getPatientAppointments } from '../../api/appointment.api';
import { getMyInvoices } from '../../api/invoice.api';
import { initiatePayment, verifyPayment } from '../../api/payment.api';
import {
  EmptyState,
  PageHeader,
  StatusPill,
  ToastBanner,
} from '../../components/patient/PatientUI';

const FILTER_TABS = [
  { id: 'ALL', label: 'All' },
  { id: 'UPCOMING', label: 'Upcoming' },
  { id: 'COMPLETED', label: 'Completed' },
  { id: 'CANCELLED', label: 'Cancelled' },
];

const getStatusTone = (status) => {
  switch (status) {
    case 'COMPLETED':
      return 'sage';
    case 'CANCELLED':
      return 'danger';
    case 'BOOKED':
    case 'CONFIRMED':
      return 'clinical';
    default:
      return 'neutral';
  }
};

function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [payingInvoiceId, setPayingInvoiceId] = useState(null);
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getPatientAppointments();
      setAppointments(response.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch appointments');
    } finally {
      setLoading(false);
    }

    try {
      const invRes = await getMyInvoices();
      setInvoices(invRes.invoices || []);
    } catch (err) {
      // Invoice failure should not block viewing appointments
      console.error('Failed to fetch invoices:', err);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const counts = useMemo(() => {
    const upcoming = appointments.filter(
      (a) => a.status === 'BOOKED' || a.status === 'CONFIRMED'
    ).length;
    const completed = appointments.filter((a) => a.status === 'COMPLETED').length;
    const cancelled = appointments.filter((a) => a.status === 'CANCELLED').length;
    return {
      ALL: appointments.length,
      UPCOMING: upcoming,
      COMPLETED: completed,
      CANCELLED: cancelled,
    };
  }, [appointments]);

  const visibleAppointments = useMemo(() => {
    const filtered = appointments.filter((apt) => {
      if (activeFilter === 'UPCOMING') {
        return apt.status === 'BOOKED' || apt.status === 'CONFIRMED';
      }
      if (activeFilter === 'COMPLETED') return apt.status === 'COMPLETED';
      if (activeFilter === 'CANCELLED') return apt.status === 'CANCELLED';
      return true;
    });

    return [...filtered].sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      if (activeFilter === 'UPCOMING') return dateA - dateB;
      return dateB - dateA;
    });
  }, [appointments, activeFilter]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const handlePayment = async (invoice) => {
    if (!invoice?._id || payingInvoiceId) return;

    setPayingInvoiceId(invoice._id);
    try {
      const idempotencyKey = crypto.randomUUID();
      const response = await initiatePayment(invoice._id, idempotencyKey);
      const payment = response.payment;

      if (!payment?.providerOrderId) {
        throw new Error('Payment order could not be created.');
      }

      if (!window.Razorpay) {
        throw new Error('Payment checkout failed to load. Please refresh and try again.');
      }

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: payment.amount,
        currency: payment.currency,
        name: 'MediConnect',
        description: 'Medical Consultation Payment',
        order_id: payment.providerOrderId,
        handler: async (razorpayResponse) => {
          try {
            await verifyPayment({
              paymentId: payment._id,
              razorpayOrderId: razorpayResponse.razorpay_order_id,
              razorpayPaymentId: razorpayResponse.razorpay_payment_id,
              razorpaySignature: razorpayResponse.razorpay_signature,
            });
            setToast({ type: 'success', message: 'Payment verified successfully.' });
            await fetchAll();
          } catch (err) {
            setToast({
              type: 'error',
              message:
                err.response?.data?.message ||
                'Payment verification failed. Please contact support.',
            });
          } finally {
            setPayingInvoiceId(null);
          }
        },
        modal: {
          ondismiss: () => setPayingInvoiceId(null),
        },
        theme: {
          color: '#1d5ea8',
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on('payment.failed', (failure) => {
        setToast({
          type: 'error',
          message: failure?.error?.description || 'Payment failed. Please try again.',
        });
        setPayingInvoiceId(null);
      });
      razorpay.open();
    } catch (err) {
      setToast({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Unable to start payment.',
      });
      setPayingInvoiceId(null);
    }
  };

  return (
    <div className="space-y-6">
      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

      <PageHeader
        eyebrow="Schedule"
        title="My Appointments"
        description="Review upcoming visits, download prescriptions, and settle completed consultation bills."
        actions={
          <button
            type="button"
            onClick={() => navigate('/patient/clinics')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-clinical text-white text-sm font-medium hover:bg-clinical-hover transition-colors"
          >
            <CalendarCheck className="w-4 h-4" />
            Book appointment
          </button>
        }
      />

      {/* Filter Tabs */}
      {!loading && !error && appointments.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  isActive
                    ? 'bg-ink text-white border-ink'
                    : 'bg-surface text-ink-secondary border-border hover:border-border-strong hover:text-ink'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`tabular-nums ${isActive ? 'text-white/75' : 'text-ink-muted'}`}
                >
                  {counts[tab.id]}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-surface border border-border rounded-xl p-5 animate-pulse space-y-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 bg-mist rounded-full" />
                  <div className="space-y-2">
                    <div className="h-4 bg-mist rounded w-40" />
                    <div className="h-3 bg-mist rounded w-28" />
                  </div>
                </div>
                <div className="h-6 bg-mist rounded-full w-20" />
              </div>
              <div className="h-4 bg-mist rounded w-48" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="bg-surface border border-[#ecc9c6] rounded-xl p-8 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#fdf1f0] flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-6 h-6 text-[#9b2c2c]" />
          </div>
          <h2 className="text-base font-semibold text-ink">Unable to load appointments</h2>
          <p className="text-sm text-ink-muted mt-1">{error}</p>
          <button
            type="button"
            onClick={fetchAll}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-clinical text-white text-sm font-medium hover:bg-clinical-hover transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      ) : appointments.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No appointments yet"
          description="Browse approved clinics to book your first consultation slot."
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
      ) : visibleAppointments.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title={`No ${activeFilter.toLowerCase()} appointments`}
          description="Try switching the filter above to see your other visits."
        />
      ) : (
        <div className="space-y-4">
          {visibleAppointments.map((appointment) => {
            const invoice = invoices.find(
              (item) =>
                item.appointment === appointment._id ||
                item.appointment?._id === appointment._id
            );
            const isPaying = payingInvoiceId === invoice?._id;
            const isPaid = invoice && (invoice.status === 'PAID' || invoice.amountDue <= 0);

            return (
              <article
                key={appointment._id}
                className="bg-surface border border-border rounded-xl p-5 transition-all duration-200 hover:border-border-strong hover:shadow-card"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-full bg-blue-wash border border-clinical-soft flex items-center justify-center shrink-0">
                      <User className="w-5 h-5 text-clinical" strokeWidth={1.7} />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-[0.975rem] font-semibold text-ink truncate">
                        Dr. {appointment.doctor?.user?.name || 'Unknown Doctor'}
                      </h2>
                      <p className="text-sm text-ink-secondary flex items-center gap-1.5 mt-0.5 truncate">
                        <Building2 className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                        <span className="truncate">
                          {appointment.clinic?.name || 'Unknown Clinic'}
                        </span>
                      </p>
                    </div>
                  </div>

                  <StatusPill tone={getStatusTone(appointment.status)} className="self-start">
                    {appointment.status.charAt(0) + appointment.status.slice(1).toLowerCase()}
                  </StatusPill>
                </div>

                {/* Date & Time */}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-4 pt-4 border-t border-border/80 text-sm text-ink-secondary tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-ink-muted" />
                    {formatDate(appointment.date)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-ink-muted" />
                    {appointment.time}
                  </span>
                </div>

                {/* Completed Appointment Actions */}
                {appointment.status === 'COMPLETED' && (
                  <div className="mt-4 pt-4 border-t border-border/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      {appointment.prescriptionUrl ? (
                        <button
                          type="button"
                          onClick={() => window.open(appointment.prescriptionUrl, '_blank')}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-sage-wash border border-sage-soft text-sage text-sm font-medium hover:bg-[#e1eeea] transition-colors"
                        >
                          <Download className="w-4 h-4" />
                          Download Prescription
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-canvas border border-border text-ink-muted text-xs font-medium">
                          <FileText className="w-3.5 h-3.5" />
                          Prescription not available yet
                        </span>
                      )}
                    </div>

                    {invoice && (
                      <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                        <div className="text-sm text-ink-secondary">
                          <span className="text-ink-muted">Consultation bill:</span>{' '}
                          <span className="font-semibold text-ink tabular-nums">
                            ₹{(invoice.totalAmount / 100).toFixed(2)}
                          </span>
                        </div>

                        {isPaid ? (
                          <StatusPill tone="sage">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Paid
                          </StatusPill>
                        ) : (
                          <button
                            type="button"
                            disabled={isPaying}
                            onClick={() => handlePayment(invoice)}
                            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-clinical text-white text-sm font-medium hover:bg-clinical-hover transition-colors disabled:opacity-55 disabled:cursor-not-allowed"
                          >
                            {isPaying ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Opening checkout...
                              </>
                            ) : (
                              <>
                                <CreditCard className="w-4 h-4" />
                                Pay Now
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MyAppointments;
