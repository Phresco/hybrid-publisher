import axios from 'axios';
import FormData from 'form-data';
import { generateAndHostImages } from './images.js';

function authHeader(site: any) {
  if (site.auth?.type === 'app_password') {
    const token = Buffer.from(`${site.auth.username}:${site.auth.password}`).toString('base64');
    return { Authorization: `Basic ${token}` };
  }
  throw new Error('Unsupported auth type');
}

export async function uploadImages(site: any, slots: any[]) {
  // If you already hosted images externally, you can skip /media and just pass URLs to the plugin ingest.
  const hosted = await generateAndHostImages(slots);

  // Upload to WP media so they live in the Media Library
  const uploaded: any[] = [];
  for (const img of hosted) {
    const res = await axios.get(img.url, { responseType: 'arraybuffer' });
    const fd = new FormData();
    fd.append('file', Buffer.from(res.data), `${img.slot_id}.webp`);
    const up = await axios.post(
      `${site.base_url.replace(/\/$/, '')}/wp-json/wp/v2/media`,
      fd,
      { headers: { ...authHeader(site), ...fd.getHeaders(), 'Content-Disposition': `attachment; filename="${img.slot_id}.webp"` } }
    );

    const media = up.data;
    // Alt text and caption
    try {
      await axios.post(
        `${site.base_url.replace(/\/$/, '')}/wp-json/wp/v2/media/${media.id}`,
        { alt_text: img.alt || '', caption: img.caption || '' },
        { headers: { 'Content-Type': 'application/json', ...authHeader(site) } }
      );
    } catch {}

    uploaded.push({ id: media.id, url: media.source_url, featured: !!img.featured });
  }
  return uploaded;
}

export async function createOrUpdatePost(site: any, p: any) {
  const body: any = {
    title: p.title,
    content: p.content,
    status: p.status || 'draft',
    excerpt: p.excerpt || '',
    slug: p.slug,
    featured_media: p.featured_media,
  };
  if (p.categories?.length) body.categories = p.categories;
  if (p.tags?.length) body.tags = p.tags;
  if (p.schedule_at) {
    body.status = 'future';
    body.date_gmt = new Date(p.schedule_at).toISOString();
  }

  const res = await axios.post(
    `${site.base_url.replace(/\/$/, '')}/wp-json/wp/v2/posts`,
    body,
    { headers: { 'Content-Type': 'application/json', ...authHeader(site) } }
  );

  const post = res.data;
  return {
    post_id: post.id,
    link: post.link,
    preview_link: post.link + (post.status !== 'publish' ? '?preview=true' : ''),
    edit_link: `${site.base_url.replace(/\/$/, '')}/wp-admin/post.php?post=${post.id}&action=edit`
  };
}
