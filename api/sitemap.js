
import { createClient } from '@supabase/supabase-js';

// Configuration
const BASE_URL = 'https://ajakcyberacademy.com';

export default async function handler(req, res) {
    try {
        const supabaseUrl = process.env.VITE_SUPABASE_URL;
        const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

        if (!supabaseUrl || !supabaseKey) {
            throw new Error('Missing Supabase environment variables');
        }

        const supabase = createClient(supabaseUrl, supabaseKey);

        // Fetch Posts
        const { data: posts, error: postsError } = await supabase
            .from('posts')
            .select('slug, updated_at, published_at')
            .eq('is_published', true);

        if (postsError) throw postsError;

        // Fetch Categories
        const { data: categories, error: catsError } = await supabase
            .from('categories')
            .select('slug');

        if (catsError) throw catsError;

        // Fetch Tags
        const { data: tags, error: tagsError } = await supabase
            .from('tags')
            .select('slug');

        if (tagsError) throw tagsError;

        // Helper to format date
        const formatDate = (date) => {
            if (!date) return new Date().toISOString();
            return new Date(date).toISOString();
        };

        // Static routes
        const staticRoutes = [
            { url: '/', priority: '1.0', changefreq: 'daily' },
            { url: '/blog', priority: '0.8', changefreq: 'daily' },
            { url: '/about', priority: '0.5', changefreq: 'monthly' },
            { url: '/contact', priority: '0.5', changefreq: 'monthly' },
            { url: '/privacy', priority: '0.3', changefreq: 'yearly' },
            { url: '/terms', priority: '0.3', changefreq: 'yearly' },
        ];

        // Build XML
        let sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
`;

        // Add Static Routes
        staticRoutes.forEach(route => {
            sitemap += `  <url>
    <loc>${BASE_URL}${route.url}</loc>
    <lastmod>${formatDate(new Date())}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>
`;
        });

        // Add Posts
        posts.forEach(post => {
            sitemap += `  <url>
    <loc>${BASE_URL}/post/${post.slug}</loc>
    <lastmod>${formatDate(post.updated_at || post.published_at)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
`;
        });

        // Add Categories
        categories.forEach(cat => {
            sitemap += `  <url>
    <loc>${BASE_URL}/category/${cat.slug}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
  </url>
`;
        });

        // Add Tags
        tags.forEach(tag => {
            sitemap += `  <url>
    <loc>${BASE_URL}/tag/${tag.slug}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.4</priority>
  </url>
`;
        });

        sitemap += `</urlset>`;

        // Send response
        res.setHeader('Content-Type', 'text/xml');
        // Cache for 1 hour (3600 seconds)
        res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate');
        res.status(200).send(sitemap);

    } catch (error) {
        console.error('Error generating sitemap:', error);
        res.status(500).send('Internal Server Error');
    }
}
