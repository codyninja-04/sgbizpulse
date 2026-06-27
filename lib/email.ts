// Thin Resend wrapper over fetch, so we do not pull in another SDK just to
// send one templated email a week. Returns true on success, false on failure,
// and never throws, because a failed email should not fail a brief run.

interface SendBriefArgs {
  to: string;
  workspaceName: string;
  weekLabel: string;
  briefHtml: string;
  appUrl: string;
}

export async function sendBriefEmail({
  to,
  workspaceName,
  weekLabel,
  briefHtml,
  appUrl,
}: SendBriefArgs): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM || 'SGBizPulse <brief@sgbizpulse.com>';
  if (!apiKey) {
    console.warn('RESEND_API_KEY not set, skipping brief email');
    return false;
  }

  const html = `
    <div style="font-family:-apple-system,Segoe UI,Roboto,sans-serif;max-width:560px;margin:0 auto;color:#0f172a">
      <p style="font-size:13px;color:#64748b;margin:0 0 4px">${workspaceName} — week of ${weekLabel}</p>
      <h1 style="font-size:20px;margin:0 0 16px">Your weekly market brief</h1>
      <div style="font-size:15px;line-height:1.6">${briefHtml}</div>
      <p style="margin-top:28px">
        <a href="${appUrl}/brief" style="background:#0f172a;color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none;font-size:14px">Open the dashboard</a>
      </p>
    </div>`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to,
        subject: `Market brief: ${workspaceName}, week of ${weekLabel}`,
        html,
      }),
    });
    if (!res.ok) {
      console.error('Resend send failed:', res.status, await res.text());
      return false;
    }
    return true;
  } catch (err) {
    console.error('Resend send threw:', err);
    return false;
  }
}
