import sanitizeHtml from 'sanitize-html';

import { looksLikeBlogHtml, plainTextToBlogHtml } from '@/lib/blog';

// Nettoyage côté serveur sans jsdom (isomorphic-dompurify faisait planter
// les pages /blog sur Netlify au chargement du module).
export function renderBlogContentHtml(content: string): string {
  if (!content.trim()) return '';
  const html = looksLikeBlogHtml(content) ? content : plainTextToBlogHtml(content);
  return sanitizeHtml(html, {
    allowedTags: [
      'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'h2', 'h3',
      'ul', 'ol', 'li', 'a', 'img', 'span', 'blockquote', 'div',
    ],
    allowedAttributes: {
      '*': ['title', 'style', 'class'],
      a: ['href', 'target', 'rel'],
      img: ['src', 'alt'],
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesByTag: { img: ['http', 'https', 'data'] },
  });
}
