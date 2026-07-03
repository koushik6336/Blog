
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const BASE_URL = 'https://ajakcyberacademy.com';
const BUILD_DIR = path.join(__dirname, '../public'); // Vite public dir
const ENV_FILE = path.join(__dirname, '../.env');

// Read .env file manually
let envVars = {};
try {
    if (fs.existsSync(ENV_FILE)) {
        const envFileContent = fs.readFileSync(ENV_FILE, 'utf8');
        envVars = envFileContent.split('\n').reduce((acc, line) => {
            if (line.trim().startsWith('#')) return acc;
            const [key, value] = line.split('=');
            if (key && value) {
                acc[key.trim()] = value.trim();
            }
            return acc;
        }, {});
    }
} catch (error) {
    console.warn('Could not read .env file, relying on process.env');
}

const supabaseUrl = process.env.VITE_SUPABASE_URL || envVars.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || envVars.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Error: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are required.');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Helper to format date for sitemap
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

async function generateSitemap() {
    try {
        console.log('Fetching data from Supabase...');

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

        console.log(`Found ${posts.length} posts, ${categories.length} categories, ${tags.length} tags.`);

        // Start XML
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

        // Ensure public dir exists
        if (!fs.existsSync(BUILD_DIR)) {
            fs.mkdirSync(BUILD_DIR, { recursive: true });
        }

        // Write file
        const sitemapPath = path.join(BUILD_DIR, 'sitemap.xml');
        fs.writeFileSync(sitemapPath, sitemap);

        console.log(`Sitemap generated successfully at ${sitemapPath}`);

    } catch (error) {
        console.error('Error generating sitemap:', error);
        process.exit(1);
    }
}

generateSitemap();
