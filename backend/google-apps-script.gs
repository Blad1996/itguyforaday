/**
 * IT Guy For A Day — booking form mailer (Google Apps Script)
 *
 * Sends each website booking request FROM the Google account that deploys
 * this script (bladimir@zuluagamedia.com) TO info@itguyforaday.ca.
 * Reply-To is set to the visitor's email, so "Reply" answers the client.
 *
 * Setup (once):
 *  1. Signed in as bladimir@zuluagamedia.com, open https://script.google.com → New project.
 *  2. Replace the contents of Code.gs with this file and save.
 *  3. Deploy → New deployment → type "Web app".
 *       Execute as: Me (bladimir@zuluagamedia.com)
 *       Who has access: Anyone
 *  4. Authorize the permissions it asks for (send email as you).
 *  5. Copy the Web app URL (ends in /exec) and paste it into contact.html:
 *       <form id="booking-form" ... data-endpoint="PASTE_URL_HERE">
 *  If you edit this script later: Deploy → Manage deployments → Edit → Version: New version.
 */

const TO = 'info@itguyforaday.ca';
const SENDER_NAME = 'IT Guy For A Day Website';
// Company and "What is wrong?" are optional on the form.
const REQUIRED = ['name', 'email', 'phone', 'area', 'device_band', 'timing', 'consent'];

function doPost(e) {
  try {
    const p = (e && e.parameter) || {};

    // Honeypot: real visitors never fill this hidden field.
    if (String(p.website || '').trim()) return json_({ ok: true });

    const missing = REQUIRED.filter(k => !String(p[k] || '').trim());
    if (p.area === 'Other' && !String(p.area_other || '').trim()) missing.push('area_other');
    if (missing.length) return json_({ ok: false, error: 'missing', fields: missing });

    const email = String(p.email).trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json_({ ok: false, error: 'email' });

    // Basic flood protection: one request per email address per minute.
    const cache = CacheService.getScriptCache();
    const key = 'rl_' + email.toLowerCase();
    if (cache.get(key)) return json_({ ok: false, error: 'rate' });
    cache.put(key, '1', 60);

    const v = k => clip_(String(p[k] || '').trim(), k === 'message' ? 5000 : 300);
    const area = p.area === 'Other' ? 'Other: ' + v('area_other') : v('area');
    const received = Utilities.formatDate(new Date(), 'America/Toronto', 'yyyy-MM-dd HH:mm z');
    const rows = [
      ['Name', v('name')],
      ['Company', v('company') || '—'],
      ['Work email', v('email')],
      ['Phone', v('phone')],
      ['City or area', area],
      ['How many computers', v('device_band')],
      ['How soon', v('timing')],
      ['What is wrong', v('message') || '—'],
      ['Consent (Privacy, Terms, Biz Rescue Pro)', p.consent ? 'Yes' : 'No'],
      ['Source', v('source_site') || 'itguyforaday.ca'],
      ['Offer', v('entry_offer') || '—'],
      ['Received', received]
    ];

    const htmlBody =
      '<div style="font-family:Arial,sans-serif;color:#12263a;max-width:640px">' +
      '<h2 style="margin:0 0 12px;color:#c2410c">New booking request</h2>' +
      '<table cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%">' +
      rows.map(([k, val], i) =>
        '<tr style="background:' + (i % 2 ? '#ffffff' : '#f4f1ea') + '">' +
        '<td style="font-weight:bold;width:38%;vertical-align:top">' + esc_(k) + '</td>' +
        '<td style="white-space:pre-wrap">' + esc_(val) + '</td></tr>').join('') +
      '</table><p style="font-size:12px;color:#666;margin-top:16px">Reply to this email to answer the client directly.</p></div>';

    const textBody = rows.map(([k, val]) => k + ': ' + val).join('\n');

    MailApp.sendEmail({
      to: TO,
      subject: 'New booking request: ' + (v('company') || v('name')) + ' (' + area + ')',
      body: textBody,
      htmlBody: htmlBody,
      name: SENDER_NAME,
      replyTo: email
    });

    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server' });
  }
}

// Visiting the /exec URL in a browser shows this, so you can check the deployment is live.
function doGet() {
  return json_({ ok: true, service: 'itguyforaday-booking-form' });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function esc_(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function clip_(s, n) { return s.length > n ? s.slice(0, n) + '…' : s; }
