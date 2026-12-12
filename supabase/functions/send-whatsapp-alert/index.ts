import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

serve(async (req) => {
  try {
    const { to, citySlug, requestType, sectionName, submittedBy, summary } = await req.json();
    const token = Deno.env.get('WHATSAPP_TOKEN');
    const phoneId = Deno.env.get('WHATSAPP_PHONE_NUMBER_ID');

    if (!token || !phoneId) {
      return new Response(JSON.stringify({ skipped: true, reason: 'Missing WhatsApp secrets' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const bodyText =
      `ManaCity Approval Request\n` +
      `City: ${citySlug}\n` +
      `Type: ${requestType}\n` +
      (sectionName ? `Section: ${sectionName}\n` : '') +
      (submittedBy ? `By: ${submittedBy}\n` : '') +
      `Details: ${summary}`;

    const res = await fetch(`https://graph.facebook.com/v20.0/${phoneId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to,
        type: 'text',
        text: { body: bodyText },
      }),
    });

    const data = await res.json();
    return new Response(JSON.stringify({ ok: res.ok, data }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
