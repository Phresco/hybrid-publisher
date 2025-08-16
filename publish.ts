import { Router } from 'express';
import { renderLayout } from '../lib/render.js';
import { uploadImages, createOrUpdatePost } from '../lib/wordpress.js';
import { buildSeo } from '../lib/seo.js';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const payload = req.body; // matches §2.1

    // 1) Render layout + image slots from Markdown
    const layout = await renderLayout(payload.article.body_markdown);

    // 2) Generate SEO (or accept provided)
    const seo = buildSeo(payload.article, payload.seo);

    // 3) Generate/upload images (placeholder: expects files exist or calls provider)
    const uploaded = await uploadImages(payload.site, layout.images);

    // 4) Attach media to layout (replace placeholders if you use them)
    const featuredId = uploaded.find(m => m.featured)?.id || uploaded[0]?.id;

    // 5) Publish to WordPress via REST
    const result = await createOrUpdatePost(payload.site, {
      title: payload.article.title,
      content: layout.layout_html,
      status: payload.status || 'draft',
      excerpt: payload.article.excerpt || '',
      slug: payload.article.slug || undefined,
      categories: payload.article.categories || [],
      tags: payload.article.tags || [],
      featured_media: featuredId,
      schedule_at: payload.schedule_at || null
    });

    return res.json({ ok: true, ...result, images: uploaded, seo });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ ok: false, error: err.message || 'internal_error' });
  }
});

export default router;
