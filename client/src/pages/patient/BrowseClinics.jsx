import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  MapPin,
  Search,
  Users,
  Clock,
  RefreshCw,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { getApprovedClinics } from '../../api/clinic.api';
import { EmptyState, PageHeader, StatusPill } from '../../components/patient/PatientUI';

function BrowseClinics() {
  const [clinics, setClinics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const navigate = useNavigate();

  const fetchClinics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getApprovedClinics();
      setClinics(response.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch clinics');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClinics();
  }, [fetchClinics]);

  const filteredClinics = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return clinics.filter((clinic) => {
      const matchesSearch =
        !query ||
        (clinic.name || '').toLowerCase().includes(query) ||
        (clinic.address || '').toLowerCase().includes(query);
      const matchesType = typeFilter === 'ALL' || clinic.clinicType === typeFilter;
      return matchesSearch && matchesType;
    });
  }, [clinics, searchQuery, typeFilter]);

  const getTypeInfo = (clinicType) => {
    if (clinicType === 'APPOINTMENT') {
      return {
        label: 'Scheduled appointments',
        hint: 'Book a specific doctor & time slot',
        tone: 'clinical',
      };
    }
    if (clinicType === 'TOKEN') {
      return {
        label: 'Live token queue',
        hint: 'Walk-in clinic with remote token tracking',
        tone: 'sage',
      };
    }
    return {
      label: clinicType || 'Outpatient clinic',
      hint: 'View available physicians',
      tone: 'neutral',
    };
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Directory"
        title="Browse Clinics"
        description="Choose an approved clinic to schedule an appointment or join a live token queue."
      />

      {/* Search & Filter Toolbar */}
      <div className="bg-surface border border-border rounded-xl p-4">
        <div className="flex flex-col md:flex-row gap-3 md:items-center">
          <div className="flex-1 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted" />
            <input
              type="text"
              aria-label="Search clinics by name or address"
              placeholder="Search clinics by name or address..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-border-strong bg-canvas/50 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-clinical-soft focus:border-clinical focus:bg-surface transition-colors"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {[
              { value: 'ALL', label: 'All clinics' },
              { value: 'APPOINTMENT', label: 'Appointments' },
              { value: 'TOKEN', label: 'Token queue' },
            ].map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => setTypeFilter(filter.value)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  typeFilter === filter.value
                    ? 'bg-ink text-white border-ink'
                    : 'bg-surface text-ink-secondary border-border hover:border-border-strong hover:text-ink'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Clinics Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="bg-surface border border-border rounded-xl p-5 animate-pulse space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-mist rounded-lg" />
                <div className="h-5 bg-mist rounded w-2/3" />
              </div>
              <div className="h-4 bg-mist rounded w-full" />
              <div className="h-6 bg-mist rounded-full w-1/2" />
              <div className="h-10 bg-mist rounded-lg w-full" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="bg-surface border border-[#ecc9c6] rounded-xl p-8 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#fdf1f0] flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-6 h-6 text-[#9b2c2c]" />
          </div>
          <h2 className="text-base font-semibold text-ink">Unable to load clinics</h2>
          <p className="text-sm text-ink-muted mt-1">{error}</p>
          <button
            type="button"
            onClick={fetchClinics}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-clinical text-white text-sm font-medium hover:bg-clinical-hover transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      ) : filteredClinics.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No clinics match your search"
          description={
            searchQuery || typeFilter !== 'ALL'
              ? 'Try clearing your search term or switching the clinic filter.'
              : 'Approved clinics will appear here once they join the platform.'
          }
          action={
            (searchQuery || typeFilter !== 'ALL') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setTypeFilter('ALL');
                }}
                className="px-4 py-2 rounded-lg border border-border-strong bg-surface text-sm font-medium text-ink hover:bg-mist transition-colors"
              >
                Clear filters
              </button>
            )
          }
        />
      ) : (
        <>
          <p className="text-xs font-medium text-ink-muted">
            Showing {filteredClinics.length} clinic{filteredClinics.length === 1 ? '' : 's'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredClinics.map((clinic) => {
              const typeInfo = getTypeInfo(clinic.clinicType);
              return (
                <article
                  key={clinic._id}
                  className="bg-surface border border-border rounded-xl p-5 flex flex-col justify-between transition-all duration-200 hover:border-border-strong hover:shadow-card"
                >
                  <div>
                    <div className="flex items-start gap-3 mb-3">
                      <div
                        className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${
                          typeInfo.tone === 'sage'
                            ? 'bg-sage-wash border-sage-soft text-sage'
                            : 'bg-blue-wash border-clinical-soft text-clinical'
                        }`}
                      >
                        <Building2 className="w-5 h-5" strokeWidth={1.7} />
                      </div>
                      <div className="min-w-0">
                        <h2 className="font-semibold text-ink text-[0.975rem] leading-snug">
                          {clinic.name}
                        </h2>
                        <div className="mt-1.5">
                          <StatusPill tone={typeInfo.tone}>{typeInfo.label}</StatusPill>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 mt-4 mb-5">
                      <div className="flex items-start gap-2 text-sm text-ink-secondary">
                        <MapPin className="w-4 h-4 text-ink-muted shrink-0 mt-0.5" />
                        <span className="leading-snug">{clinic.address}</span>
                      </div>
                      {clinic.workingHours && (
                        <div className="flex items-start gap-2 text-xs text-ink-muted">
                          <Clock className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{clinic.workingHours}</span>
                        </div>
                      )}
                      <p className="text-xs text-ink-muted pt-1">{typeInfo.hint}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(`/patient/clinics/${clinic._id}`)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-clinical text-white text-sm font-medium hover:bg-clinical-hover transition-colors group"
                  >
                    <Users className="w-4 h-4" />
                    <span>View Doctors</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-auto opacity-80 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default BrowseClinics;
