# Search and AI discovery — Windsor Medical Center

## Audit baseline (December 29, 2026)

Reviewed the current GitHub main branch and the public HTTPS site. The site has
eight public HTML routes (listed in the sitemap). The existing robots.txt and
sitemap.xml returned HTTP 200 with text/plain and application/xml respectively.
All eight URLs, /hours, and a nonexistent test URL returned the same 3,863-byte
HTML shell, HTTP 200. The root was empty until React ran, and the raw canonical
and Open Graph values always pointed to the homepage. User-agent tests using
OAI-SearchBot, Googlebot and bingbot strings returned HTTP 200; this does not
authenticate a real crawler or prove access from its published network ranges.
The current GoDaddy HTTPS response already includes security headers. The www
host also returned 200; prefer the apex domain.

## Implementation

- Keep React 19, Vite 8, components, CSS, custom client navigation, maps and all
  public pages. Use build-time React renderToString, then hydrateRoot in the
  browser. No runtime SSR, server software, SQL, new npm packages, or paid SEO
  service. The direct route HTML and interactive app use the same components.
- src/seo.js centralizes title, description, canonical URL, open graph, robots
  and JSON-LD. Public route definitions come from searchPages in src/site-data.js.
- scripts/prerender.mjs outputs index.html plus about-us.html,
  contact-us-directions.html, forms-for-patients.html, meet-the-staff.html,
  payment-faq.html, announcements.html, hours-of-operation.html and 404.html.
  sitemap.xml and Apache route rules are created from the same public route list.
- public/.htaccess: canonical HTTPS apex host, real permanent legacy redirects,
  extensionless clean routes and real 404 status for unknown paths. Preserve
  existing headers and caching rules. Apache config must be checked on GoDaddy.
- public/robots.txt explicitly permits OAI-SearchBot and general crawlers,
  including Googlebot and bingbot. GPTBot is opted out of training crawling
  independently of search (change this deliberate policy if the practice
  chooses otherwise). No claim of privacy or authentication is made by robots.
- public/forms/.htaccess: request no indexing of raw PDF/DOCX files, keeping
  downloads functional. Link to the canonical forms page in search.
- JSON-LD: WebSite and MedicalOrganization, two MedicalClinic location nodes
  on Contact, Physician nodes on Staff, known specialties and public contact
  details. Stable IDs point to visible contact/physician cards. Schema.org's
  MedicalSpecialty enumeration includes PrimaryCare and Renal but no exact
  Internal Medicine, Sleep Medicine or Critical Care types; use accurate
  textual descriptions for those, not invented enum values. Do not claim
  precise opening hours for physical presence: published office schedules
  differ from actual on-site physician/staff availability. No manufactured
  ratings, reviews, insurance guarantees or live appointments. Verify public
  names, specialties, addresses (Building B and Suite 101) and phones.
- The sitemap includes only eight canonical HTML URLs. No arbitrary dates,
  priority/changefreq, duplicate aliases or private/alternate networks. The
  approved blank forms are linked by their page, not listed in the sitemap.
- public images, form binaries, CSS and visible page copy were not changed.
  Existing source map output remains disabled. Existing client-side search
  remains local; no added telemetry or third-party scripts.
- Run npm run build; the built-in SEO assertions verify each HTML page has text,
  title, single canonical, navigation links, valid JSON-LD, robots directives,
  matching sitemap and a noindex 404. npm run verify:seo reruns those checks.

## Google Search Console

1. Visit https://search.google.com/search-console/ with a practice-controlled
   Google account. Add property > Domain > windsormedicinenewjersey.com (no URL
   scheme or slash). If there is a verified property already, use it instead.
2. Copy the unique TXT verification value Google displays. At the authoritative
   DNS provider (GoDaddy if its DNS is authoritative), Domain Portfolio > domain
   > DNS > Add New Record > TXT. Name @, value exactly from Google, TTL default.
   Add a new record; DO NOT replace SPF, MX, A, CNAME or other records.
3. Return to Search Console and Verify after DNS propagates. Keep the record.
4. Select the property > Sitemaps > submit
   https://windsormedicinenewjersey.com/sitemap.xml. Confirm Success/discovered
   pages. Inspect homepage, contact, staff, hours and remaining canonical URLs.
   Test live URL, verify indexability, rendered content and canonical, then
   Request indexing for the principal pages. Submission is not a guarantee.
5. Monitor Pages/Indexing, Sitemaps, Performance and Security Issues over the
   next days/weeks. Investigate unexpected exclusions, soft 404s or duplicate
   canonical selections. Confirm both Google Business Profiles point to the
   official site, use accurate location-specific details and public phone numbers.

## Bing Webmaster Tools

1. Visit https://www.bing.com/webmasters/ using a practice-controlled account.
2. Choose Import from Google Search Console after verification, authorize access
   and select the domain. Or add https://windsormedicinenewjersey.com/ manually
   and follow the DNS or HTML verification instructions. Keep verification.
3. Open Sitemaps; submit the same URL if it was not imported. Check processing.
4. Use URL Inspection for important URLs and use the current URL submission
   feature if offered. Monitor indexing, crawl issues and search performance.
   IndexNow is optional for frequent changes, not essential for eight pages.

## OpenAI / AI search

- Allow OAI-SearchBot in robots.txt and check firewall/CDN/WAF access from
  the published IP ranges at https://openai.com/searchbot.json; don't approve
  requests merely because a spoofable user-agent says "OAI-SearchBot". Do not
  bypass authentication or security restrictions globally. ChatGPT-User is a
  user-initiated fetch agent, not the search crawler. GPTBot controls training
  use separately. OpenAI notes robots changes may take ~24 hours to be applied;
  discovery, inclusion, citations and ranking may take longer and are not
  guaranteed.
