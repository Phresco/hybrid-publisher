export function buildSeo(article: any, provided: any = {}) {
  const title = provided?.title_tag || article.title;
  const desc  = provided?.meta_description || (article.body_markdown || '').slice(0, 150);
  const canonical = provided?.canonical || undefined;
  return { title_tag: title, meta_description: desc, canonical };
}
