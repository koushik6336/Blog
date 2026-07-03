import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import nodemailer from "npm:nodemailer"

const SMTP_HOSTNAME = Deno.env.get('SMTP_HOSTNAME')
const SMTP_PORT = parseInt(Deno.env.get('SMTP_PORT') || '465')
const SMTP_USERNAME = Deno.env.get('SMTP_USERNAME')
const SMTP_PASSWORD = Deno.env.get('SMTP_PASSWORD')
const FROM_EMAIL = Deno.env.get('SMTP_FROM_EMAIL') || SMTP_USERNAME
const APP_URL = Deno.env.get('APP_URL')

async function generateUnsubscribeToken(email: string) {
    const secret = Deno.env.get('UNSUBSCRIBE_SECRET') || 'ajak-cyber-fallback-secret-2026';
    const expires = Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60); // 30 days
    const payload = btoa(JSON.stringify({ email, exp: expires }));

    const encoder = new TextEncoder();
    const data = encoder.encode(payload + secret);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const signature = hashArray.map(b => b.toString(16).padStart(2, '0')).join('').substring(0, 32);

    return `${payload}.${signature}`;
}

serve(async (req) => {
    console.log("Newsletter Function: Initialized");

    try {
        const payload = await req.json();
        const { record, old_record } = payload;

        // Trigger only on new publication
        const wasJustPublished = record.is_published === true && (!old_record || old_record.is_published === false);

        if (!wasJustPublished) {
            console.log("Skipping: Post not recently published.");
            return new Response(JSON.stringify({ message: 'No notification needed' }), { status: 200 });
        }

        const supabaseClient = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        );

        // Fetch category info if it exists
        let categoryName = "CYBERSECURITY";
        if (record.category_id) {
            const { data: categoryData } = await supabaseClient
                .from('categories')
                .select('name')
                .eq('id', record.category_id)
                .single();
            if (categoryData) categoryName = categoryData.name.toUpperCase();
        }

        // Fetch Other Popular Articles (excluding current one)
        const { data: otherPosts } = await supabaseClient
            .from('posts')
            .select('title, slug')
            .eq('is_published', true)
            .neq('id', record.id)
            .order('view_count', { ascending: false })
            .limit(3);

        console.log("Fetching active subscribers...");
        const { data: subscribers, error: subError } = await supabaseClient
            .from('newsletter_subscribers')
            .select('email')
            .eq('is_active', true);

        if (subError) throw subError;
        if (!subscribers || subscribers.length === 0) {
            console.log("No active subscribers found.");
            return new Response(JSON.stringify({ message: 'No active subscribers' }), { status: 200 });
        }

        console.log(`Setting up SMTP for ${SMTP_HOSTNAME}:${SMTP_PORT}...`);

        const transporter = nodemailer.createTransport({
            host: SMTP_HOSTNAME,
            port: SMTP_PORT,
            secure: SMTP_PORT === 465,
            auth: {
                user: SMTP_USERNAME,
                pass: SMTP_PASSWORD,
            },
            tls: {
                rejectUnauthorized: false
            }
        });

        const postTitle = record.title;
        const postUrl = `${APP_URL}/post/${record.slug}`;
        const readingTime = record.reading_time || 5;
        const formattedDate = new Date(record.published_at || new Date()).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });

        console.log("Starting bulk email delivery...");

        const sendResults = await Promise.all(subscribers.map(async (sub) => {
            const token = await generateUnsubscribeToken(sub.email);
            const unsubLink = `${APP_URL}/unsubscribe?email=${encodeURIComponent(sub.email)}&token=${token}`;
            const subscriberName = sub.email.split('@')[0].split(/[._-]/)[0];
            const personalizedName = subscriberName.charAt(0).toUpperCase() + subscriberName.slice(1);

            try {
                await transporter.sendMail({
                    from: `"Ajak Cyber Academy" <${FROM_EMAIL}>`,
                    to: sub.email,
                    subject: `🚀 New Article: ${postTitle}`,
                    html: `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>New Blog Post - Ajak Cyber Academy</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f5f5f5; line-height: 1.6; color: #333; }
        .email-container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
        .header { background: linear-gradient(135deg, #1a1f3a 0%, #2d3561 100%); padding: 30px 20px; text-align: center; border-bottom: 4px solid #ff4444; }
        .logo { font-size: 24px; font-weight: bold; color: #ffffff; margin-bottom: 10px; }
        .tagline { font-size: 12px; color: #b0b0b0; text-transform: uppercase; letter-spacing: 1px; }
        .content { padding: 40px 30px; }
        .greeting { font-size: 16px; margin-bottom: 25px; color: #333; }
        .article-section { background-color: #f9f9f9; border-left: 4px solid #ff4444; padding: 25px; margin: 30px 0; border-radius: 4px; }
        .article-category { display: inline-block; background-color: #ff4444; color: white; padding: 6px 12px; font-size: 11px; font-weight: bold; text-transform: uppercase; border-radius: 3px; margin-bottom: 15px; letter-spacing: 0.5px; }
        .article-title { font-size: 22px; font-weight: bold; color: #1a1f3a; margin-bottom: 15px; line-height: 1.4; }
        .article-meta { font-size: 12px; color: #888; margin-bottom: 15px; padding-bottom: 15px; border-bottom: 1px solid #e0e0e0; }
        .article-excerpt { font-size: 15px; color: #555; line-height: 1.8; margin-bottom: 20px; }
        .cta-button { display: inline-block; background-color: #ff4444; color: white; padding: 14px 32px; text-decoration: none; border-radius: 4px; font-weight: bold; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px; border: 2px solid #ff4444; }
        .divider { height: 2px; background-color: #e0e0e0; margin: 35px 0; }
        .featured-section { background-color: #f0f0f0; padding: 25px; border-radius: 4px; margin: 30px 0; }
        .featured-title { font-size: 16px; font-weight: bold; color: #1a1f3a; margin-bottom: 15px; }
        .featured-item { margin-bottom: 15px; padding-bottom: 15px; border-bottom: 1px solid #e0e0e0; }
        .featured-item:last-child { border-bottom: none; }
        .featured-item-title { font-weight: 600; color: #333; margin-bottom: 5px; font-size: 14px; }
        .featured-item-link { color: #ff4444; text-decoration: none; font-size: 13px; }
        .ps-section { background-color: #fff8f8; padding: 20px 25px; border-left: 3px solid #ff4444; margin: 30px 0; font-size: 14px; color: #555; }
        .ps-title { font-weight: bold; color: #1a1f3a; margin-bottom: 8px; }
        .footer { background-color: #1a1f3a; color: #b0b0b0; padding: 30px; text-align: center; font-size: 12px; border-top: 4px solid #ff4444; }
        .footer-content { margin-bottom: 20px; line-height: 1.8; }
        .footer-links { margin-bottom: 20px; }
        .footer-links a { color: #ff4444; text-decoration: none; margin: 0 15px; font-size: 12px; }
        .social-links { margin: 30px 0; }
        .social-links a { display: inline-block; margin: 0 10px; text-decoration: none; }
        .unsubscribe { color: #888; font-size: 11px; margin-top: 20px; padding-top: 20px; border-top: 1px solid #333; }
        .unsubscribe a { color: #ff4444; text-decoration: none; }
    </style>
</head>
<body>
    <div class="email-container">
        <div class="header">
            <div class="logo">
                <img 
                    src="https://ajakcyberacademy.com/wp-content/uploads/2026/01/Logo-Photoroom-1.png" 
                    alt="Logo" 
                    style="width: 48px; height: auto; vertical-align: middle; margin-right: 12px; display: inline-block;"
                >
                <span style="vertical-align: middle; display: inline-block;">AJAK CYBER ACADEMY</span>
            </div>
            <div class="tagline">E-Learning & Cyber Security</div>
        </div>
        <div class="content">
            <div class="greeting">
                Hi <strong>${personalizedName}</strong>,
            </div>
            <p style="font-size: 15px; color: #555; margin-bottom: 20px;">
                We just published a new article on our blog that we think you'll find valuable. Check it out below!
            </p>
            <div class="article-section">
                <div class="article-category">${categoryName}</div>
                <h2 class="article-title">${postTitle}</h2>
                <div class="article-meta">📅 ${readingTime} mins read • ${formattedDate}</div>
                <p class="article-excerpt">${record.excerpt || 'Read our latest insights into the world of cybersecurity.'}</p>
                <a href="${postUrl}" class="cta-button" style="color: #ffffff !important; text-decoration: none;">Read Full Article →</a>
            </div>
            <div class="divider"></div>
            ${otherPosts && otherPosts.length > 0 ? `
            <div class="featured-section">
                <div class="featured-title">📚 Other Popular Articles</div>
                ${otherPosts.map(p => `
                <div class="featured-item">
                    <div class="featured-item-title">${p.title}</div>
                    <a href="${APP_URL}/post/${p.slug}" class="featured-item-link">Read more →</a>
                </div>
                `).join('')}
            </div>
            ` : ''}
            <div class="ps-section">
                <div class="ps-title">💡 What topics should we cover next?</div>
                <p>Reply to this email with your cybersecurity questions or topics you'd like us to explore. Your feedback helps us create the content you need most.</p>
            </div>
        </div>
        <div class="footer">
            <div class="footer-content">
                <p style="margin-bottom: 15px;"><strong>Ajak Cyber Academy</strong><br>Your trusted source for cybersecurity research, insights & learning</p>
            </div>
            <div class="social-links">
                <a href="https://www.instagram.com/ajak_cybersecurity_official/">
                    <img src="https://img.icons8.com/ios-filled/50/ffffff/instagram-new.png" alt="Instagram" style="width: 24px; height: 24px; border: 0;">
                </a>
                <a href="https://x.com/AjakCyberacdemy">
                    <img src="https://img.icons8.com/ios-filled/50/ffffff/twitterx.png" alt="X" style="width: 24px; height: 24px; border: 0;">
                </a>
                <a href="https://www.linkedin.com/company/ajakcyberacademy/">
                    <img src="https://img.icons8.com/ios-filled/50/ffffff/linkedin.png" alt="LinkedIn" style="width: 24px; height: 24px; border: 0;">
                </a>
                <a href="https://www.youtube.com/@ajakcybersecurity23">
                    <img src="https://img.icons8.com/ios-filled/50/ffffff/youtube-play.png" alt="YouTube" style="width: 24px; height: 24px; border: 0;">
                </a>
                <a href="https://ajakcybersecurity.medium.com/">
                    <img src="https://img.icons8.com/ios-filled/50/ffffff/medium.png" alt="Medium" style="width: 24px; height: 24px; border: 0;">
                </a>
            </div>
            <div class="footer-links">
                <a href="https://ajakcyberacademy.com">Website</a>
                <a href="${APP_URL}">Blog</a>
                <a href="${APP_URL}/contact">Contact</a>
            </div>
            <div class="unsubscribe">
                <p>© 2026 Ajak Cyber Academy. All rights reserved.</p>
                <p><a href="${unsubLink}">Unsubscribe from this list</a></p>
            </div>
        </div>
    </div>
</body>
</html>
                    `,
                });
                return { email: sub.email, status: 'sent' };
            } catch (err) {
                console.error(`Email failed for ${sub.email}:`, err);
                return { email: sub.email, status: 'failed', error: err.message };
            }
        }));

        console.log("Newsletter delivery complete.");

        return new Response(JSON.stringify({
            success: true,
            results: sendResults
        }), { status: 200 });

    } catch (error) {
        console.error("Function Error:", error);
        return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }
})
