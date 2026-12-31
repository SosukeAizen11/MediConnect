import { Link, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthContext } from '../../context/AuthContext';
import BrandMark from './BrandMark';
import { CALM_EASE } from './motionConfig';

const NAV_LINKS = [
  { label: 'Features', href: '#features', id: 'features' },
  { label: 'How It Works', href: '#how-it-works', id: 'how-it-works' },
  { label: 'For Clinics', href: '#for-clinics', id: 'for-clinics' },
  { label: 'Perspectives', href: '#testimonials', id: 'testimonials' },
];

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const { user, token, logout } = useAuthContext();
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 16);
    };
    handleScroll();

    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const sections = NAV_LINKS.map((link) => document.getElementById(link.id)).filter(Boolean);
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const getDashboardRoute = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'PATIENT':
        return '/patient/dashboard';
      case 'DOCTOR':
        return '/doctor/dashboard';
      case 'ADMIN':
        return '/admin/dashboard';
      default:
        return '/login';
    }
  };

  const getProfileRoute = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'PATIENT':
        return '/patient/profile';
      case 'DOCTOR':
        return '/doctor/profile';
      case 'ADMIN':
        return '/admin/dashboard';
      default:
        return '/login';
    }
  };

  const handleLogout = () => {
    logout();
    setProfileDropdownOpen(false);
    setMobileMenuOpen(false);
    navigate('/');
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/92 backdrop-blur-md border-b border-border shadow-[0_1px_2px_rgba(15,35,48,0.04)]'
          : 'bg-canvas/75 backdrop-blur-sm border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="flex items-center justify-between h-[72px]">
          <Link to="/" className="focus:outline-none focus-visible:ring-2 focus-visible:ring-clinical/40 rounded-lg">
            <BrandMark />
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-7 lg:gap-8">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  className={`relative py-2 text-sm font-medium transition-colors duration-200 ${
                    isActive ? 'text-ink' : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ duration: 0.28, ease: CALM_EASE }}
                      className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-clinical"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Desktop Auth Controls */}
          <div className="hidden md:flex items-center gap-3">
            {user && token ? (
              <>
                <Link
                  to={getDashboardRoute()}
                  className="text-sm font-medium text-clinical hover:text-clinical-hover px-3.5 py-2 rounded-lg hover:bg-blue-wash transition-colors"
                >
                  Dashboard
                </Link>
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    aria-label="Open account menu"
                    aria-expanded={profileDropdownOpen}
                    onClick={() => setProfileDropdownOpen((prev) => !prev)}
                    className="w-9 h-9 rounded-full bg-blue-wash text-clinical border border-clinical-soft flex items-center justify-center text-sm font-semibold hover:border-clinical/40 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-clinical/40"
                  >
                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                  </button>

                  <AnimatePresence>
                    {profileDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2, ease: CALM_EASE }}
                        className="absolute right-0 mt-2.5 w-52 bg-surface rounded-xl border border-border shadow-float py-1.5 z-50"
                      >
                        <div className="px-4 py-2.5 border-b border-border/80 mb-1">
                          <p className="text-sm font-semibold text-ink truncate">{user.name}</p>
                          <p className="text-xs text-ink-muted capitalize">{user.role.toLowerCase()}</p>
                        </div>
                        {user.role !== 'ADMIN' && (
                          <Link
                            to={getProfileRoute()}
                            onClick={() => setProfileDropdownOpen(false)}
                            className="block px-4 py-2 text-sm text-ink-secondary hover:bg-canvas hover:text-ink transition-colors"
                          >
                            Profile &amp; settings
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full text-left px-4 py-2 text-sm text-red-700 hover:bg-red-50/70 transition-colors"
                        >
                          Sign out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium text-ink-secondary hover:text-ink px-3.5 py-2 rounded-lg hover:bg-mist transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-medium bg-clinical text-white px-4 py-2.5 rounded-lg hover:bg-clinical-hover transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-clinical/40"
                >
                  Create account
                </Link>
              </>
            )}
          </div>

          {/* Mobile Toggle */}
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-ink-secondary hover:text-ink hover:bg-mist transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-clinical/40"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: CALM_EASE }}
            className="md:hidden absolute top-full left-0 right-0 bg-surface border-b border-border shadow-float px-5 pt-3 pb-6"
          >
            <nav aria-label="Mobile" className="flex flex-col space-y-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    activeSection === link.id
                      ? 'bg-blue-wash text-clinical'
                      : 'text-ink-secondary hover:bg-canvas hover:text-ink'
                  }`}
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="mt-4 pt-4 border-t border-border flex flex-col gap-2.5">
              {user && token ? (
                <>
                  <div className="px-3 pb-1">
                    <p className="text-sm font-semibold text-ink">{user.name}</p>
                    <p className="text-xs text-ink-muted capitalize">{user.role.toLowerCase()}</p>
                  </div>
                  <Link
                    to={getDashboardRoute()}
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center text-sm font-medium bg-clinical text-white py-2.5 rounded-lg hover:bg-clinical-hover transition-colors"
                  >
                    Go to dashboard
                  </Link>
                  {user.role !== 'ADMIN' && (
                    <Link
                      to={getProfileRoute()}
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-center text-sm font-medium text-ink border border-border-strong py-2.5 rounded-lg hover:bg-canvas transition-colors"
                    >
                      Profile &amp; settings
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-center text-sm font-medium text-red-700 border border-red-200 py-2.5 rounded-lg hover:bg-red-50/70 transition-colors"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center text-sm font-medium text-ink border border-border-strong py-2.5 rounded-lg hover:bg-canvas transition-colors"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center text-sm font-medium bg-clinical text-white py-2.5 rounded-lg hover:bg-clinical-hover transition-colors"
                  >
                    Create account
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
