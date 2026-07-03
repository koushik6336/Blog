import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

async function verifyToken(token: string) {
    const secret = Deno.env.get('UNSUBSCRIBE_SECRET') || 'ajak-cyber-fallback-secret-2026';
    const parts = token.split('.');
    if (parts.length !== 2) return null;

    const [payloadBase64, providedSignature] = parts;

    // 1. Verify Signature
    const encoder = new TextEncoder();
    const data = encoder.encode(payloadBase64 + secret);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const expectedSignature = hashArray.map(b => b.toString(16).padStart(2, '0')).join('').substring(0, 32);

    if (providedSignature !== expectedSignature) return null;

    // 2. Decode Payload
    try {
        const payload = JSON.parse(atob(payloadBase64));
        const { email, exp } = payload;

        // 3. Check Expiration
        if (Math.floor(Date.now() / 1000) > exp) {
            console.error("Token expired");
            return null;
        }

        return email;
    } catch (e) {
        return null;
    }
}

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        if (req.method !== 'POST') {
            return new Response(JSON.stringify({ error: 'Method not allowed' }), {
                status: 405,
                headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            });
        }

        const { token } = await req.json();

        if (!token) {
            return new Response(JSON.stringify({ error: 'Token is required' }), {
                status: 400,
                headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            });
        }

        const email = await verifyToken(token);
        if (!email) {
            return new Response(JSON.stringify({ error: 'Invalid or expired token' }), {
                status: 401,
                headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            });
        }

        const supabaseClient = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        );

        // 1. Update subscriber status
        const { error: updateError } = await supabaseClient
            .from('newsletter_subscribers')
            .update({
                is_active: false,
                unsubscribed_at: new Date().toISOString()
            } as any)
            .eq('email', email);

        if (updateError) throw updateError;

        // 2. Log unsubscription for auditing
        const userAgent = req.headers.get('user-agent');
        const xForwardedFor = req.headers.get('x-forwarded-for');
        const ipAddress = xForwardedFor ? xForwardedFor.split(',')[0] : null;

        await supabaseClient
            .from('unsubscription_logs')
            .insert({
                email,
                user_agent: userAgent,
                ip_address: ipAddress,
            } as any);

        return new Response(JSON.stringify({ success: true, message: 'Unsubscribed successfully' }), {
            status: 200,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
})
