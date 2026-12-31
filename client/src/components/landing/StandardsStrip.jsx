import { BadgeCheck, Radio, ShieldCheck, Tv } from 'lucide-react';
import { motion } from 'framer-motion';
import { STAGGER_CONTAINER, STAGGER_ITEM, VIEWPORT_ONCE } from './motionConfig';

const STANDARDS = [
  {
    icon: Radio,
    title: 'Real-time queue sync',
    description: 'Token status updates across phone and lobby displays',
  },
  {
    icon: ShieldCheck,
    title: 'Role-based access',
    description: 'Separate workspaces for patients, doctors, and admins',
  },
  {
    icon: BadgeCheck,
    title: 'Approved clinics',
    description: 'Clinic profiles reviewed before accepting bookings',
  },
  {
    icon: Tv,
    title: 'Lobby TV ready',
    description: 'Dedicated high-contrast display route for any clinic screen',
  },
];

const StandardsStrip = () => {
  return (
    <section
      aria-label="Platform standards"
      className="bg-surface border-y border-border py-8 lg:py-9"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <motion.div
          variants={STAGGER_CONTAINER}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-6 lg:gap-8"
        >
          {STANDARDS.map((item) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                variants={STAGGER_ITEM}
                className="flex items-start gap-3"
              >
                <Icon
                  className="w-[18px] h-[18px] text-clinical shrink-0 mt-0.5"
                  strokeWidth={1.65}
                />
                <div>
                  <h2 className="text-sm font-semibold text-ink leading-snug">
                    {item.title}
                  </h2>
                  <p className="text-xs text-ink-muted leading-relaxed mt-0.5">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};

export default StandardsStrip;
