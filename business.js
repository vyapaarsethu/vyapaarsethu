
const supabaseClient = window.supabase.createClient(
  window.VYAAPAARSETHU_SUPABASE_URL,
  window.VYAAPAARSETHU_SUPABASE_KEY
);

const detailsBox = document.getElementById('businessDetails');

document.getElementById('year').textContent =
  new Date().getFullYear();

// GET BUSINESS SLUG
function getBusinessSlug() {
  const parts = window.location.pathname.split('/').filter(Boolean);

  if (parts[0] === 'business' && parts[1]) {
    return decodeURIComponent(parts[1]);
  }

  return new URLSearchParams(window.location.search).get('slug');
}

// SAFE HTML
function safeText(value) {
  return String(value || '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  })[char]);
}

// CREATE OR UPDATE META TAG
function setMeta(attribute, key, content) {
  let element = document.querySelector(
    `meta[${attribute}="${key}"]`
  );

  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }

  element.setAttribute('content', content || '');
}

// CANONICAL URL
function setCanonical(url) {
  let canonical = document.querySelector('link[rel="canonical"]');

  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }

  canonical.href = url;
}

// STRUCTURED DATA FOR GOOGLE
function addBusinessSchema(b, canonicalUrl, description, imageUrl) {

  const schema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": b.business_name,
    "url": canonicalUrl,
    "description": description,
    "image": imageUrl
  };

  if (b.phone) {
    schema.telephone = b.phone;
  }

  if (b.email) {
    schema.email = b.email;
  }

  if (b.address) {
    schema.address = b.address;
  }

  if (b.category) {
    schema.additionalType = b.category;
  }

  if (b.district) {
    schema.areaServed = {
      "@type": "AdministrativeArea",
      "name": b.district
    };
  }

  let script = document.getElementById('businessSchema');

  if (!script) {
    script = document.createElement('script');
    script.id = 'businessSchema';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }

  // Prevent HTML script injection
  script.textContent = JSON.stringify(schema)
    .replace(/</g, '\\u003c');
}

