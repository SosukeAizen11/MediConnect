import { motion } from 'framer-motion';
import { REVEAL_VARIANTS, STAGGER_CONTAINER, STAGGER_ITEM, VIEWPORT_ONCE } from './motionConfig';

const PERSPECTIVES = [
  {
    quote:
      'Checking my token from home made a difficult morning easier. I only left once the queue moved close to my number.',
    label: 'Sample Patient View',
    context: 'Outpatient visit',
    initials: 'SP',
    tone: 'clinical',
  },
  {
    quote:
      'Having the lobby TV screen match the doctor’s queue cuts down on constant wait-time check-ins at the front desk.',
    label: 'Sample Clinic Coordinator',
    context: 'Front desk workflow',
    initials: 'CC',
    tone: 'sage',
  },
  {
    quote:
      'Keeping my children’s scheduled appointments and past prescriptions under one account saves time before every follow-up.',
    label: 'Sample Parent View',
    context: 'Family scheduling',
    initials: 'PV',
    tone: 'clinical',
  },
];

const Testimonials = () => {
  return (
    <section id="testimonials" className="py-20 lg:py-28 bg-surface scroll-mt-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <motion.div
          variants={REVEAL_VARIANTS}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.09em] text-clinical mb-3">
              Sample perspectives
            </p>
            <h2 className="font-serif font-medium text-ink text-[1.875rem] sm:text-[2.25rem] lg:text-[2.5rem] leading-[1.14] tracking-[-0.02em]">
              Designed around everyday clinic moments.
            </h2>
          </div>
          <p className="text-xs text-ink-muted max-w-xs leading-relaxed">
            Representative preview quotes illustrating intended patient and clinic workflows.
          </p>
        </motion.div>

        <motion.div
          variants={STAGGER_CONTAINER}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="flex md:grid md:grid-cols-3 gap-5 lg:gap-6 overflow-x-auto snap-x snap-mandatory pb-4 md:pb-0 hide-scrollbar -mx-5 px-5 md:mx-0 md:px-0"
        >
          {PERSPECTIVES.map((item) => {
            const isSage = item.tone === 'sage';
            return (
              <motion.blockquote
                key={item.label}
                variants={STAGGER_ITEM}
                className="w-[84vw] sm:w-[68vw] md:w-auto shrink-0 snap-center bg-canvas border border-border rounded-xl p-7 flex flex-col justify-between transition-colors duration-200 hover:border-border-strong"
              >
                <div>
                  <span
                    className="block font-serif text-4xl leading-none text-clinical/35 mb-2 select-none"
                    aria-hidden="true"
                  >
                    “
                  </span>
                  <p className="font-serif text-[1.0625rem] text-ink leading-[1.64] mb-8">
                    {item.quote}
                  </p>
                </div>

                <footer className="flex items-center gap-3.5 pt-4 border-t border-border/80">
                  <span
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 border ${
                      isSage
                        ? 'bg-sage-wash text-sage border-sage-soft'
                        : 'bg-blue-wash text-clinical border-clinical-soft'
                    }`}
                    aria-hidden="true"
                  >
                    {item.initials}
                  </span>
                  <div>
                    <cite className="not-italic block text-sm font-semibold text-ink leading-snug">
                      {item.label}
                    </cite>
                    <span className="text-xs text-ink-muted">{item.context}</span>
                  </div>
                </footer>
              </motion.blockquote>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};

export default Testimonials;
