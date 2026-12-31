import { Link } from 'react-router-dom';
import BrandMark from './BrandMark';

const Footer = () => {
  return (
    <footer className="bg-canvas border-t border-border pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-14">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link to="/" className="inline-flex mb-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-clinical/40 rounded-lg">
              <BrandMark size="sm" />
            </Link>
            <p className="text-sm text-ink-muted leading-relaxed max-w-xs">
              Queue tracking, appointment scheduling, and organized visit records for patients and
              outpatient clinics.
            </p>
          </div>

          {/* Patients */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-ink mb-4">
              Patients
            </h3>
            <ul className="space-y-2.5 text-sm text-ink-muted">
              <li>
                <a href="#features" className="hover:text-ink transition-colors">
                  Browse features
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-ink transition-colors">
                  How visits work
                </a>
              </li>
              <li>
                <Link to="/login" className="hover:text-ink transition-colors">
                  Patient sign in
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-ink transition-colors">
                  Create patient account
                </Link>
              </li>
            </ul>
          </div>

          {/* Clinics */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-ink mb-4">
              Clinics
            </h3>
            <ul className="space-y-2.5 text-sm text-ink-muted">
              <li>
                <a href="#for-clinics" className="hover:text-ink transition-colors">
                  Clinic overview
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-ink transition-colors">
                  Clinic workflow
                </a>
              </li>
              <li>
                <Link to="/register" className="hover:text-ink transition-colors">
                  Register a clinic
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-ink transition-colors">
                  Doctor sign in
                </Link>
              </li>
            </ul>
          </div>

          {/* Overview */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-ink mb-4">
              Overview
            </h3>
            <ul className="space-y-2.5 text-sm text-ink-muted">
              <li>
                <a href="#features" className="hover:text-ink transition-colors">
                  Core capabilities
                </a>
              </li>
              <li>
                <a href="#testimonials" className="hover:text-ink transition-colors">
                  Sample perspectives
                </a>
              </li>
              <li>
                <Link to="/login" className="hover:text-ink transition-colors">
                  Account access
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-ink transition-colors">
                  Get started
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-ink-muted">
          <p>© {new Date().getFullYear()} MediConnect</p>
          <p>AI insights are informational and do not replace medical advice.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
