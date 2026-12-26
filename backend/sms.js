/**
 * Twilio SMS Notification Service
 *
 * Dispatches SMS notifications via Twilio's REST Messages API from the backend.
 * Keeps all Twilio credentials and owner phone numbers strictly server-side.
 */

const SMS_TIMEOUT_MS = 10000;
const MAX_SMS_BODY_CHARS = 1450;

function isPlaceholder(value) {
  if (!value || typeof value !== 'string') return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  return /^(your_|placeholder|example|replace_)/i.test(trimmed);
}

function normalizePhone(raw) {
  if (typeof raw !== 'string') return '';
  const cleaned = raw.trim().replace(/[^\d+]/g, '');
  if (!cleaned) return '';
  return cleaned.startsWith('+') ? cleaned : `+${cleaned}`;
}

function isValidE164(phone) {
  return /^\+[1-9]\d{6,14}$/.test(phone);
}

/**
 * Reads and validates Twilio environment configuration without exposing secrets.
 */
function getTwilioConfig(env = process.env) {
  const accountSid = typeof env.TWILIO_ACCOUNT_SID === 'string' ? env.TWILIO_ACCOUNT_SID.trim() : '';
  const authToken = typeof env.TWILIO_AUTH_TOKEN === 'string' ? env.TWILIO_AUTH_TOKEN.trim() : '';
  const fromNumber = normalizePhone(env.TWILIO_PHONE_NUMBER || '');
  const toNumber = normalizePhone(env.OWNER_PHONE_NUMBER || '');

  const missing = [];
  if (isPlaceholder(accountSid) || !/^AC[a-fA-F0-9]{32}$/.test(accountSid)) {
    missing.push('TWILIO_ACCOUNT_SID');
  }
  if (isPlaceholder(authToken)) {
    missing.push('TWILIO_AUTH_TOKEN');
  }
  if (!isValidE164(fromNumber)) {
    missing.push('TWILIO_PHONE_NUMBER');
  }
  if (!isValidE164(toNumber)) {
    missing.push('OWNER_PHONE_NUMBER');
  }

  return {
    configured: missing.length === 0,
    missing,
    accountSid,
    authToken,
    fromNumber,
    toNumber,
  };
}

function isTwilioConfigured(env = process.env) {
  return getTwilioConfig(env).configured;
}

/**
 * Formats contact submission details into a readable, bounded SMS notification.
 */
function formatContactSmsBody({ name, email, subject, message, submittedAt }) {
  const timestamp = submittedAt || new Date().toISOString();
  const header = [
    'Portfolio Enquiry Notification',
    `From: ${name}`,
    `Email: ${email}`,
    `Subject: ${subject}`,
    `Time: ${timestamp}`,
    '',
    'Message:',
  ].join('\n');

  const fullText = `${header}\n${message}`;
  if (fullText.length <= MAX_SMS_BODY_CHARS) {
    return fullText;
  }
  return `${fullText.slice(0, MAX_SMS_BODY_CHARS - 16)}... [truncated]`;
}

/**
 * Sends an SMS notification to the portfolio owner via Twilio Messages API.
 */
async function sendSmsNotification(
  { name, email, subject, message, submittedAt },
  { env = process.env, fetchImpl = fetch } = {}
) {
  const config = getTwilioConfig(env);
  if (!config.configured) {
    return {
      success: false,
      statusCode: 503,
      code: 'SMS_NOT_CONFIGURED',
      error: 'Twilio SMS notification service is not configured on the server.',
    };
  }

  const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(
    config.accountSid
  )}/Messages.json`;
  const authHeader = `Basic ${Buffer.from(`${config.accountSid}:${config.authToken}`).toString('base64')}`;
  const bodyParams = new URLSearchParams({
    To: config.toNumber,
    From: config.fromNumber,
    Body: formatContactSmsBody({ name, email, subject, message, submittedAt }),
  });

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), SMS_TIMEOUT_MS);

  try {
    const response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        Authorization: authHeader,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: bodyParams.toString(),
      signal: controller.signal,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.sid) {
      console.error('[Twilio SMS Error]', {
        httpStatus: response.status,
        twilioCode: data.code || null,
      });
      return {
        success: false,
        statusCode: 502,
        code: 'SMS_DELIVERY_FAILED',
        error: 'Twilio rejected the SMS notification request.',
      };
    }

    return {
      success: true,
      statusCode: 200,
      messageSid: data.sid,
      deliveryStatus: data.status || 'queued',
    };
  } catch (err) {
    const isAbort = err && err.name === 'AbortError';
    console.error('[Twilio Network Error]', isAbort ? 'Request timed out' : err.message);
    return {
      success: false,
      statusCode: 502,
      code: isAbort ? 'SMS_TIMEOUT' : 'SMS_NETWORK_ERROR',
      error: 'Unable to reach SMS provider.',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

module.exports = {
  formatContactSmsBody,
  getTwilioConfig,
  isTwilioConfigured,
  sendSmsNotification,
};
