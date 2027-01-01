const json = (body, statusCode = 200) => ({ statusCode, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300' }, body: JSON.stringify(body) });
const clean = value => typeof value === 'string' ? value : '';

export default async () => {
  const items = [];
  const sources = { pinterest: false, instagram: false, behance: false };
  const errors = [];

  // Pinterest API v5: requires a user-authorized token with pins:read.
  if (process.env.PINTEREST_ACCESS_TOKEN) {
    try {
      const res = await fetch('https://api.pinterest.com/v5/pins?page_size=50', { headers: { Authorization: `Bearer ${process.env.PINTEREST_ACCESS_TOKEN}` } });
      if (!res.ok) throw new Error(`Pinterest returned ${res.status}`);
      const data = await res.json();
      for (const pin of (data.items || [])) {
        const images = pin.media?.images || {};
        const image = images['1200x']?.url || images['600x']?.url || Object.values(images)[0]?.url || '';
        items.push({ id: `pin-${pin.id}`, source: 'Pinterest', title: clean(pin.title) || clean(pin.description).slice(0, 70) || 'Pinterest project', caption: clean(pin.description), image, url: pin.link || `https://www.pinterest.com/pin/${pin.id}/`, date: pin.created_at || '' });
      }
      sources.pinterest = true;
    } catch (e) { errors.push(`Pinterest: ${e.message}`); }
  }

  // Instagram Graph API: professional account (Creator/Business) and a valid Meta token.
  if (process.env.INSTAGRAM_ACCESS_TOKEN && process.env.INSTAGRAM_USER_ID) {
    try {
      const version = process.env.META_GRAPH_VERSION || 'v24.0';
      const fields = 'id,caption,media_type,media_url,permalink,thumbnail_url,timestamp';
      const url = new URL(`https://graph.facebook.com/${version}/${process.env.INSTAGRAM_USER_ID}/media`);
      url.searchParams.set('fields', fields); url.searchParams.set('limit', '50'); url.searchParams.set('access_token', process.env.INSTAGRAM_ACCESS_TOKEN);
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Meta returned ${res.status}`);
      const data = await res.json();
      for (const post of (data.data || [])) {
        const image = post.media_type === 'VIDEO' ? post.thumbnail_url : post.media_url;
        items.push({ id: `ig-${post.id}`, source: 'Instagram', title: clean(post.caption).split('\n')[0].slice(0, 70) || 'Instagram project', caption: clean(post.caption), image: image || '', url: post.permalink || 'https://www.instagram.com/lillas.studios/', date: post.timestamp || '' });
      }
      sources.instagram = true;
    } catch (e) { errors.push(`Instagram: ${e.message}`); }
  }

  // Behance public projects remain linked to the profile until individual official embeds are supplied.
  // Behance's supported embed flow uses an iframe generated from each public project page.
  const behanceEmbeds = (process.env.BEHANCE_EMBED_URLS || '').split(',').map(s => s.trim()).filter(Boolean);
  for (const [index, embedUrl] of behanceEmbeds.entries()) {
    if (/^https:\/\//i.test(embedUrl) && /behance\.net/i.test(embedUrl)) {
      items.push({ id: `behance-${index}`, source: 'Behance', title: `Behance project ${index + 1}`, caption: 'Featured Behance project', image: '', url: embedUrl, embed: true });
      sources.behance = true;
    }
  }
  items.sort((a, b) => String(b.date).localeCompare(String(a.date)));
  return json({ items, sources, errors });
};