- No separate OpenAI webmaster portal or special AI markup is required by the
  cited crawler docs. An llms.txt file is not needed for the proposed solution.
- Ask ChatGPT using web search, preferably in a fresh conversation: "What are
  Windsor Medical Center & Med Sleep, LLC's East Windsor and Union office phone
  numbers? Search the web and cite its official site." Also ask about regular
  office days and physicians/specialties; check that citations lead to the
  correct GoDaddy pages and distinguish regular hours from appointments.
- Test Google/Bing with the exact practice name, city and physician names; also
  use site:windsormedicinenewjersey.com as a rough discovery check. Search
  operators are not a full index report. Use Search Console/Bing for verified
  index diagnostics. Inspect access logs for legitimate bot visits (verify IP
  according to each vendor's official docs); monitor 403, 429, 5xx, challenges.

## Technical verification (after deploying)

Use curl.exe on Windows PowerShell (avoid the curl alias):
```powershell
$site = 'https://windsormedicinenewjersey.com'
curl.exe -I "$site/robots.txt"
curl.exe "$site/robots.txt"
curl.exe "$site/sitemap.xml"
curl.exe -I "$site/hours-of-operation"
curl.exe -A "OAI-SearchBot/1.4" "$site/hours-of-operation"
curl.exe -A "Googlebot" -I "$site/contact-us-directions"
curl.exe -A "bingbot" -I "$site/meet-the-staff"
curl.exe -I "$site/hours"
curl.exe -I "$site/about-us/"
curl.exe -I "$site/about-us.html"
curl.exe -I "$site/index.html"
curl.exe -I "$site/not-a-real-page-seo-test"
curl.exe -I "https://www.windsormedicinenewjersey.com/"
curl.exe -I "$site/forms/new-patient-registration.pdf"
```
Expect 200 on canonical pages/text/XML/templates, 301 on aliases/duplicate URL
versions, 404 on nonexistent paths, X-Robots-Tag: noindex on blank form files.
View Source on every page (not only browser inspector after JavaScript); check
specific page title, canonical, original main content, normal anchor hrefs and
JSON-LD. Inspect with JS disabled. Verify all maps, links and forms work.
Use https://validator.schema.org/ for Schema.org vocabulary and
https://search.google.com/test/rich-results for Google-supported rich results.
A valid medical entity graph does not guarantee a Google rich result.

## Previous Google Sites site and alternate networks

The former Google Sites link was still retrievable via web search at audit
time. Make the new apex HTTPS domain the only official indexed authority.
Where a true permanent page-to-page redirect is supported on a controlled old
domain, use it; do not turn domain forwarding back on for the new primary
domain. Google Sites does not provide the same Apache control. During transition
replace outdated content with a conspicuous move notice linking to the new URL,
and in Google Sites > Publish menu > Publish settings, request that public
search engines not display the site. Google notes this request is not a
guarantee. Once all important links and traffic have migrated, unpublish or
restrict the old published site, retaining editable copies privately. Update
business profiles and directory references. No cross-domain duplicate entries
in the new sitemap. Privacy-network mirrors remain intentional public
information, not private infrastructure; don't add their URLs to the
clearnet sitemap. If they shouldn't be discoverable at all, remove their
public references separately with practice approval.

## Healthcare information boundary

Never treat robots, noindex, obscurity, or a public GitHub repo as access control.
No PHI, credentials, patient charts, completed forms, logs, private keys,
backups, internal hostnames/IPs, admin tools, or EHR links in public files or
metadata. Review existing form binaries manually (including hidden annotations,
embedded data, document properties, old contacts, and filled/signature fields)
and approve photos and public staff names. Only publish blank templates.
Do not store or serve private office data under public_html or in Git history.
If suspected exposure occurs, remove access at the origin and follow the
practice's incident process; search removals do not erase the underlying data.
A future messaging/scheduling feature needs a separate privacy and security
review before implementation; the public static site is not a patient portal.
Do not add tracking pixels or collect PHI for SEO analytics. Access logs should
be access-controlled, minimized and reviewed without publishing patient details.
The public site currently identifies a family relationship for crypto payment
authorization; if anonymity is a concern, review that wording with the practice.
This change does not alter the existing payment policy.

## Official references

- OpenAI crawlers: https://developers.openai.com/api/docs/bots
- Google JavaScript SEO: https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
- Google canonicalization: https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls
- Google sitemaps: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
- Google noindex: https://developers.google.com/search/docs/crawling-indexing/block-indexing
- Google structured data: https://developers.google.com/search/docs/appearance/structured-data/sd-policies
- Google ownership: https://support.google.com/webmasters/answer/9008080
- Google URL Inspection: https://support.google.com/webmasters/answer/9012289
- Bing add/verify: https://www.bing.com/webmasters/help/add-and-verify-site-12184f8b
- Bing sitemaps: https://www.bing.com/webmasters/help/sitemaps-3b5cf6ed
- Google Sites publishing: https://support.google.com/sites/answer/6372880
- React server rendering and hydration: https://react.dev/reference/react-dom/server/renderToString and https://react.dev/reference/react-dom/client/hydrateRoot
- Vite deploy: https://vite.dev/guide/static-deploy.html
- Schema.org: https://schema.org/MedicalOrganization, https://schema.org/MedicalClinic, https://schema.org/Physician, https://schema.org/MedicalSpecialty
- GoDaddy upload: https://www.godaddy.com/help/upload-files-using-my-web-hosting-cpanel-file-manager-3239
- GoDaddy DNS TXT: https://www.godaddy.com/help/add-a-txt-record-19232
- HHS Security Rule: https://www.hhs.gov/hipaa/for-professionals/security/index.html
