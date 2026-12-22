import { labels, money, type Book } from './catalog.ts';

const escapeText = (s: string) => s.replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;');

export function catalogMarkup(books: Book[]) {
  const filters = Object.entries({all:'All Editions', ...labels}).map(([id, label]) => {
    const count = books.filter(b => id === 'all' || b.formats.some(f => f === id)).length;
    return `<button data-filter="${id}" aria-pressed="${id === 'all'}">[ ${label} ] <sup>${count}</sup></button>`;
  }).join('');
  const cards = books.map((b, i) => {
    const digital = ['epub','pdf'].filter(f => b.formats.some(v => v === f));
    const badges = [b.formats.includes('print') && 'Print-on-Demand',
      b.formats.includes('kdp') && 'KDP', digital.join(' + ')].filter(Boolean);
    if (b.formats.includes('box')) badges.push('Boxset');
    const prices = [b.formats.includes('print') && money(b.pricePrint,b.currency) + ' Print',
      digital.length && money(b.priceEbook,b.currency) + ' eBook'].filter(Boolean);
    return `<article data-id="${b.slug}">
      <button class="card" data-open="${b.slug}" aria-label="View ${escapeText(b.title)}">
        <span class="art"><img src="${b.coverImage}" width="624" height="624" alt="" loading="${i < 4 ? 'eager' : 'lazy'}" decoding="async"></span>
        <strong>${escapeText(b.title)}</strong>
        <span class="subtitle">${b.tomes} Tome${b.tomes === 1 ? '' : 's'} · ${escapeText(b.subtitle || b.language)}</span>
        <span class="badges">${badges.map(x => `<span>${x}</span>`).join('')}</span>
        <span class="prices">${prices.join(' <i>/</i> ') || 'View edition'} <span aria-hidden="true">↗</span></span>
      </button>
    </article>`;
  }).join('');
  return `<div class="toolbar"><div class="filters" role="group" aria-label="Edition format">${filters}</div>
    <output id="results">${books.length} editions</output></div>
    <div class="shelf">${cards}</div>`;
}
