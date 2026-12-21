const search = document.querySelector('#search');
const groups = [...document.querySelectorAll('.asset-group')];
const empty = document.querySelector('#empty');
const language = document.querySelector('#language');
const parkrunLink = document.querySelector('#parkrun-link');
const inspirationGrid = document.querySelector('#inspiration-grid');
const inspirationStatus = document.querySelector('#inspiration-status');
let currentLanguage = 'en';

function renderInspiration() {
  if (!Array.isArray(window.inspirationDesigns)) {
    console.error('Inspiration data is unavailable.');
    return;
  }
  if (!window.inspirationDesigns.length) {
    inspirationStatus.dataset.en = 'No inspiration designs are available.';
    inspirationStatus.dataset.de = 'Es sind keine Inspirationen verfügbar.';
    return;
  }

  inspirationStatus.hidden = true;
  window.inspirationDesigns.forEach((design) => {
    const card = document.createElement('article');
    card.className = 'inspiration-card';

    const preview = document.createElement('div');
    preview.className = 'inspiration-preview';
    const placeholder = document.createElement('span');
    placeholder.className = 'inspiration-placeholder';
    placeholder.dataset.en = 'Preview unavailable';
    placeholder.dataset.de = 'Vorschau nicht verfügbar';
    preview.append(placeholder);

    if (design.embedUrl) {
      const frame = document.createElement('iframe');
      frame.src = design.embedUrl;
      frame.loading = 'lazy';
      frame.title = design.description;
      frame.tabIndex = -1;
      frame.setAttribute('aria-hidden', 'true');
      frame.addEventListener('error', () => frame.remove());
      preview.append(frame);
    }

    const previewLink = document.createElement('a');
    previewLink.href = design.url;
    previewLink.target = '_blank';
    previewLink.rel = 'noopener noreferrer';
    previewLink.className = 'inspiration-preview-link';
    previewLink.setAttribute('aria-label', design.description);
    preview.append(previewLink);

    const title = document.createElement('a');
    title.className = 'inspiration-title';
    title.href = design.url;
    title.target = '_blank';
    title.rel = 'noopener noreferrer';
    title.textContent = design.description;

    const details = document.createElement('p');
    details.className = 'inspiration-details';
    details.textContent = [design.channel, design.format, design.creator].filter(Boolean).join(' · ');
    card.append(preview, title, details);
    inspirationGrid.append(card);
  });
}

function setLanguage(lang) {
  currentLanguage = lang;
  document.documentElement.lang = lang;
  language.textContent = lang === 'en' ? 'DE' : 'EN';
  parkrunLink.setAttribute('href', 'https://www.parkrun.com.de/');
  parkrunLink.textContent = 'parkrun.com.de ↗';
  search.placeholder = search.dataset[`placeholder${lang === 'en' ? 'En' : 'De'}`];
  search.setAttribute('aria-label', search.dataset[`label${lang === 'en' ? 'En' : 'De'}`]);
  document.querySelectorAll('[data-en][data-de]').forEach((element) => {
    element.textContent = element.dataset[lang];
  });
  document.querySelectorAll('.card-title[data-en]').forEach((element) => {
    const [german, english] = element.dataset.en.split(' | ');
    element.textContent = lang === 'en' ? (english || german) : german;
  });
  document.querySelectorAll('.asset-group h3[data-en]').forEach((element) => {
    const [german, english] = element.dataset.en.split(' | ');
    element.textContent = lang === 'en' ? (english || german) : german;
  });
  document.querySelectorAll('.card-title').forEach((element, index) => {
    if (/^Asset folder \d+$/.test(element.textContent) || /^Asset-Ordner \d+$/.test(element.textContent)) {
      element.textContent = lang === 'en' ? `Asset folder ${String(index + 1).padStart(2, '0')}` : `Asset-Ordner ${String(index + 1).padStart(2, '0')}`;
    }
  });
  document.querySelectorAll('.card-link').forEach((element) => {
    if (!element.dataset.en) element.textContent = lang === 'en' ? 'Open Drive folder ↗' : 'Drive-Ordner öffnen ↗';
  });
}

language.addEventListener('click', () => setLanguage(currentLanguage === 'en' ? 'de' : 'en'));
renderInspiration();
setLanguage('en');
search.addEventListener('input', (event) => {
  const query = event.target.value.trim().toLowerCase();
  let visible = 0;
  groups.forEach((group) => {
    let groupVisible = false;
    group.querySelectorAll('.asset-card, .inspiration-card').forEach((card) => {
      const title = card.querySelector('.card-title, .inspiration-title')?.textContent.toLowerCase() || '';
      const matches = title.includes(query);
      card.style.display = matches ? '' : 'none';
      if (matches) {
        groupVisible = true;
        visible += 1;
      }
    });
    group.style.display = groupVisible || (!query && group.classList.contains('inspiration-group')) ? '' : 'none';
  });
  empty.style.display = visible ? 'none' : 'block';
});
