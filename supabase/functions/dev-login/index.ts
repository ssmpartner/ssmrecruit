import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Whitelist of developer / admin emails allowed to bootstrap locally
// without going through the central SSO verification.
const DEV_EMAILS = new Set<string>([
  'bilel.chagra@ssmpartner.ch',
]);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { email, password, display_name, check_only } = await req.json();
    if (!email || (check_only !== true && !password)) {
      return new Response(JSON.stringify({ error: 'Email und Passwort erforderlich' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    if (!DEV_EMAILS.has(normalizedEmail)) {
      return new Response(JSON.stringify({ error: 'Dev-Login für diese Email nicht erlaubt' }), {
        status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (check_only !== true && String(password).length < 8) {
      return new Response(JSON.stringify({ error: 'Passwort zu kurz' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { auth: { autoRefreshToken: false, persistSession: false } },
    );

    // Search every page and fail closed if lookup fails; a missing first-page
    // match must never be mistaken for a missing account.
    let existing = false;
    for (let page = 1; ; page++) {
      const { data: list, error } = await supabase.auth.admin.listUsers({ page, perPage: 1000 });
      if (error) throw new Error('Kontoprüfung fehlgeschlagen');
      existing = list.users.some(u => u.email?.toLowerCase() === normalizedEmail);
      if (existing || list.users.length < 1000) break;
    }

    if (check_only === true) {
      return new Response(JSON.stringify({ exists: existing }), {
        status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Never touch existing accounts (no password reset via this function).
    if (existing) {
      return new Response(JSON.stringify({ error: 'User existiert bereits' }), {
        status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: created, error: createErr } = await supabase.auth.admin.createUser({
      email: normalizedEmail,
      password,
      email_confirm: true,
      user_metadata: { display_name: display_name || normalizedEmail },
    });
    if (createErr) {
      return new Response(JSON.stringify({ error: 'User konnte nicht erstellt werden: ' + createErr.message }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const userId: string | null = created.user?.id || null;

    if (userId) {
      await supabase.from('profiles').upsert({
        id: userId,
        display_name: display_name || normalizedEmail,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'id' });
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: 'Dev-Login Fehler: ' + (err?.message || 'unknown') }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
