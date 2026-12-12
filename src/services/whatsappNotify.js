import { supabase, isSupabaseConfigured } from './supabaseClient';

const DEFAULT_SUPER_ADMIN_WHATSAPP =
  import.meta.env.VITE_SUPER_ADMIN_WHATSAPP || '919876543210';

export function buildSuperAdminWhatsAppUrl({
  phone = DEFAULT_SUPER_ADMIN_WHATSAPP,
  requestType = 'approval_request',
  cityId = 'chowdepalle',
  section = '',
  submittedBy = '',
  summary = '',
}) {
  const cleanPhone = String(phone || DEFAULT_SUPER_ADMIN_WHATSAPP).replace(/[^\d]/g, '');
  const lines = [
    `ManaCity Approval Alert (${String(cityId || 'chowdepalle').toUpperCase()})`,
    `Type: ${requestType}`,
    section ? `Section: ${section}` : null,
    submittedBy ? `By: ${submittedBy}` : null,
    summary ? `Details: ${summary}` : null,
    `Portal: https://manacity.vardhan.shop/?city=${encodeURIComponent(cityId || 'chowdepalle')}`,
  ]
    .filter(Boolean)
    .join('\n');

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(lines)}`;
}

export async function notifySuperAdminWhatsApp({
  requestType = 'approval_request',
  cityId = 'chowdepalle',
  section = '',
  submittedBy = '',
  summary = '',
  referenceId = '',
  payload = {},
}) {
  const cleanCity = (cityId || 'chowdepalle').trim().toLowerCase();
  const whatsappUrl = buildSuperAdminWhatsAppUrl({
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
        to: String(DEFAULT_SUPER_ADMIN_WHATSAPP).replace(/[^\d]/g, ''),
        requestType,
        cityId: cleanCity,
        section,
        submittedBy,
        summary,
        referenceId: String(referenceId || ''),
        payload,
      },
    });

    if (error) {
      return { sent: false, whatsappUrl, error: error.message };
    }

    return { sent: Boolean(data?.ok), whatsappUrl, data };
  } catch (err) {
    return { sent: false, whatsappUrl, error: err?.message || String(err) };
  }
}
