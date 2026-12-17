'use strict';

const list = (value) => (Array.isArray(value) ? value : [value]);

/** Надсилає листи через HTTPS API Resend: SMTP-порти на App Platform закриті. */
const createMailer = ({ apiKey, apiUrl, from, log }) => ({
  async send({ to, replyTo, subject, text, html, attachments }) {
    if (!apiKey) {
      log.warn(`RESEND_API_KEY is not set, mail is only logged: ${subject}`);
      return;
    }

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: list(to), reply_to: replyTo, subject, text, html, attachments }),
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      throw new Error(`Mail service answered ${response.status}: ${(await response.text()).slice(0, 300)}`);
    }
  },
});

module.exports = { createMailer };
