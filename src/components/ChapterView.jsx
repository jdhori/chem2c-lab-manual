import { useEffect, useRef } from 'react';
import '../styles/chapter.css';

export default function ChapterView({ chapter }) {
  const contentRef = useRef(null);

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
        dangerouslySetInnerHTML={{ __html: chapter.html }}
      />
    </article>
  );
}
