# Site Restructure — Phase 1: Navigation, Layout, Homepage, Trust Pages

**Date:** 2026-12-30
**Status:** Approved design, pending spec review
**Scope:** Frontend only (`frontend/`). No backend changes.

## Context

WebPulses AI (www.webpulsesai.com) has 10 tools: 7 website/network tools (`/analyze`, `/headers`,
`/broken-links`, `/dns`, `/ssl`, `/uptime`, `/ip`) and 3 browser-side image tools
(`/image/compress`, `/image/resize`, `/image/convert`). Current problems:

- Homepage is a title plus two card grids; no clear call to action.
- Tool pages only offer "← All tools"; no cross-navigation between tools.
- Each tool page duplicates its own title block and `ToolSeoBlurb`.
- No About / FAQ / Privacy / Contact pages (hurts trust, SEO, and AdSense eligibility).

This is Phase 1 of 4. Later phases (each with its own spec):
2. UX features — Ctrl+K search, local scan history, copy/share results, loading skeletons.
3. Browser-side utility tools — JSON formatter, Base64, QR generator, color picker.
4. New backend website tools — WHOIS/domain age, robots.txt/sitemap, meta/OG preview, redirect chain.

Phase 1 must make adding a tool in Phases 3–4 a matter of one config entry plus its page.

## 1. Tool registry (`src/lib/tools-config.ts`)

Extend `ToolItem`:

```ts
export type ToolCategory = 'website' | 'image' | 'utility';

export type ToolFaq = { question: string; answer: string };

export type ToolItem = {
  href: string;
  title: string;          // card + nav name, e.g. "DNS Lookup"
  description: string;    // one-line card/nav description (existing)
  tagline: string;        // subtitle under the H1 on the tool page
  about: string;          // "About this tool" paragraph (replaces per-layout ToolSeoBlurb text)
  faqs: ToolFaq[];        // 2–3 entries
  related: string[];      // hrefs of 3 related tools
  category: ToolCategory;
  icon: LucideIcon;
  popular?: boolean;      // shown in the homepage "Popular" strip
};
```

Also export:
- `toolCategories`: ordered list of `{ id: ToolCategory; title; description; navLabel }`.
  Categories with zero tools are hidden everywhere (so `utility` appears automatically in Phase 3).
- `getTool(href)`, `getToolsByCategory(id)`, `getRelatedTools(href)` helpers.
- `toolGroups` / `allTools` / `diagnosticsTools` / `imageTools` kept (derived) so existing
  imports keep compiling; remove any that end up unused.

`site-config.ts` `ROUTES` is derived from `allTools` plus static pages (`/`, `/about`, `/faq`,
`/privacy`, and `/contact` only when a contact email is configured) instead of a hand-maintained list. Add `CONTACT_EMAIL` constant (see "Contact email").

## 2. Navigation

### Header (`SiteHeader.tsx`)
- Left: existing logo.
- Center/right (≥ md): one dropdown per non-empty category ("Website Tools ▾", "Image Tools ▾",
  later "Utilities ▾"), then "About" link, then `ThemeToggle`.
- Dropdown panel: each tool as icon + title + description, linking to the tool; active tool highlighted.
- Accessibility: trigger is a `<button aria-expanded aria-controls>`; opens on click (and hover on
  pointer devices is optional, not required); closes on Escape, outside click, and route change;
  focus returns to trigger on Escape.
- New client component `NavDropdown.tsx`.

### Mobile (< md)
- Hamburger button (`aria-label="Open menu"`) replaces the dropdowns.
- Opens a full-width slide-down panel listing each category heading with its tools, then
  About / FAQ / Contact. Closes on link click, Escape, and route change. Body scroll locked while open.
- New client component `MobileNav.tsx`.

### Footer (`SiteFooter.tsx`)
- 4 columns (stacking on mobile): Website Tools, Image Tools (plus Utilities when non-empty),
  Company (About, FAQ, Contact), Legal (Privacy Policy).
- Bottom row: copyright line.
- Generated from the registry, not hardcoded.

## 3. Tool page shell (`ToolPageShell.tsx`)

Server component: `<ToolPageShell href="/dns">{tool UI}</ToolPageShell>`. It renders:

1. Breadcrumb: Home › {Category title} › {Tool title}, with `BreadcrumbList` JSON-LD.
2. H1 (`tool.title`) + tagline.
3. `children` (the existing interactive tool, unchanged).
4. "About this tool" section (`tool.about`).
5. FAQ accordion (`FaqAccordion.tsx`, native `<details>/<summary>`, no JS needed) with
   `FAQPage` JSON-LD.
6. "Related tools" row of `ToolCard`s from `tool.related`.

Migration of all 10 tools:
- Client pages (`dns`, `ssl`, `uptime`, `ip`, `headers`, `broken-links`, `analyze`): move the shell
  into the route's existing `layout.tsx` (server), wrapping `children`; remove the page's own
  title block and the layout's `ToolSeoBlurb`.
- Image pages (server pages): wrap the tool component in the shell directly.
- `ToolSeoBlurb.tsx` is deleted once unused.
- Per-route `metadata` stays in each layout/page (unchanged titles/descriptions).

Tool logic, API calls, and result components are not modified.

## 4. Homepage (`app/page.tsx`)

Sections in order:

1. **Hero** — headline ("Pulse-check any website in seconds"), subtext, large URL input +
   "Analyze" button (`HeroAnalyzeForm.tsx`, client). Submitting navigates to
   `/analyze?url=<encoded>`. Basic validation reuses `lib/url-utils.ts`.
