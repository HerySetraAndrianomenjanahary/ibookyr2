import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { labels } from '../catalog';

const line = z.string().trim().min(1);
const link = z.string().url().startsWith('https://').nullable();
const price = z.number().finite().positive().multipleOf(0.01);
const schema = z.object({
  title: line,
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  figure: line,
  era: line,
  tomes: z.number().int().positive(),
  language: line,
  formats: z.array(z.enum(Object.keys(labels) as [keyof typeof labels, ...(keyof typeof labels)[]]))
    .nonempty().refine(a => new Set(a).size === a.length, 'Duplicate format'),
  pricePrint: price,
  priceEbook: price,
  currency: z.string().regex(/^[A-Z]{3}$/),
  kdpUrl: link,
  ebookCheckoutUrl: link,
  pdfCheckoutUrl: link.optional(),
  localOrderNote: line,
  coverImage: z.string().regex(/^\/covers\/[a-zA-Z0-9_-]+\.(jpg|jpeg|webp|avif|png)$/),
  publishDate: z.string().date(),
  featured: z.boolean(),
  subtitle: line.optional(),
  trim: line.default('6 × 9 in'),
  paper: line.default('Cream, 80 gsm'),
  boxPrice: price.optional()
}).strict().superRefine((book, ctx) => {
  if (book.formats.includes('box') && !book.boxPrice)
    ctx.addIssue({ code: 'custom', message: 'Archival boxsets require boxPrice' });
});

export const collections = {
  editions: defineCollection({ loader: glob({ pattern: '*.json', base: './src/editions' }), schema })
};
