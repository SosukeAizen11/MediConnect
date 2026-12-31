import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CALM_EASE, REVEAL_VARIANTS, VIEWPORT_ONCE } from './motionConfig';

const WORKFLOWS = {
  patients: [
    {
      number: '01',
      title: 'Choose a clinic and doctor',
      description:
        'Create an account, browse approved clinics, and view each doctor’s available appointment slots or live queue status.',
    },
    {
      number: '02',
      title: 'Book a slot or join the queue',
      description:
        'Schedule an appointment in advance or request a same-day queue token from home without calling the reception desk.',
    },
    {
      number: '03',
      title: 'Arrive near your turn',
      description:
        'Follow token movement from your phone, meet your physician on time, and review your prescription afterward.',
    },
  ],
  clinics: [
    {
      number: '01',
      title: 'Register your clinic',
      description:
        'Submit clinic details and physician profiles through the onboarding flow for platform review and approval.',
    },
    {
      number: '02',
      title: 'Configure schedules and TV display',
      description:
        'Set doctor availability windows, manage scheduled appointments, and open a live waiting-room display link.',
    },
    {
      number: '03',
      title: 'Consult and document visits',
      description:
        'Call the next patient in order, record structured consultation notes, and share digital prescriptions.',
    },
  ],
};

const TABS = [
  { id: 'patients', label: 'For Patients' },
  { id: 'clinics', label: 'For Clinics' },
];

const HowItWorks = () => {
  const [activeTab, setActiveTab] = useState('patients');
  const shouldReduceMotion = useReducedMotion();
  const steps = WORKFLOWS[activeTab];

  return (
    <section id="how-it-works" className="py-20 lg:py-28 bg-surface scroll-mt-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <motion.div
          variants={REVEAL_VARIANTS}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="text-center max-w-2xl mx-auto mb-10"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.09em] text-clinical mb-3">
            How it works
          </p>
          <h2 className="font-serif font-medium text-ink text-[1.875rem] sm:text-[2.25rem] lg:text-[2.65rem] leading-[1.14] tracking-[-0.02em] mb-4">
            Clear steps from booking to consultation.
          </h2>
          <p className="text-[0.975rem] sm:text-base text-ink-secondary leading-[1.68]">
            Whether you are visiting a doctor or coordinating a front desk, each step stays
            visible to everyone involved.
          </p>
        </motion.div>

        {/* Segmented Tab Switch */}
        <div className="flex justify-center mb-14">
          <div
            role="tablist"
            aria-label="Workflow perspective"
            className="inline-flex items-center p-1 rounded-full bg-canvas border border-border"
          >
            {TABS.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-5 py-2 rounded-full text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-clinical/40 ${
                    isSelected ? 'text-ink' : 'text-ink-muted hover:text-ink-secondary'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="workflow-tab-pill"
                      transition={{ duration: 0.28, ease: CALM_EASE }}
                      className="absolute inset-0 bg-surface border border-border rounded-full shadow-card"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Stepper Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            role="tabpanel"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: CALM_EASE }}
            className="grid md:grid-cols-3 gap-10 lg:gap-12"
          >
            {steps.map((step, index) => (
              <div key={step.number} className="relative pt-6">
                <motion.div
                  initial={shouldReduceMotion ? { scaleX: 1 } : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{
                    duration: 0.65,
                    delay: index * 0.08,
                    ease: CALM_EASE,
                  }}
                  className="absolute top-0 left-0 right-0 h-[1.5px] bg-border-strong origin-left"
                />
                <div className="flex items-center gap-3 mb-4">
                  <span
                    className={`text-sm font-semibold tabular-nums ${
                      activeTab === 'clinics' ? 'text-sage' : 'text-clinical'
                    }`}
                  >
                    {step.number}
                  </span>
                  <span className="h-px w-6 bg-border-strong" aria-hidden="true" />
                </div>
                <h3 className="text-[1.125rem] font-semibold text-ink tracking-[-0.01em] mb-2.5">
                  {step.title}
                </h3>
                <p className="text-[0.9375rem] text-ink-secondary leading-[1.68]">
                  {step.description}
                </p>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};

export default HowItWorks;
