import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, Menu, X } from 'lucide-react';
import { useActiveSection } from '../hooks/useActiveSection';
import { brandInfo } from '../data/socials';
import { trackEvent } from '../services/analytics';
import Button from './Button';

const HOME_SECTION_IDS = [
  'home',
  'about',
  'skills',
  'projects',
  'education',
  'experience',
  'achievements',
  'certifications',
  'contact',
];

const HOME_NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'contact', label: 'Contact' },
];

const PROJECTS_NAV_ITEMS = [
  { id: 'about', label: 'About', isRoute: false },
  { id: 'skills', label: 'Skills', isRoute: false },
  { id: 'projects', label: 'Projects', isRoute: true },
  { id: 'contact', label: 'Contact', isRoute: false },
];

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const locationKey = `${location.pathname}${location.hash}`;
  const [openRouteKey, setOpenRouteKey] = useState(null);
  const menuOpen = openRouteKey === locationKey;

  const isHome = location.pathname === '/';
  const isProjectsSection = location.pathname.startsWith('/projects');

  const { activeSection, isScrolled } = useActiveSection(HOME_SECTION_IDS, isHome);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpenRouteKey(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  const closeMenu = () => setOpenRouteKey(null);

  const handleSectionNav = (event, sectionId) => {
    event.preventDefault();
    closeMenu();
    if (isHome) {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(`/#${sectionId}`);
    }
  };

  const handleHireClick = () => {
    closeMenu();
    if (isHome) {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/#contact');
    }
  };

  const navItems = isProjectsSection ? PROJECTS_NAV_ITEMS : HOME_NAV_ITEMS;

  return (
    <nav id="navbar" className={isScrolled ? 'scrolled' : ''} aria-label="Main navigation">
      <Link to="/" className="nav-logo" aria-label="Mahika Mangaonkar Home">
        <img
          src="/assets/images/logo.webp"
          alt="Mahika Mangaonkar Logo"
          width="57"
          height="90"
          decoding="async"
        />
      </Link>

      <div className={`nav-links ${menuOpen ? 'open' : ''}`} id="navLinks">
        {navItems.map((item) => {
          if (item.isRoute) {
            return (
              <Link
                key={item.id}
                to="/projects"
                className={`nav-link ${isProjectsSection ? 'active' : ''}`}
                onClick={closeMenu}
              >
                {item.label}
              </Link>
            );
          }

          const isActive = isHome && activeSection === item.id;
          return (
            <a
              key={item.id}
              href={`/#${item.id}`}
              className={`nav-link ${isActive ? 'active' : ''}`}
              onClick={(e) => handleSectionNav(e, item.id)}
            >
              {item.label}
            </a>
          );
        })}

        <div className="nav-mobile-actions">
          {isProjectsSection ? (
            <>
              <Button
                variant="resume"
                href={brandInfo.resumePath}
                download={brandInfo.resumeFilename}
                onClick={() => {
                  closeMenu();
                  trackEvent('resume_download', { location: 'navbar' });
                }}
              >
                <Download size={14} aria-hidden="true" />
                Resume
              </Button>
              <Button variant="back" to="/" onClick={closeMenu}>
                <ArrowLeft size={15} aria-hidden="true" />
                Back to Portfolio
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="resume"
                href={brandInfo.resumePath}
                download={brandInfo.resumeFilename}
                onClick={() => {
                  closeMenu();
                  trackEvent('resume_download', { location: 'navbar' });
                }}
              >
                <Download size={14} aria-hidden="true" />
                Resume
              </Button>
              <Button variant="contact" onClick={handleHireClick}>
                Hire Me
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="nav-cta">
        {isProjectsSection ? (
          <>
            <Button
              variant="resume"
              href={brandInfo.resumePath}
              download={brandInfo.resumeFilename}
              onClick={() => trackEvent('resume_download', { location: 'navbar' })}
            >
              <Download size={14} aria-hidden="true" />
              Resume
            </Button>
            <Button variant="back" to="/">
              <ArrowLeft size={15} aria-hidden="true" />
              Back to Portfolio
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="resume"
              href={brandInfo.resumePath}
              download={brandInfo.resumeFilename}
              onClick={() => trackEvent('resume_download', { location: 'navbar' })}
            >
              <Download size={14} aria-hidden="true" />
              Resume
            </Button>
            <Button variant="contact" onClick={handleHireClick}>
              Hire Me
            </Button>
          </>
        )}
      </div>

      <button
        type="button"
        className="nav-toggle"
        id="navToggle"
        aria-label={menuOpen ? 'Close menu' : 'Toggle menu'}
        aria-expanded={menuOpen}
        aria-controls="navLinks"
        onClick={() =>
          setOpenRouteKey((prev) => (prev === locationKey ? null : locationKey))
        }
      >
        {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
      </button>
    </nav>
  );
}
