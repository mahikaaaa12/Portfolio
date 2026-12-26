import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CircleDot,
  Code2,
  Download,
  Github,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  Send,
} from 'lucide-react';
import { brandInfo, socialProfilesList } from '../data/socials';
import { trackEvent } from '../services/analytics';
import { checkBackendHealth, submitContactForm } from '../services/api';
import Button from '../components/Button';
import ErrorBoundary from '../components/ErrorBoundary';
import { DivineDogs } from '../components/effects';
import Reveal from '../components/Reveal';
import SectionHeading from '../components/SectionHeading';
import SocialLinks from '../components/SocialLinks';

const CONTACT_LINK_IDS = ['email', 'linkedin', 'github', 'leetcode'];
const CONTACT_LINK_ICONS = {
  mail: Mail,
  linkedin: Linkedin,
  github: Github,
  code: Code2,
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INITIAL_FORM = {
  name: '',
  email: '',
  subject: '',
  message: '',
  website: '',
};

function validateFields(values) {
  const errors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const subject = values.subject.trim();
  const message = values.message.trim();

  if (!name) {
    errors.name = 'Name is required.';
  } else if (name.length > 100) {
    errors.name = 'Name must be 100 characters or fewer.';
  }

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email) || email.length > 255) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!subject) {
    errors.subject = 'Subject is required.';
  } else if (subject.length > 150) {
    errors.subject = 'Subject must be 150 characters or fewer.';
  }

  if (!message) {
    errors.message = 'Message is required.';
  } else if (message.length > 4800) {
    errors.message = 'Message must be 4800 characters or fewer.';
  }

  return errors;
}

