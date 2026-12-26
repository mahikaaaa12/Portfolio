const { after, before, describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const path = require('node:path');

const { createApp } = require('../server');
const { formatContactSmsBody, getTwilioConfig, sendSmsNotification } = require('../sms');

const TEST_PORT = '5098';
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;

const TEST_ACCOUNT_SID =
  process.env.TEST_TWILIO_ACCOUNT_SID || `AC${'0'.repeat(32)}`;
const TEST_AUTH_TOKEN =
  process.env.TEST_TWILIO_AUTH_TOKEN || 'mock-twilio-auth-token';

const VALID_TWILIO_ENV = {
  TWILIO_ACCOUNT_SID: TEST_ACCOUNT_SID,
  TWILIO_AUTH_TOKEN: TEST_AUTH_TOKEN,
  TWILIO_PHONE_NUMBER: '+15005550006',
  OWNER_PHONE_NUMBER: '+919876543210',
};

describe('Twilio SMS Service', () => {
  it('validates configuration safely and rejects missing credentials', async () => {
    assert.equal(getTwilioConfig({}).configured, false);
    assert.equal(getTwilioConfig(VALID_TWILIO_ENV).configured, true);

    const res = await sendSmsNotification(
      {
        name: 'Asha',
        email: 'asha@example.com',
        subject: 'Role Inquiry',
        message: 'Let us connect.',
        submittedAt: '2026-12-24T17:50:00.000Z',
      },
      { env: {} }
    );
    assert.equal(res.success, false);
    assert.equal(res.statusCode, 503);
    assert.equal(res.code, 'SMS_NOT_CONFIGURED');
  });

  it('posts expected Twilio REST payload with all required fields and handles failures cleanly', async () => {
    const captured = [];
    const okFetch = async (url, options) => {
      captured.push({ url, options });
      return {
        ok: true,
        status: 201,
        json: async () => ({ sid: 'SM1234567890', status: 'queued' }),
      };
    };

    const smsBody = formatContactSmsBody({
      name: 'Rohan',
      email: 'rohan@example.com',
      subject: 'Internship Offer',
      message: 'Please share your availability.',
      submittedAt: '2026-12-24T17:55:00.000Z',
    });
    assert.match(smsBody, /From: Rohan/);
    assert.match(smsBody, /Email: rohan@example.com/);
    assert.match(smsBody, /Subject: Internship Offer/);
    assert.match(smsBody, /Time: 2026-12-24T17:55:00.000Z/);
    assert.match(smsBody, /Please share your availability\./);

    const successRes = await sendSmsNotification(
      {
        name: 'Rohan',
        email: 'rohan@example.com',
        subject: 'Internship Offer',
        message: 'Please share your availability.',
        submittedAt: '2026-12-24T17:55:00.000Z',
      },
      { env: VALID_TWILIO_ENV, fetchImpl: okFetch }
    );
    assert.equal(successRes.success, true);
    assert.equal(successRes.messageSid, 'SM1234567890');
    assert.equal(captured.length, 1);
    assert.match(
      captured[0].url,
      new RegExp(`/Accounts/${TEST_ACCOUNT_SID}/Messages\\.json$`)
    );
    assert.match(captured[0].options.headers.Authorization, /^Basic /);

    const bodyParams = new URLSearchParams(captured[0].options.body);
    assert.equal(bodyParams.get('To'), '+919876543210');
    assert.equal(bodyParams.get('From'), '+15005550006');
    assert.match(bodyParams.get('Body'), /Internship Offer/);

    const failFetch = async () => ({
      ok: false,
      status: 400,
      json: async () => ({ code: 21211, message: 'Invalid To number' }),
    });
    const failRes = await sendSmsNotification(
      {
        name: 'Rohan',
        email: 'rohan@example.com',
        subject: 'Internship Offer',
        message: 'Retry test.',
      },
      { env: VALID_TWILIO_ENV, fetchImpl: failFetch }
    );
    assert.equal(failRes.success, false);
    assert.equal(failRes.statusCode, 502);
    assert.equal(failRes.code, 'SMS_DELIVERY_FAILED');
  });
});

describe('Express Portfolio Backend API', () => {
  let serverProc;

  before(async () => {
    serverProc = spawn(process.execPath, ['server.js'], {
      cwd: path.resolve(__dirname, '..'),
      env: { ...process.env, PORT: TEST_PORT, ...VALID_TWILIO_ENV },
      stdio: 'ignore',
    });

    for (let i = 0; i < 25; i += 1) {
      try {
        const res = await fetch(`${BASE_URL}/api/health`);
        if (res.ok) return;
      } catch {
        // retry
      }
      await new Promise((r) => setTimeout(r, 200));
    }
    throw new Error('Backend server failed to start for test');
  });

  after(() => {
    if (serverProc && !serverProc.killed) {
      serverProc.kill('SIGTERM');
    }
  });

  it('responds 200 on /health and /api/health without exposing credentials', async () => {
    const res = await fetch(`${BASE_URL}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'portfolio-backend');
    assert.equal(typeof body.smsConfigured, 'boolean');
    assert.equal(JSON.stringify(body).includes(TEST_AUTH_TOKEN), false);
  });

  it('rejects invalid or missing contact fields with 400', async () => {
    const res = await fetch(`${BASE_URL}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test',
        email: 'not-an-email',
        subject: '',
        message: 'Hello',
        website: '',
      }),
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(body.smsDelivered, false);
  });

  it('silently discards honeypot submissions without sending SMS', async () => {
    const res = await fetch(`${BASE_URL}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Bot',
        email: 'bot@example.com',
        subject: 'Spam',
        message: 'Buy now',
        website: 'http://spam.example',
      }),
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.smsDelivered, false);
    assert.equal(body.discarded, true);
  });

  it('sanitizes input, sends SMS, blocks duplicate submissions, and surfaces SMS errors honestly', async () => {
    let smsCallCount = 0;
    let lastPayload = null;
    let failNext = false;

    const app = createApp({
      env: VALID_TWILIO_ENV,
      smsSender: async (payload) => {
        smsCallCount += 1;
        lastPayload = payload;
        if (failNext) {
          return { success: false, statusCode: 502, code: 'SMS_DELIVERY_FAILED' };
        }
        return { success: true, messageSid: 'SM999', deliveryStatus: 'queued' };
      },
    });

    const srv = app.listen(0);
    const { port } = srv.address();
    const url = `http://127.0.0.1:${port}/api/contact`;

    try {
      // 1. Valid enquiry sanitizes < > and returns smsDelivered: true
      const okRes = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: ' <b>Ananya</b> ',
          email: 'ananya@example.com',
          subject: ' <script>Project</script> Inquiry ',
          message: 'Interested in collaborating <tag>.',
          website: '',
        }),
      });
      assert.equal(okRes.status, 200);
      const okJson = await okRes.json();
      assert.equal(okJson.success, true);
      assert.equal(okJson.smsDelivered, true);
      assert.equal(smsCallCount, 1);
      assert.equal(lastPayload.name, 'bAnanya/b');
      assert.equal(lastPayload.subject, 'scriptProject/script Inquiry');
      assert.ok(lastPayload.submittedAt);

      // 2. Identical duplicate submission within 60s returns 409 and does NOT trigger another SMS
      const dupRes = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: ' <b>Ananya</b> ',
          email: 'ananya@example.com',
          subject: ' <script>Project</script> Inquiry ',
          message: 'Interested in collaborating <tag>.',
          website: '',
        }),
      });
      assert.equal(dupRes.status, 409);
      const dupJson = await dupRes.json();
      assert.equal(dupJson.success, false);
      assert.equal(dupJson.smsDelivered, false);
      assert.equal(smsCallCount, 1);

      // 3. When SMS provider rejects, backend responds 502 with smsDelivered: false and no secret leak
      failNext = true;
      const failRes = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Vikram',
          email: 'vikram@example.com',
          subject: 'Another Enquiry',
          message: 'Please contact me.',
          website: '',
        }),
      });
      assert.equal(failRes.status, 502);
      const failJson = await failRes.json();
      assert.equal(failJson.success, false);
      assert.equal(failJson.smsDelivered, false);
      assert.equal(JSON.stringify(failJson).includes(TEST_AUTH_TOKEN), false);
    } finally {
      srv.close();
    }
  });
});