2. **Popular tools** — chips/links for tools with `popular: true`.
3. **Tool categories** — one `ToolGroupSection` per non-empty category (restyled header with icon
   and count), anchored by category id for nav deep links.
4. **Why WebPulses AI** — 4 tiles: Free forever, No signup, Private by design (image tools run
   locally), Fast results.
5. **How it works** — 3 steps: Enter a URL → We run the checks → Get a report (PDF).
6. **FAQ** — 4–5 general questions via `FaqAccordion` + `FAQPage` JSON-LD.

### `/analyze?url=` support
`app/analyze/page.tsx` reads `url` from `useSearchParams()`. If present and valid, it pre-fills the
form and starts the analysis once on mount. Wrapped in `<Suspense>` as Next requires for
`useSearchParams` in client pages. Invalid values pre-fill only, without auto-run.

## 5. Trust pages

All server components using `pageMetadata`, a shared `ContentPage.tsx` wrapper (max-width prose
layout, H1, "Last updated" where relevant), and included in the sitemap.

- **`/about`** — what WebPulses AI is, who it's for (developers, site owners, creators), what the
  tools cover, the free/no-signup promise.
- **`/faq`** — general FAQ section, then each tool's FAQs grouped by category (from the registry),
  with one combined `FAQPage` JSON-LD.
- **`/privacy`** — accurate data flows:
  - Website tools: the URL/domain entered is sent to our API (api.webpulsesai.com), which fetches
    the public target; Analyze also calls Google PageSpeed Insights. Results are not stored.
  - Image tools: processed entirely in the browser; files never uploaded.
  - Analytics: Google Analytics and Vercel Analytics (cookies/identifiers, links to their policies).
  - No accounts, no selling of data; contact email line only if configured. "Last updated" date.
- **`/contact`** — short intro + `mailto:${CONTACT_EMAIL}` button and the address shown as text.

## 6. Out of scope (Phase 1)

Search, history, share links, skeletons, any new tools, backend changes, visual re-theme
(existing color tokens and `wp-*` classes are reused).

## 7. Testing / verification

- `npm run lint` and `npm run build` in `frontend/` pass.
- Manual check on `npm run dev`:
  - Desktop dropdowns: open/close by click, Escape, outside click; keyboard reachable.
  - Mobile menu at 375px width: opens, links navigate and close it.
  - All 10 tool pages render breadcrumb, tool, about, FAQ, related tools; tools still work
    (spot-check DNS against backend and image compress locally).
  - Homepage hero input → `/analyze?url=example.com` auto-starts analysis.
  - Light and dark mode on homepage, a tool page, and a content page.
  - `/sitemap.xml` lists the 4 new pages and all tools.
  - View source on a tool page shows valid `FAQPage` and `BreadcrumbList` JSON-LD.

## Contact email (optional)

The site owner has no contact address yet. `CONTACT_EMAIL` is read from
`NEXT_PUBLIC_CONTACT_EMAIL` (empty by default):

- **Unset:** `/contact` is not built (returns 404 via `notFound()`), and is omitted from the header,
  mobile nav, footer, and sitemap. The Privacy page's contact line is omitted.
- **Set:** everything above appears automatically — no code change, just the Vercel env var
  and a redeploy.

## Follow-ups carried to Phase 2 (from Phase 1 reviews)

- (Task 1) test file excluded from tsc so never type-checked.
- (Task 1) npm test needs Node >=22.18 (type stripping); no engines field in frontend/package.json.
- (Task 1) SiteFooter find(...)! temporary — Task 5 rewrites.
- (Task 1) broken-links about still says "extract every link" (reads as completeness claim).
- (Task 3) H1 lost keywords ("Broken Links", "SSL Check") — optional heading field would restore.
- (Task 3) breadcrumb trail duplicated for JSON-LD and visible component in ToolPageShell.
- (Task 3) ToolCard h2 under Related tools h2 flattens outline.
- (Task 4) mobile active link text-foreground overrides text-accent.
- (Task 4) dropdown stays open on tab-out; two can be open at once.
- (Task 4) mobile Escape doesn't return focus; no focus trap.
- (Task 4) dropdown panel lacks max-h/overflow on short viewports.
- (Task 4) no aria-current on mobile links / About link.
- (Task 4) aria-controls targets unrendered element while closed.
- (Task 4) logo tap on / leaves mobile menu open.
- (Task 4) matchMedia uses 768px vs Tailwind md=48rem (diverges with non-16px root font).
- (Task 5) footer column titles are <p> not headings.
- (Task 6) run/error/finally logic duplicated between auto-run and manual submit in AnalyzeTool.
- (Task 6) ?url read only on mount.
- (Task 7) ToolCard title h2 at same level as category h2 on homepage (see Task 3 minor).
- (Tasks 8+9) group/tool names on About/FAQ are <p> not <h3>.
- (Tasks 8+9) external privacy links open new tab with no hint.
- (Tasks 8+9) duplicate image FAQ question in /faq JSON-LD (plan-accepted).
- (Tasks 8+9) GA4 Enhanced Measurement "history events" may send full URL on router.push — user must disable in GA property (not code-fixable here).
- (Tasks 8+9) GA page_referrer may carry ?url= after full page load.
- (Tasks 8+9) new URL(event.url) in VercelAnalytics beforeSend assumes absolute URL.
- (Task 10) root README Tools table stale (/internet-speed listed, /image/* missing).
- (Task 10) empty untracked dirs frontend/src/app/internet-speed, instant-speed.
- (Residual) `frontend/package.json` engines `>=22.18` may let Vercel pick a newer Node major; README prerequisites still say Node 18+.