export default function Contact() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState({
    loading: false,
    type: '', // 'success' | 'error' | ''
    message: '',
  });
  const [healthState, setHealthState] = useState('checking'); // 'checking' | 'online' | 'offline'
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();

    checkBackendHealth(controller.signal)
      .then((res) => {
        setHealthState(res.ok ? 'online' : 'offline');
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setHealthState('offline');
        }
      });

    return () => controller.abort();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (status.message) {
      setStatus((prev) => ({ ...prev, type: '', message: '' }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmittingRef.current || status.loading) return;

    const errors = validateFields(formData);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setStatus({
        loading: false,
        type: 'error',
        message: 'Please correct the highlighted fields before sending.',
      });
      trackEvent('contact_form_submit', { status: 'validation_error' });
      return;
    }

    isSubmittingRef.current = true;
    setFieldErrors({});
    setStatus({ loading: true, type: '', message: '' });

    try {
      const response = await submitContactForm({
        name: formData.name,
        email: formData.email,
        subject: formData.subject,
        message: formData.message,
        website: formData.website,
      });

      if (!response?.smsDelivered) {
        throw new Error(
          'Notification could not be delivered to the owner right now. Please try again later.'
        );
      }

      setFormData(INITIAL_FORM);
      setStatus({
        loading: false,
        type: 'success',
        message: "Enquiry sent and SMS notification delivered! I'll get back to you soon.",
      });
      trackEvent('contact_form_submit', { status: 'success' });
    } catch (err) {
      setStatus({
        loading: false,
        type: 'error',
        message: err?.message || 'Unable to send your message. Please try again.',
      });
      trackEvent('contact_form_submit', { status: 'api_error' });
    } finally {
      isSubmittingRef.current = false;
    }
  };

  const healthLabel =
    healthState === 'online'
      ? 'Contact API online'
      : healthState === 'checking'
        ? 'Checking Contact API...'
        : 'Contact API standby';

  return (
    <section
      className="contact contact-section-with-dogs section-shell section-surface-secondary"
      id="contact"
    >
      <SectionHeading label="Get In Touch" title="CONTACT" />

      <div className="contact-grid container">
        <Reveal className="contact-info">
          <span className="ui-badge contact-availability-badge">
            <CircleDot size={10} className="badge-dot" aria-hidden="true" />
            {brandInfo.availability}
          </span>

          <h3>Let&apos;s Build Something Meaningful.</h3>
          <p>
            I&apos;m actively looking for{' '}
            <strong className="text-accent">
              SDE internships, AI/ML research roles, and hackathon collaborations
            </strong>
            . If you have an exciting opportunity or project in mind, I&apos;d love to
            collaborate.
          </p>

          <div className="contact-primary-actions">
            <Button
              variant="primary"
              href={brandInfo.email}
              onClick={() =>
                trackEvent('social_profile_click', {
                  platform: 'email',
                  location: 'contact_primary',
                })
              }
            >
              <Mail size={16} aria-hidden="true" />
              Email Me
            </Button>

            <SocialLinks
              ids={['github', 'linkedin']}
              includeEmail={false}
              showLabels
              location="contact"
              className="contact-quick-socials"
            />
          </div>

          <div className="contact-links">
            {socialProfilesList
              .filter((item) => CONTACT_LINK_IDS.includes(item.id))
              .map((item) => {
                const Icon = CONTACT_LINK_ICONS[item.icon] || Mail;
                const externalProps = item.external
                  ? { target: '_blank', rel: 'noopener noreferrer' }
                  : {};
                return (
                  <a
                    key={item.id}
                    href={item.url}
                    className="contact-link"
                    onClick={() =>
                      trackEvent('social_profile_click', {
                        platform: item.id,
                        location: 'contact_info',
                      })
                    }
                    {...externalProps}
                  >
                    <Icon size={18} className="contact-link-icon" aria-hidden="true" />
                    <span>{item.handle}</span>
                  </a>
                );
              })}
            <div className="contact-link contact-link--static">
              <MapPin size={18} className="contact-link-icon" aria-hidden="true" />
              <span>{brandInfo.location}</span>
            </div>
          </div>

          <div className="contact-cta-row">
            <Button
              variant="secondary"
              href={brandInfo.resumePath}
              download={brandInfo.resumeFilename}
              className="btn-resume-cta"
              onClick={() => trackEvent('resume_download', { location: 'contact' })}
            >
              <Download size={16} aria-hidden="true" />
              Download Resume
            </Button>
          </div>

          <div className="ui-badge backend-status-pill" aria-live="polite">
            <span
              className={`status-dot status-dot--${healthState}`}
              aria-hidden="true"
            />
            <span>{healthLabel}</span>
          </div>
        </Reveal>

        <Reveal as="div" delay={0.08}>
          <form
            className="ui-card contact-form-card contact-form"
            onSubmit={handleSubmit}
            noValidate
          >
            {/* Honeypot field (anti-spam) */}
            <input
              type="text"
              name="website"
              id="website"
              className="honeypot-field"
              value={formData.website}
              onChange={handleChange}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />

            <div className="contact-form-row grid-2">
              <div className="form-group">
                <label htmlFor="name">Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  className={`input-control ${fieldErrors.name ? 'input-control--error' : ''}`}
                  placeholder="Your name"
                  value={formData.name}
                  onChange={handleChange}
                  maxLength={100}
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={fieldErrors.name ? 'name-error' : undefined}
                  required
                />
                {fieldErrors.name && (
                  <span id="name-error" className="field-error" role="alert">
                    {fieldErrors.name}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className={`input-control ${fieldErrors.email ? 'input-control--error' : ''}`}
                  placeholder="your@email.com"
                  value={formData.email}
                  onChange={handleChange}
                  maxLength={255}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                  required
                />
                {fieldErrors.email && (
                  <span id="email-error" className="field-error" role="alert">
                    {fieldErrors.email}
                  </span>
                )}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="subject">Subject</label>
              <input
                type="text"
                id="subject"
                name="subject"
                className={`input-control ${fieldErrors.subject ? 'input-control--error' : ''}`}
                placeholder="Internship, collaboration, or project inquiry"
                value={formData.subject}
                onChange={handleChange}
                maxLength={150}
                aria-invalid={Boolean(fieldErrors.subject)}
                aria-describedby={fieldErrors.subject ? 'subject-error' : undefined}
                required
              />
              {fieldErrors.subject && (
                <span id="subject-error" className="field-error" role="alert">
                  {fieldErrors.subject}
                </span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="message">Message</label>
              <textarea
                id="message"
                name="message"
                className={`input-control textarea-control ${
                  fieldErrors.message ? 'input-control--error' : ''
                }`}
                rows={5}
                placeholder="Tell me about your opportunity or project..."
                value={formData.message}
                onChange={handleChange}
                maxLength={4800}
                aria-invalid={Boolean(fieldErrors.message)}
                aria-describedby={fieldErrors.message ? 'message-error' : undefined}
                required
              />
              {fieldErrors.message && (
                <span id="message-error" className="field-error" role="alert">
                  {fieldErrors.message}
                </span>
              )}
            </div>

            <Button type="submit" variant="primary" fullWidth disabled={status.loading}>
              {status.loading ? (
                <>
                  Sending...
                  <Loader2 size={16} className="spin-icon" aria-hidden="true" />
                </>
              ) : (
                <>
                  Send Message
                  <Send size={15} aria-hidden="true" />
                </>
              )}
            </Button>

            {status.message && (
              <p
                id="formNote"
                role="status"
                aria-live="polite"
                className={`form-note ${
                  status.type === 'error' ? 'form-note--error' : 'form-note--success'
                }`}
              >
                {status.type === 'error' ? (
                  <AlertCircle size={16} aria-hidden="true" />
                ) : (
                  <CheckCircle2 size={16} aria-hidden="true" />
                )}
                <span>{status.message}</span>
              </p>
            )}
          </form>
        </Reveal>
      </div>

      <div className="contact-divine-stage container">
        <ErrorBoundary fallback={null}>
          <DivineDogs />
        </ErrorBoundary>
      </div>
    </section>
  );
}
