import { useEffect, useMemo, useRef } from 'react';
import '../styles/chapter.css';

// Rewrite root-relative asset paths ("/images/x.png") to respect Vite's
// configured base path so images resolve correctly on GitHub Pages.
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

function rewriteAssetUrls(html) {
  if (!BASE) return html;
  return html
    .replace(/(src|href)="\/images\//g, `$1="${BASE}/images/`)
    .replace(/url\(\/images\//g, `url(${BASE}/images/`);
}

export default function ChapterView({ chapter }) {
  const contentRef = useRef(null);
  const html = useMemo(() => rewriteAssetUrls(chapter.html), [chapter.html]);

  useEffect(() => {
    // Scroll to top on chapter change
    window.scrollTo(0, 0);

    // Add lazy loading to all images
    if (contentRef.current) {
      const images = contentRef.current.querySelectorAll('img');
      images.forEach(img => {
        img.setAttribute('loading', 'lazy');
        img.style.maxWidth = '100%';
        img.style.height = 'auto';
      });
    }
  }, [chapter.id]);

  return (
    <article
      className="chapter-content"
      aria-label={chapter.title}
    >
      <div
        ref={contentRef}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </article>
  );
}
