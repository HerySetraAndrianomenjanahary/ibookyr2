export const labels = {
  print: 'Print-on-Demand', kdp: 'Amazon KDP', epub: 'EPUB', pdf: 'PDF', box: 'Archival Boxsets'
} as const;
export type Format = keyof typeof labels;
export type Book = import('astro:content').CollectionEntry<'editions'>['data'];

export function money(amount: number, currency: string) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
}
export function price(book: Book, format: Format) {
  if (format === 'box') return book.boxPrice!;
  return format === 'print' ? book.pricePrint : book.priceEbook;
}
// Hosted form or WhatsApp URL. Leave empty until local orders are open.
export const localOrderUrl: string = '';
