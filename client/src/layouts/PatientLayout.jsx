import { useEffect, useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation, Link } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  LayoutDashboard,
  Building2,
  CalendarCheck,
  FileText,
  Bell,
  Ticket,
  UserCircle,
  Newspaper,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuthContext } from '../context/AuthContext';
import useSmoothScroll from '../hooks/useSmoothScroll';
import BrandMark from '../components/landing/BrandMark';
import { CALM_EASE } from '../components/landing/motionConfig';

const NAV_ITEMS = [
  { path: '/patient/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/patient/clinics', label: 'Clinics', icon: Building2 },
  { path: '/patient/appointments', label: 'Appointments', icon: CalendarCheck },
  { path: '/patient/token', label: 'My Token', icon: Ticket },
  { path: '/patient/records', label: 'Medical Records', icon: FileText },
  { path: '/patient/feed', label: 'Doctor Feed', icon: Newspaper },
  { path: '/patient/notifications', label: 'Notifications', icon: Bell },
  { path: '/patient/profile', label: 'Profile', icon: UserCircle },
];

const getPageTitle = (pathname) => {
  if (pathname.startsWith('/patient/clinics/')) return 'Clinic Doctors';
  if (pathname.startsWith('/patient/book/')) return 'Book Appointment';
  if (pathname.startsWith('/patient/join-token/')) return 'Join Token Queue';
  if (pathname.startsWith('/patient/ai-insights')) return 'AI Health Insights';
  const match = NAV_ITEMS.find((item) => pathname.startsWith(item.path));
  return match ? match.label : 'Patient Portal';
};

function PatientLayout() {
  const { user, logout } = useAuthContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const lenisRef = useSmoothScroll({ anchorOffset: -76 });

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Reset scroll to top on every patient route transition
  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location.pathname, lenisRef]);

  const pageTitle = getPageTitle(location.pathname);
  const initials = (user?.name || 'P')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen bg-canvas text-ink font-sans">
        {/* Mobile Sidebar Backdrop */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-ink/30 backdrop-blur-[2px] z-40 md:hidden"
              onClick={() => setIsMobileMenuOpen(false)}
              aria-hidden="true"
            />
          )}
        </AnimatePresence>

        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 w-64 bg-surface border-r border-border flex flex-col transform transition-transform duration-300 ease-out md:sticky md:top-0 md:h-screen md:translate-x-0 shrink-0 ${
            isMobileMenuOpen ? 'translate-x-0 shadow-float' : '-translate-x-full'
          }`}
        >
          {/* Logo */}
          <div className="h-16 flex items-center justify-between px-5 border-b border-border shrink-0">
            <Link
              to="/"
              onClick={() => setIsMobileMenuOpen(false)}
              className="focus:outline-none focus-visible:ring-2 focus-visible:ring-clinical/40 rounded-lg"
              title="Back to home"
            >
              <BrandMark size="sm" />
            </Link>
            <button
              type="button"
              aria-label="Close navigation menu"
              className="md:hidden p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-mist transition-colors"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav
            aria-label="Patient portal"
            data-lenis-prevent
            className="flex-1 px-3 py-4 space-y-1 overflow-y-auto"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `relative flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-wash text-clinical'
                        : 'text-ink-secondary hover:bg-mist/70 hover:text-ink'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-clinical"
                        />
                      )}
                      <Icon
                        className={`w-[18px] h-[18px] shrink-0 ${
                          isActive ? 'text-clinical' : 'text-ink-muted'
                        }`}
                        strokeWidth={isActive ? 2 : 1.7}
                      />
                      <span>{item.label}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Account Footer */}
          <div className="p-3 border-t border-border shrink-0 space-y-2">
            <Link
              to="/patient/profile"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-mist/70 transition-colors"
            >
              <span className="w-8 h-8 rounded-full bg-sage-wash border border-sage-soft text-sage text-xs font-semibold flex items-center justify-center shrink-0">
                {initials}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink truncate leading-tight">
                  {user?.name || 'Patient Account'}
                </p>
                <p className="text-[11px] text-ink-muted leading-tight mt-0.5">Patient portal</p>
              </div>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-3.5 py-2 rounded-lg text-sm font-medium text-ink-secondary hover:bg-[#fdf1f0] hover:text-[#9b2c2c] transition-colors"
            >
              <LogOut className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span>Sign out</span>
            </button>
          </div>
        </aside>

        {/* Main Column */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Header */}
          <header className="sticky top-0 h-16 bg-surface/92 backdrop-blur-md border-b border-border flex items-center justify-between px-4 sm:px-6 lg:px-8 shrink-0 z-20">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                aria-label="Open navigation menu"
                aria-expanded={isMobileMenuOpen}
                className="md:hidden p-2 -ml-1 rounded-lg text-ink-secondary hover:text-ink hover:bg-mist transition-colors"
                onClick={() => setIsMobileMenuOpen(true)}
              >
                <Menu className="w-5 h-5" />
              </button>
              <span className="text-sm font-semibold text-ink truncate">{pageTitle}</span>
            </div>

            <div className="flex items-center gap-2">
              <Link
                to="/patient/notifications"
                aria-label="View notifications"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-ink-secondary hover:text-ink hover:bg-mist transition-colors"
              >
                <Bell className="w-[18px] h-[18px]" strokeWidth={1.75} />
              </Link>
              <Link
                to="/patient/profile"
                aria-label="Open profile"
                className="inline-flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full hover:bg-mist transition-colors"
              >
                <span className="w-7 h-7 rounded-full bg-blue-wash border border-clinical-soft text-clinical text-[11px] font-semibold flex items-center justify-center">
                  {initials}
                </span>
                <span className="hidden sm:inline text-sm font-medium text-ink-secondary max-w-[140px] truncate">
                  {user?.name?.split(' ')[0] || 'Profile'}
                </span>
              </Link>
            </div>
          </header>

          {/* Content Area */}
          <main className="flex-1 bg-canvas">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: CALM_EASE }}
              className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full pb-16"
            >
              <Outlet />
            </motion.div>
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}

export default PatientLayout;
