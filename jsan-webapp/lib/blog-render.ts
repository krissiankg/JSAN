import sanitizeHtml from 'sanitize-html';

import { looksLikeBlogHtml, plainTextToBlogHtml } from '@/lib/blog';

// Nettoyage côté serveur sans jsdom : remplace isomorphic-dompurify, retiré
// pour les erreurs 500 observées sur les pages /blog.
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
    // Seuls les styles produits par l'éditeur (alignement, couleur du texte).
    allowedStyles: {
      '*': {
        'text-align': [/^(left|right|center|justify)$/],
        color: [/^#[0-9a-f]{3,8}$/i, /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(,\s*(0|1|0?\.\d+)\s*)?\)$/i],
      },
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesByTag: { img: ['http', 'https', 'data'] },
  });
}
