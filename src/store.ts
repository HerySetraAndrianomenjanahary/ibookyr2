import { labels, money, price, localOrderUrl, type Book, type Format } from './catalog.ts';

const books: Book[] = JSON.parse(document.body.dataset.books!);
const get = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const query = get<HTMLInputElement>('#query');
const filters = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-filter]'));
const cards = Array.from(document.querySelectorAll<HTMLElement>('article[data-id]'));
const dialog = get<HTMLDialogElement>('dialog');
const panel = get('#panel');
const nav = get('#nav');
const menu = get('#menu');
const digital = (f: Format) => f === 'pdf' || f === 'epub';
const normalize = (s: string) => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
const index = books.map(b => normalize([b.title,b.figure,b.era,b.language,b.subtitle].join(' ')));
let filter = 'all';

function apply() {
  const terms = normalize(query.value).split(/\s+/);
  const hits = index.map(s => terms.every(term => s.includes(term)));
  const matches = (b: Book, f: string) => f === 'all' ||
    b.formats.some(v => f === 'digital' ? digital(v) : v === f);
  for (const button of filters) {
    const id = button.dataset.filter!;
    button.setAttribute('aria-pressed', String(filter === id || (filter === 'digital' && ['epub','pdf'].includes(id))));
    button.querySelector('sup')!.textContent = String(books.filter((b,i) => hits[i] && matches(b,id)).length);
  }
  let count = 0;
  cards.forEach((card,i) => {
    card.hidden = !(hits[i] && matches(books[i],filter));
    if (!card.hidden) count++;
  });
  get('#results').textContent = count + (count === 1 ? ' edition' : ' editions');
  get('#empty').hidden = count > 0;
}
query.oninput = apply;
query.onkeydown = e => { if (e.key === 'Enter') get('#catalog').scrollIntoView(); };
filters.forEach(btn => btn.onclick = () => { filter = btn.dataset.filter!; apply(); });
document.querySelectorAll<HTMLButtonElement>('[data-jump]').forEach(btn => btn.onclick = () => {
  query.value = '';
  filter = btn.dataset.jump!;
  apply();
  get('#catalog').scrollIntoView();
});
function toggleMenu(open: boolean) {
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click', e => { if (!menu.contains(e.target as Node)) toggleMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') toggleMenu(false); });
get('#close').onclick = () => dialog.close();
dialog.onclick = e => { if (e.clientX < dialog.getBoundingClientRect().left) dialog.close(); };

function show(title: string) {
  get('#heading').textContent = title;
  panel.replaceChildren();
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  get('#close').focus();
}
function el<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') {
  const node = document.createElement(tag);
  node.className = cls;
  node.textContent = text;
  return node;
}
function action(text: string, fn: () => void, cls = 'pill primary') {
  const btn = el('button',text,cls);
  btn.onclick = fn;
  return btn;
}
function outbound(text: string, url?: string | null) {
  if (!url) {
    const disabled = el('button',text + ' · Unavailable','pill primary');
    disabled.disabled = true;
    return disabled;
  }
  const a = el('a',text + ' ↗','pill primary');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  return a;
}
function summary(book: Book, note: string) {
  const row = action('',() => detail(book),'line');
  const img = el('img');
  img.src = book.coverImage;
  img.alt = '';
  const copy = el('span');
  copy.append(el('b',book.title),el('small',note));
  row.append(img,copy);
  return row;
}
document.querySelectorAll<HTMLButtonElement>('[data-info]').forEach(btn => btn.onclick = () => {
  show(btn.textContent!);
  const key = btn.dataset.info!;
  if (key === 'series') {
    books.forEach(b => panel.append(summary(b,b.tomes + (b.tomes === 1 ? ' tome · ' : ' tomes · ') + b.language)));
  } else {
    panel.append(get<HTMLTemplateElement>('#'+key).content.cloneNode(true));
    panel.append(action('Browse editions',() => {
      dialog.close();
      get<HTMLButtonElement>(key === 'delivery' ? '[data-jump="print"]' : '[data-jump="all"]').click();
    }));
  }
});
document.querySelectorAll<HTMLButtonElement>('[data-open]').forEach(btn => btn.onclick = () =>
  detail(books.find(b => b.slug === btn.dataset.open)!));

