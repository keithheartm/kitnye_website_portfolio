# Keith Heart Magallanes — Portfolio

A personal portfolio featuring the original Verdant forest-green, ivory, sage and burgundy identity, a Playfair Display serif name, the supplied portrait and nine original certificate images.

## Quick preview (no PHP or database needed)

Open `public/index.html` in a modern web browser. The site uses plain HTML, CSS and JavaScript. Local images and interactions do not need an internet connection. Google Fonts are optional; if unavailable, local fallback fonts are used.

## Edit one source

- `public/index.html` — all portfolio content and page structure
- `public/css/portfolio.css` — the single responsive stylesheet
- `public/js/portfolio.js` — navigation, skill categories and certificate preview
- `public/images/` — portrait and certificates

The redundant Blade, resource CSS/JS, and checked-in Cloudflare copies are excluded from this new clean copy. Laravel's root route serves the canonical HTML directly. The frontend has no npm dependencies or Vite build requirement.

## Optional Laravel setup (Windows PowerShell)

PHP 8.3+ with the extensions required by Laravel and Composer are required. Run the following from the extracted project folder:

```powershell
composer install
Copy-Item .env.example .env
php artisan key:generate
php artisan serve
```

Open the local address printed by Laravel. The portfolio itself doesn't query a database. The included example configuration uses file-backed sessions and cache. Do not overwrite an existing project's private .env if you are integrating this into a working installation.

## Cloudflare Pages deployment

The separate deploy ZIP is ready to upload; its root contains the site's index.html, CSS, JS and images only.

To reproduce it from this source, install Node.js if needed and run:

```powershell
npm run check
npm run build
```

The second command creates a `cloudflare-deploy` folder. Upload the contents of that folder to your existing Cloudflare Pages project. Move or delete the old generated export before running the build again. Do not upload the Laravel project root as a static site.

## What changed

Latest polish: the header wordmark is now keithheartm. Local SVG outline icons replace decorative glyphs, and shared hover/press feedback with reduced-motion support is applied across interactive controls. The compact menu now keeps the full wordmark visible at tablet widths.

- Replaced three simultaneously loaded CSS links and two JavaScript imports with one of each.
- Consolidated the conflicting 4,500-line public stylesheet into a responsive theme.
- Kept all four skill categories, nine original certificates, personal interests, and experience entries.
- Restored the missing Projects navigation target, using previously documented project details.
- Added the confirmed email and GitHub profile; project repository links were supplied in prior project work.
- Replaced external software badge images with lightweight local text monograms so skills remain legible offline.
- Added semantic headings, keyboard focus, reduced-motion handling, mobile menu logic, native certificate expansion and accessible image previews.
- Optimized the original portrait for web use without changing its content.
- Excluded the default Laravel welcome view and logo, runtime caches, database copy, private .env, vendor dependencies and Git history from the delivered source archive. Reinstall vendor dependencies using Composer; the original ZIP remains unchanged.

## Verification and limitations

JavaScript syntax, structural/local-asset checks, and simulated DOM-state unit tests were run. These tests are not live browser tests. All nine certificate images were verified byte-for-byte against the uploaded originals. A live Chromium browser could not be started in the execution environment, and the browser preview could not connect to the local server. PHP/Composer were unavailable and the installer endpoint was inaccessible, so Laravel Boost setup and PHP runtime tests could not be completed. Review the site on desktop/mobile before replacing the live deployment. External repository accessibility and Google Fonts loading have not been verified.
