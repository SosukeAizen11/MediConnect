import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import {
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'framer-motion';
import Navbar from '../components/landing/Navbar';
import Hero from '../components/landing/Hero';
import StandardsStrip from '../components/landing/StandardsStrip';
import Features from '../components/landing/Features';
import HowItWorks from '../components/landing/HowItWorks';
import ClinicsSection from '../components/landing/ClinicsSection';
import Testimonials from '../components/landing/Testimonials';
import Footer from '../components/landing/Footer';
import useSmoothScroll from '../hooks/useSmoothScroll';
import { REVEAL_VARIANTS, VIEWPORT_ONCE } from '../components/landing/motionConfig';

const ScrollProgressBar = () => {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 320,
    damping: 38,
    restDelta: 0.001,
  });

  if (shouldReduceMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[2px] z-[60] origin-left bg-clinical/80 pointer-events-none"
    />
  );
};

const LandingPage = () => {
  const lenisRef = useSmoothScroll({ anchorOffset: -76 });

  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [lenisRef]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-canvas text-ink font-sans selection:bg-blue-wash selection:text-ink overflow-x-clip">
        <ScrollProgressBar />
        <Navbar />

        <main>
          <Hero />
          <StandardsStrip />
          <Features />
          <HowItWorks />
          <ClinicsSection />
          <Testimonials />

          {/* Calm Final Invitation Band */}
          <section className="bg-surface pb-20 lg:pb-28 px-5 sm:px-8 lg:px-10">
            <motion.div
              variants={REVEAL_VARIANTS}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="max-w-5xl mx-auto bg-sage-wash border border-sage-soft rounded-2xl px-6 py-14 sm:px-12 lg:py-20 text-center"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.09em] text-sage mb-3">
                Get started
              </p>
              <h2 className="font-serif font-medium text-ink text-[2rem] sm:text-[2.5rem] lg:text-[2.85rem] leading-[1.12] tracking-[-0.02em] mb-4">
                A calmer way to coordinate care.
              </h2>
              <p className="text-[0.975rem] sm:text-base text-ink-secondary leading-[1.68] max-w-xl mx-auto mb-8">
                Create a patient account to browse approved clinics and track live tokens, or
                register a doctor account to submit your clinic for approval.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  to="/register"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-clinical text-white text-sm font-semibold hover:bg-clinical-hover transition-colors group focus:outline-none focus-visible:ring-2 focus-visible:ring-clinical/40"
                >
                  Create an account
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
                <Link
                  to="/login"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 rounded-lg bg-surface text-ink text-sm font-medium border border-border-strong hover:bg-canvas transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-clinical/40"
                >
                  Sign in
                </Link>
              </div>
            </motion.div>
          </section>
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
};

export default LandingPage;
