
exports.handler = async function () {
  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Supabase environment variables missing');
    }

    const response = await fetch(
      `${supabaseUrl}/rest/v1/businesses?select=slug&is_active=eq.true`,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`
        }
      }
    );

    if (!response.ok) {
      throw new Error('Unable to fetch businesses');
    }

    const businesses = await response.json();

    const fixedUrls = [
      'https://vyapaarsethu.com/',
      'https://vyapaarsethu.com/about.html',
      'https://vyapaarsethu.com/contact.html',
      'https://vyapaarsethu.com/terms.html',
      'https://vyapaarsethu.com/privacy.html',
      'https://vyapaarsethu.com/help.htm'
    ];

    const businessUrls = businesses
      .filter(b => b.slug)
      .map(b =>
        'https://vyapaarsethu.com/business/' +
        encodeURIComponent(b.slug)
      );

    const allUrls = [...fixedUrls, ...businessUrls];

    const xmlEscape = value => String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');

    const urls = allUrls.map(url => `
  <url>
    <loc>${xmlEscape(url)}</loc>
  </url>`).join('');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=300'
      },
      body: xml
    };

  } catch (error) {
    console.error(error);

    return {
      statusCode: 500,
      body: 'Sitemap generation failed'
    };
  }
};
