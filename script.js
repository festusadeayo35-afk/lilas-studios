const gallery = document.querySelector('#gallery');
const statusEl = document.querySelector('#feed-status');
const countEl = document.querySelector('#item-count');
let items = [];
let activeFilter = 'All';
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render() {
  const shown = activeFilter === 'All' ? items : items.filter(item => item.source === activeFilter);
  countEl.textContent = `${shown.length} ${shown.length === 1 ? 'PROJECT' : 'PROJECTS'}`;
  if (!shown.length) {
    gallery.innerHTML = `<div class="empty-state"><strong>Your archive is ready.</strong><p>No live posts have been returned yet. Once the platform credentials are added in Netlify, your connected work will appear here. Behance projects can be added as official embeds.</p><a class="text-link" href="https://www.behance.net/festusadeayo" target="_blank" rel="noreferrer">VIEW THE BEHANCE PROFILE ↗</a></div>`;
    return;
  }
  gallery.innerHTML = shown.map((item, i) => {
    const media = item.embed ? `<iframe src="${esc(item.url)}" title="${esc(item.title)}" loading="lazy" allowfullscreen></iframe>` : item.image ? `<img src="${esc(item.image)}" alt="${esc(item.title)}" loading="lazy">` : `<div class="media-placeholder"><span>${esc(item.source)} / ${String(i+1).padStart(2,'0')}</span><strong>${esc(item.title)}</strong><span>OPEN PROJECT ↗</span></div>`;
    return `<article class="project"><a class="project-media" href="${esc(item.url || '#')}" target="_blank" rel="noreferrer">${media}<span class="source-tag">${esc(item.source)}</span></a><div class="project-meta"><div><h3>${esc(item.title || 'Untitled project')}</h3><p>${esc(item.caption || item.source)}</p></div><small>${String(i+1).padStart(2,'0')}</small></div></article>`;
  }).join('');
}
document.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.filter').forEach(b => b.classList.remove('active'));
  button.classList.add('active'); activeFilter = button.dataset.filter; render();
}));
const menu = document.querySelector('.menu-toggle');
menu.addEventListener('click', () => { const header = document.querySelector('.site-header'); header.classList.toggle('nav-open'); menu.setAttribute('aria-expanded', header.classList.contains('nav-open') ? 'true' : 'false'); });
async function loadFeed() {
  try {
    const response = await fetch('/.netlify/functions/portfolio-feed', { headers: { 'Accept': 'application/json' } });
    if (!response.ok) throw new Error(`Feed request failed (${response.status})`);
    const data = await response.json();
    items = Array.isArray(data.items) ? data.items : [];
    const connected = data.sources || {};
    const active = Object.values(connected).filter(Boolean).length;
    statusEl.innerHTML = `<i></i> ${active ? `${active} SOURCE${active===1?'':'S'} CONNECTED` : 'SOURCES AWAITING CONNECTION'}`;
    render();
  } catch (error) {
    statusEl.innerHTML = '<i></i> FEED NOT CONFIGURED';
    gallery.innerHTML = `<div class="empty-state"><strong>Almost there.</strong><p>The live feed endpoint is not configured on this deployment yet. Add the Netlify Function and platform credentials from the setup guide to activate the archive.</p></div>`;
    countEl.textContent = 'AWAITING CONNECTION';
  }
}
loadFeed();
