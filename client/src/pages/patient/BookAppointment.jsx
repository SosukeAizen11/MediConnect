import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  ArrowLeft,
  User,
  Stethoscope,
  Building2,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  MapPin,
  Info,
} from 'lucide-react';
import { bookAppointment } from '../../api/appointment.api';
import { getSlots } from '../../api/slot.api';
import { getClinicById } from '../../api/clinic.api';
import { getDoctorsByClinic } from '../../api/doctor.api';
import { PageHeader, ToastBanner } from '../../components/patient/PatientUI';

function BookAppointment() {
  const { clinicId, doctorId } = useParams();
  const navigate = useNavigate();

  const [clinic, setClinic] = useState(null);
  const [doctor, setDoctor] = useState(null);
  const [metaLoading, setMetaLoading] = useState(true);

  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [error, setError] = useState('');

  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotsError, setSlotsError] = useState('');

  useEffect(() => {
    let active = true;
    const fetchContext = async () => {
      try {
        const [clinicRes, doctorsRes] = await Promise.all([
          getClinicById(clinicId),
          getDoctorsByClinic(clinicId),
        ]);
        if (!active) return;
        setClinic(clinicRes.data || null);
        const match = (doctorsRes.data || []).find((d) => d._id === doctorId) || null;
        setDoctor(match);
      } catch (err) {
        console.error('Failed to fetch clinic/doctor context:', err);
      } finally {
        if (active) setMetaLoading(false);
      }
    };
    fetchContext();
    return () => {
      active = false;
    };
  }, [clinicId, doctorId]);

  const fetchSlots = useCallback(async () => {
    if (!date) return;

    setLoadingSlots(true);
    setSlotsError('');
    setTime('');

    try {
      const response = await getSlots(doctorId, date);

      if (response.message === 'Doctor on leave') {
        setSlotsError('The doctor is on leave on this date. Please select another day.');
        setSlots([]);
        return;
      }

      if (response.slots) {
        setSlots(response.slots);
      } else if (response.data?.slots) {
        setSlots(response.data.slots);
      } else if (Array.isArray(response)) {
        setSlots(response);
      } else {
        setSlots([]);
      }
    } catch (err) {
      setSlotsError(err.response?.data?.message || 'Failed to fetch available slots');
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  }, [doctorId, date]);

  useEffect(() => {
    fetchSlots();
  }, [fetchSlots]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!date || !time) return;

    setError('');
    setLoading(true);

    try {
      await bookAppointment({ doctorId, date, time });
      setToast({ type: 'success', message: 'Appointment booked successfully.' });
      await fetchSlots();
      setTimeout(() => {
        navigate('/patient/appointments');
      }, 950);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to book appointment');
    } finally {
      setLoading(false);
    }
  };

  // Use local calendar date (never UTC offset)
  const today = dayjs().format('YYYY-MM-DD');

  return (
    <div className="space-y-6">
      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

      <PageHeader
        leading={
          <button
            type="button"
            onClick={() => navigate(`/patient/clinics/${clinicId}`)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary hover:text-ink transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to doctors
          </button>
        }
        eyebrow="Scheduling"
        title="Book Appointment"
        description="Choose a date and open consultation slot."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Appointment Summary */}
        <aside className="lg:col-span-4 bg-surface border border-border rounded-2xl p-5 sm:p-6 lg:sticky lg:top-24">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted mb-4">
            Appointment Summary
          </p>

          {metaLoading ? (
            <div className="space-y-3 animate-pulse">
              <div className="h-12 bg-mist rounded-xl" />
              <div className="h-4 bg-mist rounded w-2/3" />
              <div className="h-4 bg-mist rounded w-3/4" />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-blue-wash border border-clinical-soft flex items-center justify-center shrink-0">
                  <User className="w-5 h-5 text-clinical" strokeWidth={1.7} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">
                    {doctor?.user?.name ? `Dr. ${doctor.user.name}` : 'Selected Doctor'}
                  </p>
                  <p className="text-xs text-ink-muted truncate">
                    {doctor?.specialization || 'General Consultation'}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-border/80 space-y-3 text-sm text-ink-secondary">
                <div className="flex items-start gap-2.5">
                  <Stethoscope className="w-4 h-4 text-ink-muted shrink-0 mt-0.5" />
                  <span>{doctor?.specialization || 'General Consultation'}</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Building2 className="w-4 h-4 text-ink-muted shrink-0 mt-0.5" />
                  <span>{clinic?.name || 'Selected Clinic'}</span>
                </div>
                {clinic?.address && (
                  <div className="flex items-start gap-2.5 text-xs text-ink-muted">
                    <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{clinic.address}</span>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-border/80 space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-ink-muted">
                    <Calendar className="w-4 h-4" />
                    Date
                  </span>
                  <span className="font-medium text-ink tabular-nums">
                    {date ? dayjs(date).format('ddd, MMM D, YYYY') : 'Not selected'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-ink-muted">
                    <Clock className="w-4 h-4" />
                    Time
                  </span>
                  <span className="font-medium text-ink tabular-nums">
                    {time || 'Not selected'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </aside>

        {/* Date & Slot Picker Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 bg-surface border border-border rounded-2xl p-5 sm:p-6 space-y-6"
        >
          <div>
            <h2 className="text-base font-semibold text-ink">Select Date &amp; Time</h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Open time slots refresh based on the doctor’s schedule and leave calendar.
            </p>
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-[#fdf1f0] border border-[#ecc9c6] flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#9b2c2c] shrink-0 mt-0.5" />
              <p className="text-sm text-[#9b2c2c]">{error}</p>
            </div>
          )}

          {/* Date Field */}
          <div>
            <label htmlFor="date" className="block text-sm font-medium text-ink mb-2">
              Appointment Date <span className="text-[#9b2c2c]">*</span>
            </label>
            <div className="relative max-w-xs">
              <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted pointer-events-none" />
              <input
                type="date"
                id="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                min={today}
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-border-strong bg-surface text-sm text-ink focus:outline-none focus:ring-2 focus:ring-clinical-soft focus:border-clinical"
              />
            </div>
          </div>

          {/* Slots */}
          <div>
            <label className="block text-sm font-medium text-ink mb-2">
              Available Time Slots <span className="text-[#9b2c2c]">*</span>
            </label>

            {!date ? (
              <div className="p-6 rounded-xl bg-canvas border border-dashed border-border-strong text-center text-sm text-ink-muted">
                Choose a date above to view available appointment slots.
              </div>
            ) : loadingSlots ? (
              <div className="py-10 flex flex-col items-center justify-center text-ink-muted gap-2">
                <Loader2 className="w-6 h-6 animate-spin text-clinical" />
                <span className="text-sm">Checking availability...</span>
              </div>
            ) : slotsError ? (
              <div className="p-4 rounded-xl bg-[#fdf6ea] border border-[#ebd6ad] text-sm text-[#8a5b12] flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{slotsError}</span>
              </div>
            ) : slots.length === 0 ? (
              <div className="p-6 rounded-xl bg-canvas border border-border text-center">
                <Calendar className="w-7 h-7 text-ink-muted mx-auto mb-2" strokeWidth={1.6} />
                <p className="text-sm font-medium text-ink">No slots available for this date</p>
                <p className="text-xs text-ink-muted mt-1">Please choose another day.</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                {slots.map((slot) => {
                  const slotTime = typeof slot === 'object' ? slot.time : slot;
                  const isAvailable = typeof slot === 'object' ? slot.available !== false : true;
                  const isSelected = time === slotTime;

                  return (
                    <button
                      key={slotTime}
                      type="button"
                      disabled={!isAvailable}
                      onClick={() => setTime(slotTime)}
                      className={`py-2.5 px-3 rounded-lg border text-sm font-medium tabular-nums transition-colors ${
                        !isAvailable
                          ? 'bg-mist text-ink-muted/60 border-border cursor-not-allowed line-through'
                          : isSelected
                            ? 'bg-clinical text-white border-clinical'
                            : 'bg-surface text-ink border-border-strong hover:border-clinical hover:bg-blue-wash'
                      }`}
                    >
                      {slotTime}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Helpful note replacing discarded notes textarea */}
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-canvas border border-border text-xs text-ink-secondary">
            <Info className="w-4 h-4 text-clinical shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Have lab reports or prescriptions to share before your visit? Upload them under{' '}
              <button
                type="button"
                onClick={() => navigate('/patient/records')}
                className="font-semibold text-clinical hover:underline"
              >
                Medical Records
              </button>
              .
            </p>
          </div>

          {/* Always-visible submit action */}
          <div className="pt-4 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-ink-muted">
              {date && time
                ? `Ready to book for ${dayjs(date).format('MMM D')} at ${time}`
                : 'Select a date and time slot to confirm.'}
            </p>
            <button
              type="submit"
              disabled={loading || !date || !time}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-clinical text-white text-sm font-semibold hover:bg-clinical-hover transition-colors disabled:bg-border-strong disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Booking...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Confirm Appointment
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default BookAppointment;
