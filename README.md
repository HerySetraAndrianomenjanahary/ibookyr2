# iBooky

Static Astro 5 storefront with TypeScript and Tailwind CSS 4. Use Node 22.14+ and npm.

On Windows, double-click **Launch-iBooky.cmd**. It installs dependencies on first use and opens Astro on localhost. If installation fails, it serves a lightweight local preview. Use `Launch-iBooky.cmd --offline` to skip installation. Refresh after edits in offline mode. This mode skips Astro schema validation and Tailwind compilation. Press Ctrl+C to stop.

For the initial GitHub upload, run **Create-Private-GitHub.cmd** while signed into GitHub CLI as HerySetraAndrianomenjanahary. It creates a private iBooky repository and pushes committed files on main after checking visibility.

```sh
npm install
npm run check
npm run build
npm run preview
```

Use `npm run dev` while editing. Commit the generated package-lock.json after the first install. Connect the GitHub repository to Cloudflare Pages with production branch `main`, build command `npm run build` and output folder `dist`. Netlify uses the same settings. For SFTP, upload the contents of dist to the domain root.

## Publish a tome on GitHub

1. Upload a square web-optimized cover to `public/covers/` on a new branch. Use a unique filename such as `david-05.jpg`.
2. Copy `src/editions/david.json` to `src/editions/david-05.json`. Give it a unique slug, set the title to King David Manga — Tome 5, set tomes to 1, and use `/covers/david-05.jpg`. Fill in the remaining metadata, prices and links. Dates use YYYY-MM-DD. Featured releases sort first, then newest first. Dates control ordering only.
3. Open a pull request, check the Pages preview, then merge on release day. Every JSON file is a separate purchasable edition. Series totals in earlier entries describe those editions and stay unchanged.

The schema lives in `src/content/config.ts`. Format keys are print, kdp, epub, pdf and box. Include boxPrice for boxsets. The build rejects missing cover files and duplicate slugs.

## Enable ordering

Prices, release dates, paper details and boxsets are sample data. Verify them before publishing. Empty links intentionally disable checkout. Remove unavailable formats before release.

- Set kdpUrl to the exact HTTPS Amazon product listing.
- Set ebookCheckoutUrl to an HTTPS Stripe Payment Link or Lemon Squeezy checkout for that edition. Use pdfCheckoutUrl for a separate PDF product. If omitted, the shared link must deliver both formats or let buyers choose. Each digital purchase uses its own hosted checkout.
- Set localOrderUrl in `src/catalog.ts` to an HTTPS form accepting an order query parameter or a WhatsApp link such as `https://wa.me/COUNTRYCODEPHONENUMBER`. The bag passes titles and quantities. Confirm prices and delivery independently. Bag values are editable in the browser.
- Keep payment credentials and paid books out of GitHub and the static site. Public assets can be downloaded without paying and deleted files may remain in Git history. Use a provider that verifies payment and delivers the files, or private R2 storage with short-lived signed URLs issued by a trusted service after verified payment. A payment success redirect alone is insufficient.
