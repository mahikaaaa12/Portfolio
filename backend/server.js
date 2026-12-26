const crypto = require('node:crypto');
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const { getTwilioConfig, isTwilioConfigured, sendSmsNotification } = require('./sms');

const DUPLICATE_WINDOW_MS = 60 * 1000;
const MAX_DUPLICATE_CACHE = 500;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeSingleLine(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[<>]/g, '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function sanitizeMultiline(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[<>]/g, '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
}

function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim());
}

function extractSubjectAndBody(rawSubject, rawMessage) {
  const cleanSubject = sanitizeSingleLine(rawSubject);
  const cleanMessage = sanitizeMultiline(rawMessage);

  if (cleanSubject) {
    return { subject: cleanSubject, message: cleanMessage };
  }

  // Backward compatibility if a client prepends "Subject: ..." to message
  const match = cleanMessage.match(/^Subject:\s*([^\n]+)\n+([\s\S]+)$/i);
  if (match) {
    return {
      subject: sanitizeSingleLine(match[1]),
      message: sanitizeMultiline(match[2]),
    };
  }

  return { subject: '', message: cleanMessage };
}

function checkEnvVariables() {
  console.log('--- Checking Server Environment Configuration ---');
  const twilio = getTwilioConfig(process.env);
  if (twilio.configured) {
    console.log('✅ Twilio SMS configuration ready.');
  } else {
    console.warn(
      `⚠️ Twilio SMS is not configured (missing/invalid: ${twilio.missing.join(', ')}). Contact SMS delivery will return 503 until configured.`
    );
  }
  console.log('--------------------------------------------------');
}

function createApp({ smsSender = sendSmsNotification, env = process.env } = {}) {
  const app = express();
  const recentSubmissions = new Map();

  function buildSubmissionHash({ email, subject, message }) {
    return crypto
      .createHash('sha256')
      .update(`${email.toLowerCase()}\n${subject}\n${message}`)
      .digest('hex');
  }

  function isDuplicateSubmission(hash) {
    const now = Date.now();
    for (const [k, expiresAt] of recentSubmissions.entries()) {
      if (expiresAt <= now) recentSubmissions.delete(k);
    }
    const expiresAt = recentSubmissions.get(hash);
    return Boolean(expiresAt && expiresAt > now);
  }

  function recordSubmission(hash) {
    if (recentSubmissions.size >= MAX_DUPLICATE_CACHE) {
      const oldestKey = recentSubmissions.keys().next().value;
      if (oldestKey) recentSubmissions.delete(oldestKey);
    }
    recentSubmissions.set(hash, Date.now() + DUPLICATE_WINDOW_MS);
  }

  app.use(express.json({ limit: '16kb' }));

  const allowedOrigins = [
    'http://127.0.0.1:5173',
    'http://localhost:5173',
    'http://127.0.0.1:5500',
    'http://localhost:5500',
    'http://127.0.0.1:5000',
    'http://localhost:5000',
    'http://127.0.0.1:3000',
    'http://localhost:3000',
  ];

  if (env.FRONTEND_URL) {
    env.FRONTEND_URL.split(',')
      .map((origin) => origin.trim().replace(/\/+$/, ''))
      .filter(Boolean)
      .forEach((origin) => allowedOrigins.push(origin));
  }

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || origin === 'null') return callback(null, true);
        if (allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
          return callback(null, true);
        }
        if (
          origin.includes('localhost') ||
          origin.includes('127.0.0.1') ||
          origin.includes('.onrender.com') ||
          origin.includes('.github.io') ||
          origin.includes('.vercel.app') ||
          origin.includes('.netlify.app')
        ) {
          return callback(null, true);
        }
        return callback(new Error('CORS policy rejection: Origin not allowed'));
      },
      methods: ['POST', 'GET', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  const contactRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      smsDelivered: false,
      code: 'RATE_LIMITED',
      message: 'Too many contact requests from this IP. Please try again later.',
    },
  });

  app.get('/health', (req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'portfolio-backend',
      smsConfigured: isTwilioConfigured(env),
    });
  });

  app.get('/api/health', (req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'portfolio-backend',
      smsConfigured: isTwilioConfigured(env),
    });
  });

  app.post('/api/contact', contactRateLimiter, async (req, res) => {
    try {
      const { name, email, subject: rawSubject, message: rawMessage, website } = req.body || {};

      // Honeypot bot rejection
      if (website && String(website).trim() !== '') {
        return res.status(200).json({
          success: true,
          smsDelivered: false,
          discarded: true,
          message: 'Submission ignored.',
        });
      }

      const cleanName = sanitizeSingleLine(name);
      const cleanEmail = sanitizeSingleLine(email);
      const { subject: cleanSubject, message: cleanMessage } = extractSubjectAndBody(
        rawSubject,
        rawMessage
      );

      if (!cleanName || cleanName.length > 100) {
        return res.status(400).json({
          success: false,
          smsDelivered: false,
          code: 'VALIDATION_ERROR',
          message: 'Please provide a valid name (maximum 100 characters).',
        });
      }

      if (!cleanEmail || !isValidEmail(cleanEmail) || cleanEmail.length > 255) {
        return res.status(400).json({
          success: false,
          smsDelivered: false,
          code: 'VALIDATION_ERROR',
          message: 'Please provide a valid email address.',
        });
      }

      if (!cleanSubject || cleanSubject.length > 150) {
        return res.status(400).json({
          success: false,
          smsDelivered: false,
          code: 'VALIDATION_ERROR',
          message: 'Please provide a valid enquiry subject (maximum 150 characters).',
        });
      }

      if (!cleanMessage || cleanMessage.length > 4800) {
        return res.status(400).json({
          success: false,
          smsDelivered: false,
          code: 'VALIDATION_ERROR',
          message: 'Please provide a valid message (maximum 4800 characters).',
        });
      }

      const submissionHash = buildSubmissionHash({
        email: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
      });

      if (isDuplicateSubmission(submissionHash)) {
        return res.status(409).json({
          success: false,
          smsDelivered: false,
          code: 'DUPLICATE_SUBMISSION',
          message:
            'This enquiry was already submitted moments ago. Please wait a minute before sending it again.',
        });
      }

      const submittedAt = new Date().toISOString();
      const smsResult = await smsSender(
        {
          name: cleanName,
          email: cleanEmail,
          subject: cleanSubject,
          message: cleanMessage,
          submittedAt,
        },
        { env }
      );

      if (!smsResult.success) {
        const statusCode = smsResult.statusCode || 502;
        return res.status(statusCode).json({
          success: false,
          smsDelivered: false,
          code: smsResult.code || 'SMS_DELIVERY_FAILED',
          message:
            statusCode === 503
              ? 'SMS notification service is currently unconfigured. Please email directly.'
              : 'Unable to deliver SMS notification right now. Please try again later.',
        });
      }

      recordSubmission(submissionHash);
      console.log(`[CONTACT] SMS notification accepted (${smsResult.deliveryStatus || 'queued'})`);

      return res.status(200).json({
        success: true,
        smsDelivered: true,
        submittedAt,
        message: 'Enquiry sent and SMS notification delivered successfully.',
      });
    } catch (err) {
      console.error('[Unhandled Contact Error]', err.message);
      return res.status(500).json({
        success: false,
        smsDelivered: false,
        code: 'INTERNAL_ERROR',
        message: 'Unable to process your enquiry right now. Please try again later.',
      });
    }
  });

  return app;
}

if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  checkEnvVariables();
  const app = createApp();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = {
  createApp,
  isValidEmail,
  sanitizeMultiline,
  sanitizeSingleLine,
};
