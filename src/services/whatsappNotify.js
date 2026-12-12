import { supabase, isSupabaseConfigured } from './supabaseClient';

const SUPER_ADMIN_WHATSAPP = import.meta.env.VITE_SUPER_ADMIN_WHATSAPP || '919876543210';

/**
 * Logs an approval request in Supabase and triggers automatic WhatsApp notification
 * via Supabase Edge Function ('send-whatsapp-alert') if deployed.
 */
export async function notifySuperAdminApproval({
  requestType,
  citySlug = 'chowdepalle',
  sectionName = '',
  referenceId = '',
  submittedBy = '',
  summary,
  payload = {},
}) {
  if (!isSupabaseConfigured || !supabase) return { ok: false };

  const { data: reqRow, error: insertError } = await supabase
    .from('approval_requests')
    .insert([
      {
        request_type: requestType,
        city_slug: citySlug,
        section_name: sectionName,
        reference_id: String(referenceId || ''),
        submitted_by: submittedBy,
        summary,
        payload,
        status: 'pending',
      },
    ])
    .select()
    .single();

  if (insertError) {
    console.error('Approval request insert error:', insertError);
    return { ok: false, error: insertError };
  }

  // Trigger Supabase Edge Function for automatic WhatsApp message delivery
  try {
    await supabase.functions.invoke('send-whatsapp-alert', {
      body: {
        to: SUPER_ADMIN_WHATSAPP,
        requestId: reqRow.id,
        requestType,
        citySlug,
        sectionName,
        submittedBy,
        summary,
      },
    });
  } catch (err) {
    // Edge function optional; queue row is saved in approval_requests
    console.warn('WhatsApp edge function not invoked:', err?.message);
  }

  const messageText = [
    `ManaCity Approval Needed (${citySlug.toUpperCase()})`,
    `Type: ${requestType}`,
    sectionName ? `Section: ${sectionName}` : null,
    submittedBy ? `From: ${submittedBy}` : null,
    `Details: ${summary}`,
    `Review: https://manacity.vardhan.shop/?city=${encodeURIComponent(citySlug)}&admin=1`,
  ]
    .filter(Boolean)
    .join('\n');

  const whatsappUrl = `https://wa.me/${SUPER_ADMIN_WHATSAPP}?text=${encodeURIComponent(messageText)}`;

  return { ok: true, request: reqRow, whatsappUrl };
}
