import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  ShieldAlert,
  Loader2,
  Save,
  RotateCcw,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { getProfile, updateProfile } from '../../api/patient.api';
import { useAuthContext } from '../../context/AuthContext';
import { PageHeader, StatusPill, ToastBanner } from '../../components/patient/PatientUI';

const COMPLETION_FIELDS = [
  { key: 'fullName', label: 'Full name' },
  { key: 'phone', label: 'Phone number' },
  { key: 'gender', label: 'Gender' },
  { key: 'dateOfBirth', label: 'Date of birth' },
  { key: 'address', label: 'Home address' },
  { key: 'emergencyContact', label: 'Emergency contact' },
];

const emptyForm = {
  fullName: '',
  email: '',
  phone: '',
  gender: '',
  dateOfBirth: '',
  address: '',
  emergencyContact: '',
};

const calculateAge = (dob) => {
  if (!dob) return null;
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  return age >= 0 ? age : null;
};

function Profile() {
  const { user } = useAuthContext();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [initialData, setInitialData] = useState(emptyForm);
  const [formData, setFormData] = useState(emptyForm);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const response = await getProfile();
      const data = response.data || {};
      const normalized = {
        fullName: data.fullName || '',
        email: data.email || '',
        phone: data.phone || '',
        gender: data.gender || '',
        dateOfBirth: data.dateOfBirth
          ? new Date(data.dateOfBirth).toISOString().split('T')[0]
          : '',
        address: data.address || '',
        emergencyContact: data.emergencyContact || '',
      };
      setInitialData(normalized);
      setFormData(normalized);
    } catch (err) {
      setLoadError(err.response?.data?.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const isDirty = useMemo(
    () => JSON.stringify(formData) !== JSON.stringify(initialData),
    [formData, initialData]
  );

  const completedFields = useMemo(
    () => COMPLETION_FIELDS.filter((f) => String(formData[f.key] || '').trim().length > 0),
    [formData]
  );

  const missingFields = useMemo(
    () => COMPLETION_FIELDS.filter((f) => !String(formData[f.key] || '').trim()),
    [formData]
  );

  const completionPercent = Math.round(
    (completedFields.length / COMPLETION_FIELDS.length) * 100
  );

  const age = useMemo(() => calculateAge(formData.dateOfBirth), [formData.dateOfBirth]);
  const todayLocal = useMemo(() => {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offset).toISOString().split('T')[0];
  }, []);

  const initials = (formData.fullName || user?.name || 'P')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFormError('');
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const errors = {};
    if (!formData.fullName.trim()) {
      errors.fullName = 'Full name is required.';
    }
    if (formData.phone.trim() && !/^[+\d\s()-]{7,20}$/.test(formData.phone.trim())) {
      errors.phone = 'Enter a valid phone number (7–20 digits/characters).';
    }
    if (formData.dateOfBirth && formData.dateOfBirth > todayLocal) {
      errors.dateOfBirth = 'Date of birth cannot be in the future.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleReset = () => {
    setFormData(initialData);
    setFieldErrors({});
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    setFormError('');

    try {
      const payload = {
        fullName: formData.fullName.trim(),
        phone: formData.phone.trim(),
        gender: formData.gender,
        dateOfBirth: formData.dateOfBirth || null,
        address: formData.address.trim(),
        emergencyContact: formData.emergencyContact.trim(),
      };
      const res = await updateProfile(payload);
      const updated = res.data || payload;
      const normalized = {
        fullName: updated.fullName ?? payload.fullName,
        email: updated.email ?? formData.email,
        phone: updated.phone ?? payload.phone,
        gender: updated.gender ?? payload.gender,
        dateOfBirth: updated.dateOfBirth
          ? new Date(updated.dateOfBirth).toISOString().split('T')[0]
          : '',
        address: updated.address ?? payload.address,
        emergencyContact: updated.emergencyContact ?? payload.emergencyContact,
      };
      setInitialData(normalized);
      setFormData(normalized);
      setToast({ type: 'success', message: 'Profile changes saved.' });
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const inputClass = (hasError) =>
    `w-full px-3.5 py-2.5 rounded-lg border bg-surface text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 transition-colors ${
      hasError
        ? 'border-[#d67a75] focus:ring-[#ecc9c6] focus:border-[#9b2c2c]'
        : 'border-border-strong focus:ring-clinical-soft focus:border-clinical'
    }`;

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-24 bg-mist rounded-xl" />
        <div className="h-32 bg-mist rounded-2xl" />
        <div className="h-80 bg-mist rounded-2xl" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Account"
          title="My Profile"
          description="Manage your personal, contact, and emergency details."
        />
        <div className="bg-surface border border-[#ecc9c6] rounded-2xl p-8 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#fdf1f0] flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-6 h-6 text-[#9b2c2c]" />
          </div>
          <h2 className="text-base font-semibold text-ink">Unable to load your profile</h2>
          <p className="text-sm text-ink-muted mt-1">{loadError}</p>
          <button
            type="button"
            onClick={fetchProfile}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-clinical text-white text-sm font-medium hover:bg-clinical-hover transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

      <PageHeader
        eyebrow="Account"
        title="My Profile"
        description="Keep your personal, contact, and emergency details up to date for clinic visits."
        actions={
          isDirty && (
            <StatusPill tone="warn">Unsaved changes</StatusPill>
          )
        }
      />

      {/* Profile Summary & Completeness Card */}
      <section className="bg-surface border border-border rounded-2xl p-5 sm:p-6 shadow-card">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-16 h-16 rounded-2xl bg-blue-wash border border-clinical-soft text-clinical text-xl font-semibold flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-ink truncate">
                  {formData.fullName || 'Patient'}
                </h2>
                <StatusPill tone="sage">Patient account</StatusPill>
              </div>
              <p className="text-sm text-ink-muted truncate mt-0.5">{formData.email}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-secondary mt-2">
                {age !== null && <span>{age} years old</span>}
                {formData.gender && (
                  <span className="capitalize">{formData.gender.toLowerCase()}</span>
                )}
                {formData.phone && <span className="tabular-nums">{formData.phone}</span>}
              </div>
            </div>
          </div>

          <div className="w-full md:w-64 shrink-0">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-medium text-ink-secondary">Profile completeness</span>
              <span className="font-semibold text-ink tabular-nums">{completionPercent}%</span>
            </div>
            <div className="h-2 rounded-full bg-mist overflow-hidden border border-border/60">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  completionPercent === 100 ? 'bg-sage' : 'bg-clinical'
                }`}
                style={{ width: `${completionPercent}%` }}
              />
            </div>
            {missingFields.length > 0 ? (
              <p className="text-[11px] text-ink-muted mt-2 leading-relaxed">
                Missing: {missingFields.map((f) => f.label).join(', ')}
              </p>
            ) : (
              <p className="text-[11px] text-sage mt-2 inline-flex items-center gap-1 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                All patient details completed
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Profile Form */}
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {formError && (
          <div className="p-4 bg-[#fdf1f0] border border-[#ecc9c6] rounded-xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#9b2c2c] shrink-0 mt-0.5" />
            <p className="text-sm text-[#9b2c2c]">{formError}</p>
          </div>
        )}

        {/* Section 1: Personal Information */}
        <section className="bg-surface border border-border rounded-2xl p-5 sm:p-6">
          <div className="mb-5 pb-4 border-b border-border/80">
            <h3 className="text-base font-semibold text-ink">Personal Information</h3>
            <p className="text-xs text-ink-muted mt-0.5">
              Used to identify you on appointment schedules and digital prescriptions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="fullName"
                className="flex items-center gap-1.5 text-sm font-medium text-ink mb-2"
              >
                <User className="w-4 h-4 text-ink-muted" />
                Full Name <span className="text-[#9b2c2c]">*</span>
              </label>
              <input
                id="fullName"
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                className={inputClass(fieldErrors.fullName)}
                placeholder="Enter your full name"
                autoComplete="name"
              />
              {fieldErrors.fullName && (
                <p className="text-xs text-[#9b2c2c] mt-1.5">{fieldErrors.fullName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="gender"
                className="flex items-center gap-1.5 text-sm font-medium text-ink mb-2"
              >
                <User className="w-4 h-4 text-ink-muted" />
                Gender
              </label>
              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className={inputClass(false)}
              >
                <option value="">Prefer not to specify / Select</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="dateOfBirth"
                className="flex items-center gap-1.5 text-sm font-medium text-ink mb-2"
              >
                <Calendar className="w-4 h-4 text-ink-muted" />
                Date of Birth
              </label>
              <input
                id="dateOfBirth"
                type="date"
                name="dateOfBirth"
                max={todayLocal}
                value={formData.dateOfBirth}
                onChange={handleChange}
                className={inputClass(fieldErrors.dateOfBirth)}
              />
              {fieldErrors.dateOfBirth ? (
                <p className="text-xs text-[#9b2c2c] mt-1.5">{fieldErrors.dateOfBirth}</p>
              ) : age !== null ? (
                <p className="text-xs text-ink-muted mt-1.5">Calculated age: {age} years</p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="email"
                className="flex items-center gap-1.5 text-sm font-medium text-ink mb-2"
              >
                <Mail className="w-4 h-4 text-ink-muted" />
                Email Address
              </label>
              <div className="relative">
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  disabled
                  className="w-full px-3.5 py-2.5 pr-9 rounded-lg border border-border bg-canvas text-sm text-ink-muted cursor-not-allowed"
                />
                <Lock className="w-3.5 h-3.5 text-ink-muted absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
              <p className="text-xs text-ink-muted mt-1.5">
                Primary sign-in email cannot be edited here.
              </p>
            </div>
          </div>
        </section>

        {/* Section 2: Contact & Emergency Details */}
        <section className="bg-surface border border-border rounded-2xl p-5 sm:p-6">
          <div className="mb-5 pb-4 border-b border-border/80">
            <h3 className="text-base font-semibold text-ink">Contact &amp; Emergency Details</h3>
            <p className="text-xs text-ink-muted mt-0.5">
              Helps clinics reach you regarding appointments or urgent follow-ups.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="phone"
                className="flex items-center gap-1.5 text-sm font-medium text-ink mb-2"
              >
                <Phone className="w-4 h-4 text-ink-muted" />
                Phone Number
              </label>
              <input
                id="phone"
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className={inputClass(fieldErrors.phone)}
                placeholder="e.g., +91 98765 43210"
                autoComplete="tel"
              />
              {fieldErrors.phone && (
                <p className="text-xs text-[#9b2c2c] mt-1.5">{fieldErrors.phone}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="emergencyContact"
                className="flex items-center gap-1.5 text-sm font-medium text-ink mb-2"
              >
                <ShieldAlert className="w-4 h-4 text-ink-muted" />
                Emergency Contact
              </label>
              <input
                id="emergencyContact"
                type="text"
                name="emergencyContact"
                value={formData.emergencyContact}
                onChange={handleChange}
                className={inputClass(false)}
                placeholder="e.g., Priya Patel · +91 98765 00000"
              />
              <p className="text-xs text-ink-muted mt-1.5">
                Include the contact’s name, relationship, and phone number.
              </p>
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="address"
                className="flex items-center gap-1.5 text-sm font-medium text-ink mb-2"
              >
                <MapPin className="w-4 h-4 text-ink-muted" />
                Residential Address
              </label>
              <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                rows={3}
                className={`${inputClass(false)} resize-none`}
                placeholder="Street address, city, state, postal code"
                autoComplete="street-address"
              />
            </div>
          </div>
        </section>

        {/* Actions Bar */}
        <div className="bg-surface border border-border rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-ink-muted">
            {isDirty
              ? 'You have unsaved changes to your profile.'
              : 'All profile details are saved.'}
          </p>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleReset}
              disabled={!isDirty || saving}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-border-strong bg-surface text-sm font-medium text-ink-secondary hover:bg-mist hover:text-ink transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <button
              type="submit"
              disabled={saving || !isDirty}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-clinical text-white text-sm font-medium hover:bg-clinical-hover transition-colors disabled:bg-border-strong disabled:cursor-not-allowed"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default Profile;
