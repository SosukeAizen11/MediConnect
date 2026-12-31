import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Clock, Monitor, Users } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { REVEAL_VARIANTS, VIEWPORT_ONCE } from './motionConfig';

const CLINIC_BENEFITS = [
  'Real-time token queue with a dedicated waiting-room TV display',
  'Doctor schedule, availability, and appointment slot management',
  'Structured consultation notes and printable digital prescriptions',
  'Clinic approval and role-separated access for patients, doctors, and admins',
];

const QUEUE_ROWS = [
  {
    token: '24',
    visitType: 'General consultation',
    time: 'Started 10:42',
    status: 'In consultation',
    tone: 'sage',
  },
  {
    token: '25',
    visitType: 'Follow-up visit',
    time: 'Est. ~8 min',
    status: 'Checked in',
    tone: 'clinical',
  },
  {
    token: '26',
    visitType: 'Walk-in token',
    time: 'Est. ~16 min',
    status: 'Upcoming',
    tone: 'neutral',
  },
  {
    token: '27',
    visitType: 'Scheduled slot',
    time: '11:30 AM',
    status: 'Confirmed',
    tone: 'neutral',
  },
];

const STATUS_STYLES = {
  sage: 'bg-sage-wash text-sage border-sage-soft',
  clinical: 'bg-blue-wash text-clinical border-clinical-soft',
  neutral: 'bg-canvas text-ink-secondary border-border',
};

const ClinicsSection = () => {
  const shouldReduceMotion = useReducedMotion();
  const previewRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: previewRef,
    offset: ['start end', 'end start'],
  });
  const cardDriftY = useTransform(scrollYProgress, [0, 1], shouldReduceMotion ? [0, 0] : [12, -12]);

  return (
    <section id="for-clinics" className="py-20 lg:py-28 bg-mist border-y border-border scroll-mt-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Copy */}
          <motion.div
            variants={REVEAL_VARIANTS}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="lg:col-span-5"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.09em] text-sage mb-3">
              For clinics &amp; doctors
            </p>
            <h2 className="font-serif font-medium text-ink text-[1.875rem] sm:text-[2.25rem] lg:text-[2.5rem] leading-[1.15] tracking-[-0.02em] mb-5">
              Steadier schedules.{' '}
              <span className="text-sage italic font-normal">Quieter waiting rooms.</span>
            </h2>
            <p className="text-[0.975rem] text-ink-secondary leading-[1.68] mb-8">
              Coordinate daily appointments, walk-in token queues, and patient records from a
              single workspace designed to reduce front-desk back-and-forth.
            </p>

            <ul className="space-y-3.5 mb-9">
              {CLINIC_BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-sage-wash border border-sage-soft flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3 text-sage" strokeWidth={2.4} />
                  </span>
                  <span className="text-[0.9375rem] text-ink leading-relaxed">{benefit}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-ink text-white text-sm font-semibold hover:bg-[#193344] transition-colors group focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
              >
                Register a clinic account
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center sm:justify-start gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink transition-colors"
              >
                Doctor sign in
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.div>

          {/* Right Column: Clean Clinic Queue Workspace Preview */}
          <motion.div
            ref={previewRef}
            variants={REVEAL_VARIANTS}
            custom={0.12}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="lg:col-span-7"
          >
            <motion.div
              style={{ y: cardDriftY }}
              className="bg-surface border border-border rounded-2xl shadow-card overflow-hidden"
            >
              {/* Workspace Header */}
              <div className="px-5 sm:px-6 py-4 border-b border-border flex flex-wrap items-center justify-between gap-3 bg-canvas/60">
                <div>
                  <h3 className="text-sm font-semibold text-ink">Today’s Queue</h3>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Outpatient workspace preview · Morning session
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sage-wash border border-sage-soft text-[11px] font-medium text-sage">
                  <Monitor className="w-3 h-3" strokeWidth={1.8} />
                  TV display synced
                </span>
              </div>

              {/* Compact Summary Strip */}
              <div className="grid grid-cols-3 divide-x divide-border border-b border-border bg-surface">
                <div className="px-4 sm:px-6 py-4">
                  <div className="flex items-center gap-1.5 text-xs text-ink-muted mb-1">
                    <Users className="w-3.5 h-3.5" strokeWidth={1.6} />
                    <span>Waiting</span>
                  </div>
                  <p className="text-2xl font-semibold text-ink tabular-nums leading-none">6</p>
                </div>
                <div className="px-4 sm:px-6 py-4">
                  <div className="flex items-center gap-1.5 text-xs text-ink-muted mb-1">
                    <Check className="w-3.5 h-3.5 text-sage" strokeWidth={2} />
                    <span>Completed</span>
                  </div>
                  <p className="text-2xl font-semibold text-ink tabular-nums leading-none">14</p>
                </div>
                <div className="px-4 sm:px-6 py-4">
                  <div className="flex items-center gap-1.5 text-xs text-ink-muted mb-1">
                    <Clock className="w-3.5 h-3.5" strokeWidth={1.6} />
                    <span>Avg. wait</span>
                  </div>
                  <p className="text-2xl font-semibold text-ink tabular-nums leading-none">
                    11<span className="text-sm font-medium text-ink-muted ml-0.5">m</span>
                  </p>
                </div>
              </div>

              {/* Privacy-First Queue Rows */}
              <div className="divide-y divide-border/80">
                {QUEUE_ROWS.map((row) => (
                  <div
                    key={row.token}
                    className={`px-5 sm:px-6 py-3.5 flex items-center justify-between gap-4 ${
                      row.tone === 'sage' ? 'bg-sage-wash/35' : 'bg-surface'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-10 h-10 rounded-lg border flex items-center justify-center text-sm font-semibold tabular-nums shrink-0 ${
                          row.tone === 'sage'
                            ? 'bg-sage-wash border-sage-soft text-sage'
                            : 'bg-canvas border-border text-ink'
                        }`}
                      >
                        #{row.token}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-ink truncate">{row.visitType}</p>
                        <p className="text-xs text-ink-muted tabular-nums">{row.time}</p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full border text-[11px] font-medium shrink-0 ${STATUS_STYLES[row.tone]}`}
                    >
                      {row.status}
                    </span>
                  </div>
                ))}
              </div>

              {/* Quiet Footer Note */}
              <div className="px-5 sm:px-6 py-3 bg-canvas border-t border-border flex items-center justify-between gap-2 text-xs text-ink-muted">
                <span>Public lobby TV route mirrors token updates automatically.</span>
                <span className="hidden sm:inline font-medium text-ink-secondary">
                  Sample data
                </span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ClinicsSection;
