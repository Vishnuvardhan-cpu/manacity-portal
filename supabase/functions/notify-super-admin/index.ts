import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';

interface WebhookPayload {
  type?: string;
  table?: string;
  schema?: string;
  record?: Record<string, unknown> | null;
  old_record?: Record<string, unknown> | null;
}

interface AlertSummary {
  kindLabel: string;
  city: string;
  section: string;
  actor: string;
  details: string;
  createdAt: string;
  textMessage: string;
}

function getString(val: unknown, fallback = ''): string {
  return typeof val === 'string' && val.trim() ? val.trim() : fallback;
}

function buildAlertSummary(payload: WebhookPayload): AlertSummary | null {
  const eventType = (payload.type || '').toUpperCase();
  const table = payload.table || '';
  const record = payload.record || {};

  if (eventType !== 'INSERT') {
    return null;
  }

  if (table === 'comments') {
    const status = getString(record.status, 'pending').toLowerCase();
    if (status && status !== 'pending') {
      return null;
    }

    const author = getString(record.author_name, 'Visitor');
    const message = getString(record.message, '');
    const section = getString(record.section, 'news');
    const city = getString(record.city_id, 'chowdepalle');
    const createdAt = getString(record.created_at, new Date().toISOString());

    return {
      kindLabel: 'New Comment Pending Approval',
      city,
      section,
      actor: author,
      details: message,
      createdAt,
      textMessage: [
        '🔔 *ManaCity: New Comment Pending Approval*',
        `• *City:* ${city}`,
        `• *Section:* ${section}`,
        `• *Author:* ${author}`,
        `• *Comment:* "${message}"`,
        `• *Time:* ${createdAt}`,
      ].join('\n'),
    };
  }

  if (table === 'pending_admin_changes') {
    const nestedPayload =
      record.payload && typeof record.payload === 'object'
        ? (record.payload as Record<string, unknown>)
        : {};

    const submitter = getString(record.submitted_by_name, 'Section Admin');
    const action = getString(record.action, 'update').toUpperCase();
    const section = getString(record.section, 'leaders');
    const city = getString(record.city_id || nestedPayload.city_id, 'chowdepalle');
    const title = getString(
      nestedPayload.title ||
        nestedPayload.name ||
        nestedPayload.vegetable_name ||
        nestedPayload.movie_name,
      section
    );
    const createdAt = getString(record.created_at, new Date().toISOString());
    const details = `${action} — ${title}`;

    return {
      kindLabel: 'Section Admin Submission',
      city,
      section,
      actor: submitter,
      details,
      createdAt,
      textMessage: [
        '🛡️ *ManaCity: Section Admin Submission*',
        `• *City:* ${city}`,
        `• *Section:* ${section}`,
        `• *Action:* ${action}`,
        `• *Submitted By:* ${submitter}`,
        `• *Item:* ${title}`,
        `• *Time:* ${createdAt}`,
      ].join('\n'),
    };
  }

  return null;
}

async function sendWhatsAppAlert(alert: AlertSummary): Promise<void> {
  const token = Deno.env.get('WHATSAPP_ACCESS_TOKEN');
  const phoneNumberId = Deno.env.get('WHATSAPP_PHONE_NUMBER_ID');
  const recipientPhone = Deno.env.get('SUPER_ADMIN_WHATSAPP_TO');
  const graphVersion = Deno.env.get('WHATSAPP_GRAPH_VERSION') || 'v27.0';
  const templateName = Deno.env.get('WHATSAPP_TEMPLATE_NAME') || '';
  const templateLang = Deno.env.get('WHATSAPP_TEMPLATE_LANG') || 'en';

  if (!token || !phoneNumberId || !recipientPhone) {
    throw new Error(
      'Missing required WhatsApp secrets: WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID, or SUPER_ADMIN_WHATSAPP_TO'
    );
  }

  const url = `https://graph.facebook.com/${graphVersion}/${phoneNumberId}/messages`;

  const body = templateName
    ? {
        messaging_product: 'whatsapp',
        to: recipientPhone,
        type: 'template',
        template: {
          name: templateName,
          language: { code: templateLang },
          components: [
            {
              type: 'body',
              parameters: [
                { type: 'text', text: alert.kindLabel },
                { type: 'text', text: `${alert.city} / ${alert.section}` },
                { type: 'text', text: alert.actor },
                { type: 'text', text: alert.details },
              ],
            },
          ],
        },
      }
    : {
        messaging_product: 'whatsapp',
        to: recipientPhone,
        type: 'text',
        text: {
          preview_url: false,
          body: alert.textMessage,
        },
      };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`WhatsApp Cloud API error (${response.status}): ${errorBody}`);
  }
}

serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const expectedSecret = Deno.env.get('WEBHOOK_SHARED_SECRET');
  if (expectedSecret) {
    const providedSecret =
      req.headers.get('x-webhook-secret') || req.headers.get('x-signature') || '';
    if (providedSecret !== expectedSecret) {
      return new Response(JSON.stringify({ error: 'Unauthorized webhook call' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }

  try {
    const payload = (await req.json()) as WebhookPayload;
    const alert = buildAlertSummary(payload);

    if (!alert) {
      return new Response(
        JSON.stringify({ ok: true, skipped: true, reason: 'Event or status does not require alert' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    await sendWhatsAppAlert(alert);

    return new Response(JSON.stringify({ ok: true, sent: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('notify-super-admin error:', message);
    return new Response(JSON.stringify({ ok: false, error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
