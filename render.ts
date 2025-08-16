import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

/**
 * Minimal renderer: Markdown → HTML and insert dumb-but-useful structure.
 * Replace with your GPT‑5 enhanced structuring and Gutenberg block output.
 */
export async function renderLayout(markdown: string) {
  // TODO: call GPT‑5 to: enforce H1/H2, lists, callouts, pull‑quotes, TOC, etc.
  const rawHtml = marked.parse(markdown, { mangle: false, headerIds: true });
  const clean = sanitizeHtml(rawHtml, { allowedTags: false, allowedAttributes: false });

  // Heuristic image plan (hero + 2 inline slots)
  const images = [
    { slot_id: 'hero', prompt: 'Article hero representing the main theme', path: '/tmp/hero.webp', alt: '', caption: '', ratio: '16:9', featured: true },
    { slot_id: 'sec-1', prompt: 'Inline visual illustrating section 1', path: '/tmp/inline1.webp', alt: '', caption: '', ratio: '3:2' },
    { slot_id: 'sec-2', prompt: 'Inline visual illustrating section 2', path: '/tmp/inline2.webp', alt: '', caption: '', ratio: '1:1' }
  ];

  // TODO: Replace with Gutenberg block HTML or block JSON instead of plain HTML
  const layout_html = `<!-- wp:group --><div class="wp-block-group">${clean}</div><!-- /wp:group -->`;

  return { layout_html, images };
}
