import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  FileLock2,
  HeartPulse,
  Monitor,
  Ticket,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { REVEAL_VARIANTS, STAGGER_CONTAINER, STAGGER_ITEM, VIEWPORT_ONCE } from './motionConfig';

const FEATURES = [
  {
    icon: Ticket,
    tone: 'clinical',
    title: 'Live Token Queue',
    description:
      'Join a clinic queue remotely and follow your token position in real time, so you can arrive closer to your consultation window.',
  },
  {
    icon: Monitor,
    tone: 'sage',
    title: 'Waiting-Room TV Display',
    description:
      'Open a dedicated public display screen for any clinic lobby so patients inside the waiting room can follow the current token clearly.',
  },
  {
    icon: CalendarClock,
    tone: 'clinical',
    title: 'Scheduled Appointments',
    description:
      'Browse approved clinics and doctors, view open availability windows, and book visits directly without repeated phone calls.',
  },
  {
    icon: HeartPulse,
    tone: 'sage',
    badge: 'Informational preview',
    title: 'AI Health Insights',
    description:
      'Review plain-language summaries generated to help you prepare questions for your visit. Assistive only and never a substitute for medical diagnosis.',
  },
  {
    icon: FileLock2,
    tone: 'clinical',
    title: 'Medical Records & Prescriptions',
    description:
      'Keep consultation notes, digital prescriptions, and uploaded reports organized inside role-based patient and doctor accounts.',
  },
  {
    icon: BookOpen,
    tone: 'sage',
    title: 'Doctor Health Feed',
    description:
      'Read preventive care articles and practical clinic updates published directly by approved physicians on the platform.',
  },
];

const Features = () => {
  return (
    <section id="features" className="py-20 lg:py-28 bg-canvas scroll-mt-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <motion.div
          variants={REVEAL_VARIANTS}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="max-w-2xl mb-14"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.09em] text-clinical mb-3">
            Core capabilities
          </p>
          <h2 className="font-serif font-medium text-ink text-[1.875rem] sm:text-[2.25rem] lg:text-[2.65rem] leading-[1.14] tracking-[-0.02em] mb-4">
            Practical tools for calmer clinic visits.
          </h2>
          <p className="text-[0.975rem] sm:text-base text-ink-secondary leading-[1.68]">
            Built around the workflows patients and clinic staff actually use: joining queues,
            managing daily schedules, and keeping visit records organized.
          </p>
        </motion.div>

        <motion.div
          variants={STAGGER_CONTAINER}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6"
        >
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            const isSage = feature.tone === 'sage';

            return (
              <motion.article
                key={feature.title}
                variants={STAGGER_ITEM}
                className="bg-surface border border-border rounded-xl p-7 transition-all duration-200 hover:border-border-strong hover:shadow-card hover:-translate-y-0.5 flex flex-col"
              >
                <div className="flex items-start justify-between gap-3 mb-5">
                  <div
                    className={`w-11 h-11 rounded-lg flex items-center justify-center shrink-0 ${
                      isSage ? 'bg-sage-wash text-sage' : 'bg-blue-wash text-clinical'
                    }`}
                  >
                    <Icon className="w-5 h-5" strokeWidth={1.65} />
                  </div>
                  {feature.badge && (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-sage-wash border border-sage-soft text-[11px] font-medium text-sage">
                      {feature.badge}
                    </span>
                  )}
                </div>

                <h3 className="text-[1.0625rem] font-semibold text-ink tracking-[-0.01em] mb-2.5">
                  {feature.title}
                </h3>
                <p className="text-[0.9375rem] text-ink-secondary leading-[1.65]">
                  {feature.description}
                </p>
              </motion.article>
            );
          })}
        </motion.div>

        <motion.div
          variants={REVEAL_VARIANTS}
          custom={0.1}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="mt-10 pt-8 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <p className="text-sm text-ink-secondary">
            Want to see how patients and clinics coordinate a visit from start to finish?
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href="#how-it-works"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink transition-colors"
            >
              See how it works
            </a>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-clinical hover:text-clinical-hover transition-colors group"
            >
              Create a free account
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Features;
