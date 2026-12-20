import { useEffect } from 'react';
import { getSiteOrigin } from '../utils/site';

const DEFAULT_IMAGE_PATH = '/assets/images/logo.png';

function upsertMeta(selector, attrName, attrValue, content) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export default function SeoHead({
  title,
  description,
  path = '/',
  type = 'website',
  imagePath = DEFAULT_IMAGE_PATH,
  structuredData = null,
}) {
  useEffect(() => {
    const origin = getSiteOrigin();
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    const canonicalUrl = origin ? `${origin}${normalizedPath}` : normalizedPath;
    const imageUrl = origin
      ? `${origin}${imagePath.startsWith('/') ? imagePath : `/${imagePath}`}`
      : imagePath;

    document.title = title;

    upsertMeta('meta[name="description"]', 'name', 'description', description);
    upsertLink('canonical', canonicalUrl);

    // Open Graph
    upsertMeta('meta[property="og:type"]', 'property', 'og:type', type);
    upsertMeta('meta[property="og:site_name"]', 'property', 'og:site_name', 'Mahika Mangaonkar Portfolio');
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', title);
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', description);
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    upsertMeta('meta[property="og:image"]', 'property', 'og:image', imageUrl);

    // Twitter / X
    upsertMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    upsertMeta('meta[name="twitter:image"]', 'name', 'twitter:image', imageUrl);

    // JSON-LD Structured Data
    const scriptId = 'portfolio-structured-data';
    let jsonLdScript = document.getElementById(scriptId);
    if (structuredData) {
      if (!jsonLdScript) {
        jsonLdScript = document.createElement('script');
        jsonLdScript.id = scriptId;
        jsonLdScript.type = 'application/ld+json';
        document.head.appendChild(jsonLdScript);
      }
      jsonLdScript.textContent = JSON.stringify(structuredData);
    } else if (jsonLdScript) {
      jsonLdScript.remove();
    }
  }, [title, description, path, type, imagePath, structuredData]);

  return null;
}