// DISPLAY BUSINESS
function displayBusiness(b) {

  const name = b.business_name || 'Business';
  const district = b.district || 'Kerala';
  const category = b.category || 'Business';

  const fallbackSlug = `${String(b.business_name || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'business'}-${String(b.id || '').slice(0, 8)}`;
  const businessSlug = (b.slug && b.slug.trim()) || fallbackSlug;
  const canonicalUrl =
    'https://vyapaarsethu.com/business/' +
    encodeURIComponent(businessSlug);

  const description = (
    b.description ||
    `${name} is a ${category} in ${district}, Kerala. Find contact details and business information on vyapaarsethu.`
  ).replace(/\s+/g, ' ').trim();

  const metaDescription =
    description.length > 160
      ? description.substring(0, 157) + '...'
      : description;

  const imageUrl = b.image_url
    ? new URL(b.image_url, window.location.origin).href
    : 'https://vyapaarsethu.com/logo.webp';

  // TITLE
  document.title =
    `${name} | ${category} in ${district} | vyapaarsethu`;

  // META DESCRIPTION
  setMeta('name', 'description', metaDescription);
  setMeta('name', 'robots', 'index, follow');

  // CANONICAL
  setCanonical(canonicalUrl);

  // OPEN GRAPH
  setMeta('property', 'og:type', 'business.business');
  setMeta('property', 'og:site_name', 'vyapaarsethu');
  setMeta('property', 'og:title', document.title);
  setMeta('property', 'og:description', metaDescription);
  setMeta('property', 'og:url', canonicalUrl);
  setMeta('property', 'og:image', imageUrl);

  // TWITTER
  setMeta('name', 'twitter:card', 'summary_large_image');
  setMeta('name', 'twitter:title', document.title);
  setMeta('name', 'twitter:description', metaDescription);
  setMeta('name', 'twitter:image', imageUrl);

  // LANGUAGE
  document.documentElement.lang = currentLanguage;

  // GOOGLE STRUCTURED DATA
  addBusinessSchema(b, canonicalUrl, metaDescription, imageUrl);

  // BUSINESS IMAGE
  const image = b.image_url
    ? `<img src="${safeText(imageUrl)}"
            alt="${safeText(name)} - ${safeText(category)} in ${safeText(district)}"
            loading="eager"
            fetchpriority="high">`
    : `<div class="no-image">🏪</div>`;

  // CONTACT BUTTONS
  const contacts = [];

  if (b.phone) {
    contacts.push(`
      <a class="business-call"
         href="tel:${safeText(b.phone.replace(/[^\d+]/g, ''))}">
        ☎ Call
      </a>
    `);
  }

  if (b.whatsapp) {
    contacts.push(`
      <a class="business-whatsapp"
         href="https://wa.me/${safeText(b.whatsapp.replace(/\D/g, ''))}"
         target="_blank"
         rel="noopener">
        WhatsApp
      </a>
    `);
  }

  if (b.email) {
    contacts.push(`
      <a class="business-email"
         href="https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(b.email)}"
         target="_blank"
         rel="noopener">
        ✉ Email
      </a>
    `);
  }

  // DISPLAY
  detailsBox.innerHTML = `
    <article class="business-details-card">

      <div class="business-details-image">
        ${image}
      </div>

      <div class="business-details-content">

        <h1>${safeText(name)}</h1>

        <div class="business-details-meta">
          ${safeText(category)}
          ${b.category && b.district ? ' · ' : ''}
          ${safeText(b.district)}
        </div>

        ${b.address ? `
          <div class="business-details-address">
            📍 ${safeText(b.address)}
          </div>
        ` : ''}

        ${b.description ? `
          <div class="business-details-description">
            ${safeText(b.description)}
          </div>
        ` : ''}

        <div class="business-details-contacts">
          ${contacts.join('')}
        </div>

      </div>
    </article>
  `;
}

// LOAD BUSINESS
async function loadBusiness() {

  const slug = getBusinessSlug();

  if (!slug) {
    showError('Business URL is invalid.');
    return;
  }

  try {

    const data = [];
    const pageSize = 1000;
    let from = 0;
    while (true) {
      const { data: page, error } = await supabaseClient
        .from('businesses')
        .select('id,slug,business_name,category,district,address,phone,whatsapp,email,description,image_url')
        .eq('is_active', true)
        .order('created_at', { ascending: true })
        .range(from, from + pageSize - 1);
      if (error || !page) {
        console.error('Business loading error:', error);
        showError('Business details could not be loaded.');
        return;
      }
      data.push(...page);
      if (page.length < pageSize) break;
      from += pageSize;
    }

    const slugFor = item => {
      const stored = (item.slug || '').trim();
      const fallback = `${String(item.business_name || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'business'}-${String(item.id || '').slice(0, 8)}`;
      return stored || fallback;
    };
    const business = data.find(item => slugFor(item) === slug);
    if (!business) {
      showError('Business not found or no longer available.');
      return;
    }
    displayBusiness(business);

  } catch (error) {

    console.error('Business error:', error);
    showError('Unable to load business details.');

  }
}

// ERROR
function showError(message) {

  document.title = 'Business Not Found | vyapaarsethu';

  setMeta('name', 'robots', 'noindex, follow');

  detailsBox.innerHTML = `
    <div class="business-error">
      <h2>🏪 Business Not Found</h2>
      <p>${safeText(message)}</p>
      <a href="/" class="business-back">
        Back to Homepage
      </a>
    </div>
  `;
}

// LANGUAGE
let currentLanguage = 'en';

function toggleLanguage() {

  currentLanguage =
    currentLanguage === 'en' ? 'ml' : 'en';

  const button = document.querySelector('.language');

  button.textContent =
    currentLanguage === 'en' ? 'മലയാളം' : 'English';

  document.documentElement.lang = currentLanguage;
}

// START
loadBusiness();
