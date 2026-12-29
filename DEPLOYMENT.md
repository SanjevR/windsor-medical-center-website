# GoDaddy cPanel Deployment (public informational site)

1. Confirm the public practice details with the office and review all files in
   public/forms: approved blank templates only, no patient records, stale contact
   details, signatures, completed fields or sensitive metadata.
2. From the local project root, use a Node version supported by the locked Vite
   version. For example, Node 24 LTS. Stop the development server with Ctrl+C.
3. Install locked dependencies and build:

   ```powershell
   npm ci
   npm run build
   npm run verify:seo
   npm run preview
   ```

   Preview at the address shown by Vite. Vite preview is not Apache; test the
   actual HTTP redirects and 404 behavior after deployment. Stop with Ctrl+C.
4. Ensure dist contains index.html, seven named route HTML files, 404.html,
   .htaccess, robots.txt, sitemap.xml, assets, images, forms, and
   forms/.htaccess. Check that all current pictures and blank forms are present.
5. In GoDaddy > Web Hosting (cPanel) > Manage > File Manager, open the website's
   actual document root (normally public_html). Enable Show Hidden Files.
   Download a rollback ZIP of the working public website and keep it PRIVATE,
   outside the document root (delete server-side temporary zip after download).
   Preserve any separate domain-verification files and hosting-managed folders.
6. Zip the CONTENTS of dist, including both hidden .htaccess files. In Windows
   File Explorer enable hidden files, or use a ZIP tool that includes dotfiles.
   Upload and extract into the document root; do not create a nested dist folder.
   During extraction, overwrite existing files, and ensure all nine generated
   HTML files exist before installing/activating the new root .htaccess. Remove
   old generated files only after verification. Do not delete cgi-bin, DNS
   verification files or unrelated hosting configuration. Delete the ZIP from
   the web root immediately after extraction.
7. Verify HTTPS and clean routes: each of the eight canonical URLs must return
   200 with its own content in View Source. /hours must permanently redirect to
   /hours-of-operation. /about-us/, /about-us.html, /index.html and www/HTTP
   should redirect to canonical URLs. An unknown page must return HTTP 404.
   Test /robots.txt (text), /sitemap.xml (XML), pictures and blank form downloads.
   Test hamburger, search, payment FAQ, maps, phone links, back/forward and
   mobile layout. Disable JavaScript temporarily: the text and navigation links
   should still be readable. If cPanel returns 500, restore the working release
   including .htaccess and check Apache options/modules with GoDaddy.
8. View the full search-engine submission and monitoring instructions in SEO.md.

Never upload the repository, node_modules, .git, environment files, API keys,
internal infrastructure configuration, backups, completed forms or patient data.
Only the reviewed static dist contents belong in the public web root.
