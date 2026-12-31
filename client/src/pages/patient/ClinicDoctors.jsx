import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Stethoscope,
  Clock,
  Building2,
  CalendarPlus,
  Ticket,
  MapPin,
  Mic,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { getDoctorsByClinic } from '../../api/doctor.api';
import { getClinicById } from '../../api/clinic.api';
import AIReceptionistModal from '../../components/AIReceptionistModal';
import { EmptyState, PageHeader, StatusPill } from '../../components/patient/PatientUI';

function ClinicDoctors() {
  const { clinicId } = useParams();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [clinic, setClinic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [aiOpen, setAiOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [doctorsResponse, clinicResponse] = await Promise.all([
        getDoctorsByClinic(clinicId),
        getClinicById(clinicId),
      ]);
      setDoctors(doctorsResponse.data || []);
      setClinic(clinicResponse.data || null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load clinic details');
    } finally {
      setLoading(false);
    }
  }, [clinicId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const isTokenClinic = clinic?.clinicType === 'TOKEN';

  const openAIReceptionist = (doctor) => {
    setSelectedDoctor(doctor);
    setAiOpen(true);
  };

  const getInitials = (name) =>
    (name || 'D')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('');

  return (
    <>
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
          eyebrow={isTokenClinic ? 'Walk-in token clinic' : 'Appointment clinic'}
          title={clinic?.name || 'Available Doctors'}
          description={
            clinic
              ? [clinic.address, clinic.workingHours].filter(Boolean).join(' · ')
              : 'Select a physician to continue.'
          }
          actions={
            clinic && (
              <StatusPill tone={isTokenClinic ? 'sage' : 'clinical'}>
                {isTokenClinic ? 'Live token queue' : 'Scheduled slots'}
              </StatusPill>
            )
          }
        />

        {/* Token Clinic Primary Action Banner (single clear CTA instead of repeating per doctor) */}
        {!loading && !error && isTokenClinic && (
          <div className="bg-sage-wash border border-sage-soft rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-surface border border-sage-soft flex items-center justify-center shrink-0">
                <Ticket className="w-5 h-5 text-sage" strokeWidth={1.7} />
              </div>
              <div>
                <h2 className="text-base font-semibold text-ink">
                  This clinic uses a live walk-in token queue
                </h2>
                <p className="text-sm text-ink-secondary mt-0.5 leading-relaxed">
                  Join the clinic queue once to receive your token number and track progress from
                  your phone.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate(`/patient/join-token/${clinicId}`)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-sage text-white text-sm font-semibold hover:opacity-92 transition-opacity shrink-0"
            >
              <Ticket className="w-4 h-4" />
              Join Token Queue
            </button>
          </div>
        )}

        {/* Doctors Content */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-surface border border-border rounded-xl p-5 animate-pulse space-y-4"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 bg-mist rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-mist rounded w-3/4" />
                    <div className="h-3 bg-mist rounded w-1/2" />
                  </div>
                </div>
                <div className="h-4 bg-mist rounded w-full" />
                <div className="h-10 bg-mist rounded-lg w-full" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-surface border border-[#ecc9c6] rounded-xl p-8 text-center">
            <div className="w-12 h-12 rounded-xl bg-[#fdf1f0] flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-6 h-6 text-[#9b2c2c]" />
            </div>
            <h2 className="text-base font-semibold text-ink">Unable to load clinic details</h2>
            <p className="text-sm text-ink-muted mt-1">{error}</p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={fetchData}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-clinical text-white text-sm font-medium hover:bg-clinical-hover transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                Retry
              </button>
              <button
                type="button"
                onClick={() => navigate('/patient/clinics')}
                className="px-4 py-2 rounded-lg border border-border-strong bg-surface text-sm font-medium text-ink hover:bg-mist transition-colors"
              >
                Back to clinics
              </button>
            </div>
          </div>
        ) : doctors.length === 0 ? (
          <EmptyState
            icon={Stethoscope}
            title="No doctors listed yet"
            description="Check back later or browse other approved clinics."
            action={
              <button
                type="button"
                onClick={() => navigate('/patient/clinics')}
                className="px-4 py-2 rounded-lg bg-clinical text-white text-sm font-medium hover:bg-clinical-hover transition-colors"
              >
                Browse other clinics
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {doctors.map((doctor) => (
              <article
                key={doctor._id}
                className="bg-surface border border-border rounded-xl p-5 flex flex-col justify-between transition-all duration-200 hover:border-border-strong hover:shadow-card"
              >
                <div>
                  <div className="flex items-center gap-3.5 mb-4">
                    <div
                      className={`w-12 h-12 rounded-full border flex items-center justify-center text-sm font-semibold shrink-0 ${
                        isTokenClinic
                          ? 'bg-sage-wash border-sage-soft text-sage'
                          : 'bg-blue-wash border-clinical-soft text-clinical'
                      }`}
                    >
                      {getInitials(doctor.user?.name)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-ink truncate">
                        Dr. {doctor.user?.name || 'Unknown'}
                      </h3>
                      <p className="text-xs text-ink-muted truncate mt-0.5">
                        {doctor.specialization || 'General physician'}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 mb-5 text-sm text-ink-secondary">
                    <div className="flex items-center gap-2">
                      <Stethoscope className="w-4 h-4 text-ink-muted shrink-0" />
                      <span className="truncate">
                        {doctor.specialization || 'General consultation'}
                      </span>
                    </div>
                    {typeof doctor.experienceYears === 'number' && doctor.experienceYears > 0 && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-ink-muted shrink-0" />
                        <span>{doctor.experienceYears} years experience</span>
                      </div>
                    )}
                    {doctor.clinic?.name && (
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-ink-muted shrink-0" />
                        <span className="truncate">{doctor.clinic.name}</span>
                      </div>
                    )}
                    {doctor.clinic?.address && (
                      <div className="flex items-start gap-2 text-xs text-ink-muted">
                        <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span className="line-clamp-2">{doctor.clinic.address}</span>
                      </div>
                    )}
                  </div>
                </div>

                {!isTokenClinic && (
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/patient/book/${clinicId}/${doctor._id}`)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-clinical text-white text-sm font-medium hover:bg-clinical-hover transition-colors"
                    >
                      <CalendarPlus className="w-4 h-4" />
                      Book Appointment
                    </button>
                    <button
                      type="button"
                      onClick={() => openAIReceptionist(doctor)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-border-strong bg-surface text-ink-secondary text-sm font-medium hover:bg-mist hover:text-ink transition-colors"
                    >
                      <Mic className="w-4 h-4 text-sage" />
                      Voice Receptionist
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>

      <AIReceptionistModal
        isOpen={aiOpen}
        doctor={selectedDoctor}
        onClose={() => setAiOpen(false)}
      />
    </>
  );
}

export default ClinicDoctors;