function detail(b: Book, selected?: Format) {
  show(b.title);
  const info = el('div','','line');
  const cover = el('img');
  cover.src = b.coverImage;
  cover.alt = '';
  info.append(cover,el('span',b.era + ' · ' + b.tomes + (b.tomes === 1 ? ' tome' : ' tomes')));
  const options = el('div','','options');
  const specs = el('dl');
  for (const [label,value] of [['Trim size',b.trim],['Paper',b.paper],['Language',b.language]]) {
    specs.append(el('dt',label),el('dd',value));
  }
  const notes = el('p');
  const preview = el('details');
  preview.append(el('summary','Sample pages'),el('p','Preview coming soon.','sample'));
  const controls = el('div');
  panel.append(info,options,specs,notes,preview,controls);
  function choose(f: Format) {
    Array.from(options.children).forEach((btn,i) => btn.setAttribute('aria-pressed',String(b.formats[i] === f)));
    specs.hidden = digital(f);
    notes.textContent = f === 'kdp' ? 'Amazon confirms paperback pricing, availability and delivery.' :
      digital(f) ? b.language + ' · ' + labels[f] + ' download after payment.' : b.localOrderNote;
    if (f === 'kdp') {
      controls.replaceChildren(outbound('View on Amazon',b.kdpUrl));
      return;
    }
    controls.replaceChildren(action('Add to bag · ' + money(price(b,f),b.currency),() => {
      const item = bag.find(x => x.book === b && x.format === f);
      if (item) item.qty = Math.min(item.qty+1,digital(f) ? 1 : 99);
      else bag.push({book:b,format:f,qty:1});
      save();
      showBag();
    }));
  }
  b.formats.forEach(f => options.append(action(f === 'print' ? 'Local Print & Delivery' : labels[f],() => choose(f),'')));
  choose(selected ?? b.formats.find(f => filter === f || (filter === 'digital' && digital(f))) ?? b.formats[0]);
}

type Item = {book: Book; format: Format; qty: number};
const storageKey = 'ibooky.bag.v1';
let bag: Item[] = [];
let persisted = true;
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (Array.isArray(saved)) for (const item of saved) {
    const book = books.find(b => b.slug === item?.slug);
    if (!book || !book.formats.includes(item.format) || item.format === 'kdp' ||
        !Number.isInteger(item.qty) || item.qty < 1 || bag.some(x => x.book === book && x.format === item.format)) continue;
    bag.push({book,format:item.format,qty:digital(item.format) ? 1 : Math.min(99,item.qty)});
  }
} catch { persisted = false; }
function countBag() {
  get('#count').textContent = String(bag.reduce((n,item) => n + item.qty,0));
}
function save() {
  countBag();
  try {
    localStorage.setItem(storageKey,JSON.stringify(bag.map(({book,format,qty}) => ({slug:book.slug,format,qty}))));
    persisted = true;
  } catch { persisted = false; }
}
function showBag() {
  show('Your bag');
  if (!persisted) panel.append(el('p','Browser storage is unavailable. Changes may be lost on reload.'));
  if (!bag.length) {
    panel.append(el('p','Your bag is empty.'),action('Browse catalog',() => {
      dialog.close();
      get('#catalog').scrollIntoView();
    }));
    return;
  }
  const totals = new Map<string,number>();
  const orders: string[] = [];
  for (const item of bag) {
    const {book:b,format:f,qty} = item;
    const amount = price(b,f)*qty;
    totals.set(b.currency,(totals.get(b.currency) || 0) + amount);
    const line = summary(b,labels[f] + ' · ' + money(amount,b.currency));
    line.onclick = () => detail(b,f);
    const tools = el('div','','row');
    const update = (value: number) => {
      if (!value) bag = bag.filter(x => x !== item);
      else item.qty = value;
      save();
      showBag();
    };
    if (!digital(f)) {
      const minus = action('−',() => update(qty-1),'qty');
      const plus = action('+',() => update(qty+1),'qty');
      minus.disabled = qty === 1;
      plus.disabled = qty >= 99;
      minus.setAttribute('aria-label','Decrease copies of '+b.title);
      plus.setAttribute('aria-label','Increase copies of '+b.title);
      tools.append(minus,el('span',String(qty)),plus);
      orders.push(qty + ' × ' + b.title + ' (' + labels[f] + ')');
    }
    tools.append(action('Remove',() => update(0),'link'));
    panel.append(line,tools);
    if (digital(f)) panel.append(outbound('Checkout ' + labels[f],f === 'pdf' ? b.pdfCheckoutUrl ?? b.ebookCheckoutUrl : b.ebookCheckoutUrl));
  }
  totals.forEach((n,c) => panel.append(el('h3','Subtotal · '+money(n,c))));
  if (orders.length) {
    panel.append(el('p','Local delivery fees are confirmed separately.'));
    const url = localOrderUrl ? new URL(localOrderUrl) : null;
    if (url) url.searchParams.set(url.hostname === 'wa.me' ? 'text' : 'order',orders.join('\n'));
    panel.append(outbound('Order local delivery',url?.href));
  }
  if (bag.some(item => digital(item.format))) {
    panel.append(el('p','Digital editions are checked out individually. Items stay in your bag until removed.'));
  }
}
get('#bag').onclick = showBag;
countBag();
apply();
