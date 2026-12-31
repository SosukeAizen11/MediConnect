import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import heroClinicCare from '../../assets/hero-clinic-care.jpg';
import { CALM_EASE } from './motionConfig';

const QUEUE_SAMPLES = [
  { current: 24, next: 25, nextWait: '~8 min', yourToken: 28, yourWait: '~12 min' },
  { current: 25, next: 26, nextWait: '~6 min', yourToken: 28, yourWait: '~8 min' },
  { current: 26, next: 27, nextWait: '~4 min', yourToken: 28, yourWait: '~4 min' },
];

const Hero = () => {
  const shouldReduceMotion = useReducedMotion();
  const visualRef = useRef(null);
  const [sampleIndex, setSampleIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const { scrollYProgress } = useScroll({
    target: visualRef,
    offset: ['start end', 'end start'],
  });
  const imageDriftY = useTransform(scrollYProgress, [0, 1], shouldReduceMotion ? [0, 0] : [14, -14]);

  useEffect(() => {
    if (shouldReduceMotion || isPaused) return undefined;

    const timer = setInterval(() => {
      if (document.hidden) return;
      setSampleIndex((prev) => (prev + 1) % QUEUE_SAMPLES.length);
    }, 4800);

    return () => clearInterval(timer);
  }, [shouldReduceMotion, isPaused]);

  const activeSample = QUEUE_SAMPLES[sampleIndex];

  return (
    <section className="relative bg-canvas pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24 overflow-x-clip">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left Column: Editorial Copy */}
          <div className="lg:col-span-6 text-center lg:text-left">
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: CALM_EASE }}
              className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-sage-wash border border-sage-soft text-sage text-xs font-medium tracking-[0.01em] mb-6"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-sage shrink-0" aria-hidden="true" />
              Clinic queues, appointments &amp; records in one place
            </motion.div>

            <motion.h1
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.68, delay: 0.06, ease: CALM_EASE }}
              className="font-serif font-medium text-ink text-[2.375rem] sm:text-[3rem] lg:text-[clamp(2.85rem,4.3vw,3.75rem)] leading-[1.08] tracking-[-0.025em] mb-6"
            >
              Know when it is your turn{' '}
              <span className="text-clinical italic font-normal">
                before you leave home.
              </span>
            </motion.h1>

            <motion.p
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.14, ease: CALM_EASE }}
              className="text-base sm:text-[1.0625rem] text-ink-secondary leading-[1.68] max-w-xl mx-auto lg:mx-0 mb-8"
            >
              Book appointments with verified clinics, follow your live token queue from your
              phone, and keep prescriptions and visit notes organized without crowded waiting rooms.
            </motion.p>

            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.22, ease: CALM_EASE }}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3"
            >
              <Link
                to="/register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-clinical text-white text-sm font-semibold hover:bg-clinical-hover transition-colors group focus:outline-none focus-visible:ring-2 focus-visible:ring-clinical/40"
              >
                Create a patient account
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 rounded-lg bg-surface text-ink text-sm font-medium border border-border-strong hover:bg-mist transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-clinical/40"
              >
                Sign in
              </Link>
            </motion.div>

            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.3, ease: CALM_EASE }}
              className="mt-8 pt-6 border-t border-border/80 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2.5 text-xs text-ink-muted font-medium"
            >
              {['Live queue updates', 'Waiting-room TV display', 'Role-based account access'].map(
                (item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-sage shrink-0" strokeWidth={2.2} />
                    {item}
                  </span>
                )
              )}
            </motion.div>
          </div>

          {/* Right Column: Editorial Consultation Photograph + Calm Live Queue Card */}
          <motion.div
            ref={visualRef}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.16, ease: CALM_EASE }}
            className="lg:col-span-6 relative mx-auto w-full max-w-xl lg:max-w-none"
          >
            <div className="relative lg:pl-6">
              <div className="relative rounded-2xl overflow-hidden border border-border bg-mist shadow-card aspect-[4/3] lg:aspect-[4/5] max-h-[580px] w-full">
                <motion.img
                  style={{ y: imageDriftY }}
                  src={heroClinicCare}
                  alt="Physician speaking calmly with a patient in a sunlit modern outpatient consultation room"
                  className="w-full h-[108%] -mt-[4%] object-cover object-[50%_20%] select-none"
                />
              </div>

              {/* Anchored Calm Queue Preview Card */}
              <div
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
                className="relative sm:absolute mt-4 sm:mt-0 sm:bottom-6 sm:left-0 z-10 w-full sm:w-[276px] bg-surface/96 backdrop-blur-md border border-border rounded-xl p-4 shadow-float"
                aria-label="Sample live clinic token queue preview"
              >
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-border/80">
                  <span className="text-xs font-medium text-ink-secondary truncate">
                    Harborview Family Clinic
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-sage-wash border border-sage-soft text-[11px] font-medium text-sage shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-sage" aria-hidden="true" />
                    Sample view
                  </span>
                </div>

                <div className="pt-3 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.07em] text-ink-muted mb-1">
                      Now serving
                    </p>
                    <div className="h-10 overflow-hidden flex items-center">
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={activeSample.current}
                          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                          transition={{ duration: 0.36, ease: CALM_EASE }}
                          className="text-[2rem] font-semibold text-ink tabular-nums tracking-[-0.03em] leading-none"
                        >
                          Token {activeSample.current}
                        </motion.span>
                      </AnimatePresence>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-[11px] text-ink-muted">Up next</p>
                    <p className="text-sm font-semibold text-ink tabular-nums">
                      #{activeSample.next}{' '}
                      <span className="text-xs font-normal text-ink-muted">
                        · {activeSample.nextWait}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-border/70 flex items-center justify-between text-xs text-ink-secondary">
                  <span>Est. wait for Token {activeSample.yourToken}</span>
                  <span className="font-semibold text-clinical tabular-nums">
                    {activeSample.yourWait}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
