import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function jsonResponse(payload: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { status: 200, headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: `Method ${req.method} not allowed` }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      return jsonResponse(
        { error: 'Missing SUPABASE_URL, SUPABASE_ANON_KEY, or SUPABASE_SERVICE_ROLE_KEY' },
        500
      );
    }

    const authHeader = req.headers.get('Authorization') ?? '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();

    if (!token) {
      return jsonResponse({ error: 'Missing Authorization Bearer token' }, 401);
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: callerData, error: callerErr } = await adminClient.auth.getUser(token);
    if (callerErr || !callerData?.user) {
      return jsonResponse(
        { error: callerErr?.message || 'Invalid or expired session token' },
        401
      );
    }

    const callerEmail = (callerData.user.email ?? '').trim().toLowerCase();

    const { data: callerProfile, error: callerProfErr } = await adminClient
      .from('profiles')
      .select('role, active, email')
      .or(`id.eq.${callerData.user.id},email.ilike.${callerEmail}`)
      .maybeSingle();

    if (callerProfErr) {
      return jsonResponse(
        { error: `Caller profile lookup failed: ${callerProfErr.message}` },
        400
      );
    }

    if (!callerProfile || callerProfile.role !== 'super_admin' || callerProfile.active === false) {
      return jsonResponse(
        { error: 'Only an active Super Admin can create section admins' },
        403
      );
    }

    let rawBody: Record<string, unknown> = {};
    try {
      rawBody = await req.json();
    } catch {
      return jsonResponse({ error: 'Invalid JSON request body' }, 400);
    }

    const cleanEmail = String(rawBody?.email ?? '').trim().toLowerCase();
    const cleanName = String(rawBody?.name ?? rawBody?.full_name ?? '').trim();
    const cleanPassword = String(rawBody?.password ?? '');
    const cleanSection = String(
      rawBody?.assigned_section ?? rawBody?.section ?? 'wishes'
    ).trim();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      return jsonResponse({ error: 'Please enter a valid email address' }, 400);
    }

    if (!cleanPassword || cleanPassword.length < 6) {
      return jsonResponse({ error: 'Password must be at least 6 characters' }, 400);
    }

    const displayName = cleanName || cleanEmail.split('@')[0];

    const { data: createdUser, error: createErr } = await adminClient.auth.admin.createUser({
      email: cleanEmail,
      password: cleanPassword,
      email_confirm: true,
      user_metadata: {
        full_name: displayName,
        role: 'section_admin',
        assigned_section: cleanSection,
      },
    });

    if (createErr || !createdUser?.user) {
      return jsonResponse(
        {
          error: createErr?.message || 'Failed to create auth user',
          code: createErr?.code ?? 'auth_create_failed',
        },
        400
      );
    }

    const newUserId = createdUser.user.id;

    // Clean up any stale profile row holding this email so id matches auth.users.id
    await adminClient.from('profiles').delete().ilike('email', cleanEmail);

    const { data: savedProfile, error: profileErr } = await adminClient
      .from('profiles')
      .upsert(
        {
          id: newUserId,
          email: cleanEmail,
          full_name: displayName,
          role: 'section_admin',
          assigned_section: cleanSection,
          active: true,
        },
        { onConflict: 'id' }
      )
      .select('id, email, full_name, role, assigned_section, active')
      .single();

    if (profileErr || !savedProfile) {
      await adminClient.auth.admin.deleteUser(newUserId);
      return jsonResponse(
        { error: `Profile save failed: ${profileErr?.message || 'Unknown error'}` },
        400
      );
    }

    return jsonResponse(
      {
        id: savedProfile.id,
        name: savedProfile.full_name,
        email: savedProfile.email,
        role: savedProfile.role,
        assigned_section: savedProfile.assigned_section,
        active: savedProfile.active,
      },
      200
    );
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Unexpected Edge Function error' },
      500
    );
  }
});
