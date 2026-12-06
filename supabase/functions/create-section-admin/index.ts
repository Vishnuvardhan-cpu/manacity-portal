import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

    const authHeader = req.headers.get('Authorization') ?? '';
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: callerData, error: callerErr } = await userClient.auth.getUser();
    if (callerErr || !callerData?.user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const callerEmail = (callerData.user.email ?? '').toLowerCase();

    const { data: callerProfile } = await adminClient
      .from('profiles')
      .select('role, active')
      .or(`id.eq.${callerData.user.id},email.ilike.${callerEmail}`)
      .maybeSingle();

    if (!callerProfile || callerProfile.role !== 'super_admin' || callerProfile.active === false) {
      return new Response(
        JSON.stringify({ error: 'Only Super Admin can create section admins' }),
        {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const { name, email, password, assigned_section } = await req.json();
    const cleanEmail = String(email ?? '').trim().toLowerCase();
    const cleanName = String(name ?? '').trim();
    const cleanPassword = String(password ?? '');
    const cleanSection = String(assigned_section ?? 'wishes');

    if (!cleanEmail || !cleanPassword || cleanPassword.length < 6) {
      return new Response(
        JSON.stringify({ error: 'Email and password (min 6 characters) are required' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const { data: createdUser, error: createErr } = await adminClient.auth.admin.createUser({
      email: cleanEmail,
      password: cleanPassword,
      email_confirm: true,
    });

    if (createErr || !createdUser?.user) {
      return new Response(
        JSON.stringify({ error: createErr?.message || 'Failed to create auth user' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const newUserId = createdUser.user.id;
    const displayName = cleanName || cleanEmail.split('@')[0];

    const { error: profileErr } = await adminClient.from('profiles').upsert(
      {
        id: newUserId,
        email: cleanEmail,
        full_name: displayName,
        role: 'section_admin',
        assigned_section: cleanSection,
        active: true,
      },
      { onConflict: 'id' }
    );

    if (profileErr) {
      return new Response(JSON.stringify({ error: profileErr.message }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(
      JSON.stringify({
        id: newUserId,
        name: displayName,
        email: cleanEmail,
        role: 'section_admin',
        assigned_section: cleanSection,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message || 'Unexpected server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
