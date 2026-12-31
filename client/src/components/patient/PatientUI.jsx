import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { CALM_EASE } from '../landing/motionConfig';

export const PageHeader = ({ eyebrow, title, description, actions, leading }) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border">
    <div className="min-w-0">
      {leading && <div className="mb-3">{leading}</div>}
      {eyebrow && (
        <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-clinical mb-1.5">
          {eyebrow}
        </p>
      )}
      <h1 className="font-serif font-medium text-ink text-[1.75rem] sm:text-[2.125rem] leading-[1.15] tracking-[-0.02em]">
        {title}
      </h1>
      {description && (
        <p className="text-sm sm:text-[0.9375rem] text-ink-secondary mt-1.5 leading-relaxed max-w-2xl">
          {description}
        </p>
      )}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
  </div>
);

const TONE_MAP = {
  clinical: 'bg-blue-wash text-clinical border-clinical-soft',
  sage: 'bg-sage-wash text-sage border-sage-soft',
  neutral: 'bg-mist text-ink-secondary border-border',
  warn: 'bg-[#fdf6ea] text-[#8a5b12] border-[#ebd6ad]',
  danger: 'bg-[#fdf1f0] text-[#9b2c2c] border-[#ecc9c6]',
};

export const StatusPill = ({ tone = 'neutral', children, className = '' }) => (
  <span
    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium leading-none ${
      TONE_MAP[tone] || TONE_MAP.neutral
    } ${className}`}
  >
    {children}
  </span>
);

export const EmptyState = ({ icon: Icon, title, description, action, className = '' }) => (
  <div
    className={`bg-surface border border-border rounded-xl px-6 py-12 text-center flex flex-col items-center ${className}`}
  >
    {Icon && (
      <div className="w-12 h-12 rounded-xl bg-mist border border-border flex items-center justify-center mb-4">
        <Icon className="w-5 h-5 text-ink-muted" strokeWidth={1.65} />
      </div>
    )}
    <h3 className="text-base font-semibold text-ink">{title}</h3>
    {description && (
      <p className="text-sm text-ink-muted mt-1.5 max-w-sm leading-relaxed">{description}</p>
    )}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const ToastBanner = ({ toast, onDismiss }) => {
  useEffect(() => {
    if (!toast || !onDismiss) return undefined;
    const timer = setTimeout(onDismiss, 3600);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.24, ease: CALM_EASE }}
          className={`fixed top-5 right-5 z-[70] max-w-sm flex items-start gap-3 px-4 py-3 rounded-xl border shadow-float text-sm font-medium ${
            toast.type === 'success'
              ? 'bg-surface border-sage-soft text-ink'
              : 'bg-surface border-[#ecc9c6] text-ink'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-sage shrink-0 mt-0.5" strokeWidth={2} />
          ) : (
            <AlertCircle className="w-4 h-4 text-[#9b2c2c] shrink-0 mt-0.5" strokeWidth={2} />
          )}
          <span className="leading-snug flex-1">{toast.message}</span>
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss notification"
              className="text-ink-muted hover:text-ink transition-colors -mr-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
