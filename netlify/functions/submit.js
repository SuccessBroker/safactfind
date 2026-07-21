
const { Resend } = require('resend');
const resend = new Resend(process.env.RESEND_API_KEY);
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }
  let data;
  try {
    data = JSON.parse(event.body);
  } catch (e) {
    return { statusCode: 400, body: 'Invalid JSON' };
  }
  const {
    name, company, email, businessSize,
    totalScore, scoreBreakdown, detailedAnswers,
    viewUrl, vision, challenges, other,
    referred, referrerName
  } = data;
  const scoreRows = (detailedAnswers || '').split('\n\n').map(section => {
    const lines = section.split('\n');
    const heading = lines[0];
    const items = lines.slice(1).map(l => {
      const checked = l.trim().startsWith('✓');
      const text = l.replace(/^\s*[✓✗]\s+/, '').trim();
      return `<tr>
        <td style="padding:6px 10px;font-size:13px;color:${checked ? '#1a1a1a' : '#888888'};border-bottom:1px solid #f0f0f0;">
          <span style="display:inline-block;width:18px;height:18px;border-radius:50%;background:${checked ? '#1a1a1a' : '#e8e8e8'};text-align:center;line-height:18px;font-size:10px;color:${checked ? '#fff' : '#aaa'};margin-right:8px;vertical-align:middle;">${checked ? '✓' : '✗'}</span>
          ${text}
        </td>
      </tr>`;
    }).join('');
    return `
      <tr><td style="padding:14px 10px 6px;font-size:13px;font-weight:700;color:#FF4DB8;text-transform:uppercase;letter-spacing:1px;">${heading}</td></tr>
      ${items}
    `;
  }).join('');
  const emailHtml = (isClient) => `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#f7f7f7;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f7f7f7;padding:32px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
        <tr>
          <td style="background:#1a1a1a;border-radius:12px 12px 0 0;padding:24px 32px;">
            <span style="font-size:18px;font-weight:800;color:#ffffff;letter-spacing:-0.5px;">Success &amp; Adviser</span>
            <span style="float:right;font-size:11px;font-weight:500;color:#FF4DB8;letter-spacing:1.5px;text-transform:uppercase;line-height:28px;">Business Fact Find</span>
          </td>
        </tr>
        <tr>
          <td style="background:#FF4DB8;padding:28px 32px;">
            <p style="margin:0;font-size:22px;font-weight:800;color:#ffffff;">${isClient ? `Here are your results, ${name}` : `New Fact Find — ${name}`}</p>
            <p style="margin:8px 0 0;font-size:14px;color:rgba(255,255,255,0.85);">${company}${businessSize ? ' · ' + businessSize + ' settlements' : ''}</p>
          </td>
        </tr>
        <tr>
          <td style="background:#ffffff;padding:28px 32px;border-bottom:1px solid #f0f0f0;">
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td>
                  <p style="margin:0 0 4px;font-size:12px;font-weight:500;text-transform:uppercase;letter-spacing:1.5px;color:#888888;">Total Score</p>
                  <p style="margin:0;font-size:36px;font-weight:800;color:#1a1a1a;">${totalScore} <span style="font-size:20px;color:#888;font-weight:400;">/ 35</span>
                </td>
                <td align="right" valign="middle">
                  <a href="${viewUrl}" style="display:inline-block;background:#FF4DB8;color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;padding:12px 24px;border-radius:100px;">View Full Results →</a>
                </td>
              </tr>
            </table>
            <p style="margin:16px 0 0;font-size:13px;color:#888888;">${scoreBreakdown}</p>
          </td>
        </tr>
        <tr>
          <td style="background:#ffffff;padding:0 32px 24px;">
            <p style="margin:0;padding:20px 0 8px;font-size:12px;font-weight:500;text-transform:uppercase;letter-spacing:1.5px;color:#888888;">Detailed Answers</p>
            <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e8e8e8;border-radius:8px;overflow:hidden;">
              ${scoreRows}
            </table>
          </td>
        </tr>
        ${vision || challenges || other ? `
        <tr>
          <td style="background:#ffffff;padding:0 32px 28px;border-top:1px solid #f0f0f0;">
            ${vision ? `<p style="margin:20px 0 4px;font-size:12px;font-weight:700;color:#1a1a1a;">3 Year Vision</p><p style="margin:0;font-size:14px;color:#444444;line-height:1.6;">${vision}</p>` : ''}
            ${challenges ? `<p style="margin:16px 0 4px;font-size:12px;font-weight:700;color:#1a1a1a;">Challenges &amp; Risks</p><p style="margin:0;font-size:14px;color:#444444;line-height:1.6;">${challenges}</p>` : ''}
            ${other ? `<p style="margin:16px 0 4px;font-size:12px;font-weight:700;color:#1a1a1a;">Other Notes</p><p style="margin:0;font-size:14px;color:#444444;line-height:1.6;">${other}</p>` : ''}
          </td>
        </tr>
        ` : ''}
        ${referred ? `
        <tr>
          <td style="background:#ffffff;padding:0 32px 28px;border-top:1px solid #f0f0f0;">
            <p style="margin:20px 0 4px;font-size:12px;font-weight:700;color:#1a1a1a;">Referral</p>
            <p style="margin:0;font-size:14px;color:#444444;line-height:1.6;">${referred}${referrerName ? ' — referred by ' + referrerName : ''}</p>
          </td>
        </tr>
        ` : ''}
        <tr>
          <td style="background:#1a1a1a;border-radius:0 0 12px 12px;padding:20px 32px;text-align:center;">
            <p style="margin:0;font-size:12px;color:rgba(255,255,255,0.4);">
              <strong style="color:rgba(255,255,255,0.7);">Success &amp; Adviser</strong> &mdash; Built by advisers, for advisers.
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>
  `;
  try {
    await resend.emails.send({
      from: 'hello@successandbroker.com.au',
      to: 'hello@successandbroker.com.au',
      subject: `S&A Fact Find — ${name}${company ? ' | ' + company : ''} — ${totalScore}/35`,
      html: emailHtml(false)
    });
    if (email) {
      await resend.emails.send({
        from: 'hello@successandbroker.com.au',
        to: email,
        subject: `Your S&A Business Fact Find Results — ${totalScore}/35`,
        html: emailHtml(true)
      });
    }
    return { statusCode: 200, body: JSON.stringify({ ok: true }) };
  } catch (err) {
    console.error('Email send error:', err);
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
