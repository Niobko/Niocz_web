// Filter existing catalog cards; the catalog remains usable without JavaScript.
const catalogSearch = document.querySelector('[data-catalog-search]');
if (catalogSearch) {
  const cards = [...document.querySelectorAll('#projekty .translation-card')];
  const result = document.querySelector('[data-catalog-search-result]');
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('cs').replace(/[^a-z0-9]+/g, ' ').trim();
  const entries = cards.map(card => ({card, title: normalize(card.querySelector('h2')?.textContent || '')}));
  catalogSearch.closest('[data-catalog-search-box]').hidden = false;
  const filter = () => {
    const words = normalize(catalogSearch.value).split(' ').filter(Boolean);
    let count = 0;
    entries.forEach(({card, title}) => {
      const matches = words.every(word => title.includes(word));
      card.hidden = !matches;
      if (matches) { count++; if (words.length) card.classList.add('visible'); }
    });
    result.textContent = count ? `Zobrazeno ${count} z ${cards.length} překladů.` : 'Žádná hra neodpovídá hledání. Zkuste jiný název.';
  };
  catalogSearch.addEventListener('input', filter);
  filter();
}
