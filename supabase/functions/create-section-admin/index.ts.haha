import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      return new Response(
        JSON.stringify({ error: 'Missing Supabase environment variables in Edge Function' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const authHeader = req.headers.get('Authorization') ?? '';
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: callerData, error: callerErr } = await userClient.auth.getUser();
    if (callerErr || !callerData?.user) {
      return new Response(
        JSON.stringify({ error: callerErr?.message || 'Unauthorized caller' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const callerEmail = (callerData.user.email ?? '').trim().toLowerCase();

    const { data: callerProfile, error: callerProfErr } = await adminClient
      .from('profiles')
      .select('role, active')
      .or(`id.eq.${callerData.user.id},email.ilike.${callerEmail}`)
      .maybeSingle();

    if (callerProfErr) {
      return new Response(
        JSON.stringify({ error: `Caller profile lookup failed: ${callerProfErr.message}` }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!callerProfile || callerProfile.role !== 'super_admin' || callerProfile.active === false) {
      return new Response(
        JSON.stringify({ error: 'Only an active Super Admin can create section admins' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = await req.json().catch(() => ({}));
    const cleanEmail = String(body?.email ?? '').trim().toLowerCase();
    const cleanName = String(body?.name ?? '').trim();
    const cleanPassword = String(body?.password ?? '');
    const cleanSection = String(body?.assigned_section ?? 'wishes').trim();

    if (!cleanEmail || !cleanPassword || cleanPassword.length < 6) {
      return new Response(
        JSON.stringify({ error: 'Valid email and password (min 6 chars) are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const displayName = cleanName || cleanEmail.split('@')[0];

    const { data: createdUser, error: createErr } = await adminClient.auth.admin.createUser({
      email: cleanEmail,
      password: cleanPassword,
      email_confirm: true,
    });

    if (createErr || !createdUser?.user) {
      return new Response(
        JSON.stringify({ error: createErr?.message || 'Auth createUser failed' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const newUserId = createdUser.user.id;

    const { data: existingProfile } = await adminClient
      .from('profiles')
      .select('id')
      .ilike('email', cleanEmail)
      .maybeSingle();

    const targetId = existingProfile?.id || newUserId;

    const { error: profileErr } = await adminClient.from('profiles').upsert(
      {
        id: targetId,
        email: cleanEmail,
        full_name: displayName,
        role: 'section_admin',
        assigned_section: cleanSection,
        active: true,
      },
      { onConflict: 'id' }
    );

    if (profileErr) {
      return new Response(
        JSON.stringify({ error: `Profile save failed: ${profileErr.message}` }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        id: targetId,
        name: displayName,
        email: cleanEmail,
        role: 'section_admin',
        assigned_section: cleanSection,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
