const DEFAULT_API_URL = import.meta.env.DEV
  ? 'http://localhost:5000'
  : 'https://portfolio-api-aquz.onrender.com';

const configuredApiUrl = (import.meta.env.VITE_API_URL || '').trim();
const API_BASE_URL = (configuredApiUrl || DEFAULT_API_URL).replace(/\/+$/, '');
const REQUEST_TIMEOUT_MS = 15000;

export function getApiBaseUrl() {
  return API_BASE_URL;
}

/**
 * Checks whether the Express backend is reachable and healthy.
 */
export async function checkBackendHealth(signal) {
  const response = await fetch(`${API_BASE_URL}/api/health`, {
    method: 'GET',
    signal,
  });
  const data = await response.json().catch(() => ({}));
  return {
    ok: response.ok && data.status === 'ok',
    smsConfigured: Boolean(data.smsConfigured),
    status: response.status,
    data,
  };
}

/**
 * Sends a contact form submission to the Express backend (/api/contact) and
 * confirms that an SMS notification was actually accepted for delivery.
 */
export async function submitContactForm({ name, email, subject = '', message, website = '' }) {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}/api/contact`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
      body: JSON.stringify({
        name: String(name || '').trim(),
        email: String(email || '').trim(),
        subject: String(subject || '').trim(),
        message: String(message || '').trim(),
        website: String(website || '').trim(),
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.success || data.smsDelivered !== true) {
      if (response.status === 429) {
        throw new Error(
          data.message || 'Too many requests right now. Please wait a few minutes and try again.'
        );
      }
      if (response.status === 409) {
        throw new Error(
          data.message || 'This enquiry was just sent. Please wait a moment before trying again.'
        );
      }
      throw new Error(
        data.message || 'Unable to deliver your notification right now. Please try again later.'
      );
    }

    return data;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error(
        'Request timed out. The server may be waking up—please try again.',
        { cause: error }
      );
    }
    if (error instanceof TypeError) {
      throw new Error(
        'Network error: unable to reach the contact server right now.',
        { cause: error }
      );
    }
    throw error;
  } finally {
    window.clearTimeout(timeoutId);
  }
}
