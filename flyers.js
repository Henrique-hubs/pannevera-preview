const grid = document.querySelector('#flyers');
const note = document.querySelector('#offer-note');
const viewer = document.querySelector('#viewer');
const viewerImage = document.querySelector('#viewer-image');
const viewerTitle = document.querySelector('#viewer-title');
const viewerDate = document.querySelector('#viewer-date');
const viewerOpen = document.querySelector('#viewer-open');
const isPreview = document.body.dataset.source === 'static';

function formatDate(date) {
  return date.split('-').reverse().join('/');
}

function setStatus(title, description) {
  const message = document.createElement('div');
  message.className = 'empty-flyers';
  const icon = document.createElement('span');
  icon.className = 'doc-icon';
  icon.setAttribute('aria-hidden', 'true');
  const copy = document.createElement('div');
  const heading = document.createElement('strong');
  heading.textContent = title;
  const detail = document.createElement('p');
  detail.textContent = description;
  copy.append(heading, detail);
  message.append(icon, copy);
  grid.textContent = '';
  grid.append(message);
}

function showImage(item, url, validity) {
  viewerTitle.textContent = item.title;
  viewerDate.textContent = validity;
  viewerImage.alt = item.title;
  viewerOpen.href = url;
  viewerImage.src = url;
  viewer.showModal();
}

function flyerCard(item) {
  if (!item || typeof item.title !== 'string' || typeof item.url !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(item.start) || !/^\d{4}-\d{2}-\d{2}$/.test(item.end) ||
      (item.kind !== 'image' && item.kind !== 'pdf')) return null;

  let url;
  try { url = new URL(item.url, location.href); }
  catch { return null; }
  if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return null;

  const isPdf = item.kind === 'pdf';
  const validity = 'Válido de ' + formatDate(item.start) + ' a ' + formatDate(item.end);
  const card = document.createElement('article');
  card.className = 'flyer-card';

  const link = document.createElement('a');
  link.className = 'flyer-open';
  link.href = url.href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';

  const icon = document.createElement('span');
  icon.className = isPdf ? 'doc-icon pdf' : 'doc-icon';
  icon.setAttribute('aria-hidden', 'true');
  if (isPdf) icon.textContent = 'PDF';

  const meta = document.createElement('span');
  meta.className = 'flyer-meta';
  const title = document.createElement('strong');
  title.textContent = item.title;
  const date = document.createElement('small');
  date.textContent = validity;
  meta.append(title, date);

  const action = document.createElement('span');
  action.className = 'flyer-action';
  action.textContent = isPdf ? 'Abrir PDF' : 'Ver encarte';
  link.append(icon, meta, action);
  if (!isPdf && typeof viewer.showModal === 'function') {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showImage(item, url.href, validity);
    });
  }
  card.append(link);
  return card;
}

viewer.addEventListener('click', event => {
  if (event.target !== viewer) return;
  const box = viewer.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) viewer.close();
});
viewer.addEventListener('close', () => viewerImage.removeAttribute('src'));

async function loadFlyers() {
  try {
    const response = await fetch(isPreview ? './flyers.json' : '/api/flyers');
    if (!response.ok) throw new Error('Falha ao carregar os encartes.');
    const items = await response.json();
    if (!Array.isArray(items)) throw new Error('Resposta inesperada.');
    const cards = items.map(flyerCard).filter(Boolean);
    if (cards.length === 0) {
      setStatus('Nenhum encarte em vigor', 'Volte em breve para conferir as próximas ofertas.');
      return;
    }
    grid.textContent = '';
    grid.append(...cards);
    note.hidden = false;
  } catch {
    setStatus('Não foi possível carregar os encartes', 'Atualize a página para tentar novamente.');
  }
}

loadFlyers();
