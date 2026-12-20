import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUp, Download } from 'lucide-react';
import { brandInfo } from '../data/socials';
import { trackEvent } from '../services/analytics';
import Button from './Button';
import SocialLinks from './SocialLinks';

const QUICK_NAV = [
  { label: 'Home', id: 'home', to: '/' },
  { label: 'About', id: 'about', to: '/#about' },
  { label: 'Skills', id: 'skills', to: '/#skills' },
  { label: 'Projects', id: null, to: '/projects' },
  { label: 'Education', id: 'education', to: '/#education' },
  { label: 'Achievements', id: 'achievements', to: '/#achievements' },
  { label: 'Certifications', id: 'certifications', to: '/#certifications' },
  { label: 'Contact', id: 'contact', to: '/#contact' },
];

export default function Footer() {
  const location = useLocation();
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();

  const handleQuickNav = (event, item) => {
    if (!item.id) return;
    event.preventDefault();
    if (location.pathname === '/') {
      document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate(item.to);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="site-footer">
      <div className="container footer-shell">
        <div className="footer-top">
          <div className="footer-brand">
            <Link to="/" className="footer-brand-name">
              <span className="gradient-text">{brandInfo.name}</span>
            </Link>
            <p className="footer-tagline">{brandInfo.tagline}</p>
            <div className="footer-resume-wrap">
              <Button
                variant="resume"
                href={brandInfo.resumePath}
                download={brandInfo.resumeFilename}
                onClick={() => trackEvent('resume_download', { location: 'footer' })}
              >
                <Download size={14} aria-hidden="true" />
                Download Resume
              </Button>
            </div>
          </div>

          <nav className="footer-nav" aria-label="Footer navigation">
            <span className="footer-col-label">Quick Navigation</span>
            <ul className="footer-nav-list">
              {QUICK_NAV.map((item) => (
                <li key={item.label}>
                  {item.id ? (
                    <a
                      href={item.to}
                      className="footer-nav-link"
                      onClick={(e) => handleQuickNav(e, item)}
                    >
                      {item.label}
                    </a>
                  ) : (
                    <Link to={item.to} className="footer-nav-link">
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="footer-connect">
            <span className="footer-col-label">Connect</span>
            <SocialLinks
              includeEmail
              location="footer"
              className="footer-socials"
              itemClassName="social-icon"
              size={17}
            />
            <a href={brandInfo.email} className="footer-email-link">
              {brandInfo.emailDisplay}
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-copyright">
            © {currentYear} <span className="text-highlight">{brandInfo.name}</span>.
            All rights reserved.
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            className="footer-back-top"
            aria-label="Back to top"
          >
            <span>Back to top</span>
            <ArrowUp size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
