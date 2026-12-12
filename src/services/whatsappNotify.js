import { supabase, isSupabaseConfigured } from './supabaseClient';

const RAW_SUPER_ADMIN_WHATSAPP =
  import.meta.env.VITE_SUPER_ADMIN_WHATSAPP || '917995779849';

export function normalizeWhatsAppPhone(rawPhone = RAW_SUPER_ADMIN_WHATSAPP) {
  const digits = String(rawPhone || '').replace(/[^\d]/g, '');
  if (!digits) return '917995779849';
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function buildSuperAdminWhatsAppUrl({
  phone = RAW_SUPER_ADMIN_WHATSAPP,
  requestType = 'approval_request',
  cityId = 'chowdepalle',
  section = '',
  submittedBy = '',
  summary = '',
}) {
  const cleanPhone = normalizeWhatsAppPhone(phone);
  const safeCity = String(cityId || 'chowdepalle').trim().toLowerCase() || 'chowdepalle';

  const lines = [
    `ManaCity Approval Alert (${safeCity.toUpperCase()})`,
    `Type: ${requestType}`,
    section ? `Section: ${section}` : null,
    submittedBy ? `By: ${submittedBy}` : null,
    summary ? `Details: ${summary}` : null,
    `Portal: https://manacity.vardhan.shop/?city=${encodeURIComponent(safeCity)}`,
  ]
    .filter(Boolean)
    .join('\n');

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(lines)}`;
}

export async function markApprovalRequestWhatsAppNotified({
  requestId = '',
  referenceId = '',
}) {
  if (!isSupabaseConfigured || !supabase) return false;
  if (!requestId && !referenceId) return false;

  try {
    let query = supabase
      .from('approval_requests')
      .update({ whatsapp_notified: true });

    if (requestId) {
      query = query.eq('id', requestId);
    } else {
      query = query.eq('reference_id', String(referenceId));
    }

    const { error } = await query;
    return !error;
  } catch {
    return false;
  }
}

export async function notifySuperAdminWhatsApp({
  requestType = 'approval_request',
  cityId = 'chowdepalle',
  section = '',
  submittedBy = '',
  summary = '',
  referenceId = '',
  requestId = '',
  payload = {},
}) {
  const cleanCity = String(cityId || 'chowdepalle').trim().toLowerCase() || 'chowdepalle';
  const cleanPhone = normalizeWhatsAppPhone(RAW_SUPER_ADMIN_WHATSAPP);
  const whatsappUrl = buildSuperAdminWhatsAppUrl({
    phone: cleanPhone,
    requestType,
    cityId: cleanCity,
    section,
    submittedBy,
    summary,
  });

  if (!isSupabaseConfigured || !supabase) {
    return { sent: false, whatsappUrl };
  }

  try {
    const { data, error } = await supabase.functions.invoke('send-whatsapp-alert', {
      body: {
        to: cleanPhone,
        requestType,
        cityId: cleanCity,
        section,
        submittedBy,
        summary,
        referenceId: String(referenceId || ''),
        whatsappUrl,
        payload,
      },
    });

    if (error) {
      return { sent: false, whatsappUrl, error: error.message };
    }

    const sent = Boolean(data?.ok);
    if (sent) {
      await markApprovalRequestWhatsAppNotified({ requestId, referenceId });
    }

    return { sent, whatsappUrl, data };
  } catch (err) {
    return { sent: false, whatsappUrl, error: err?.message || String(err) };
  }
}
