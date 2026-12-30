# Site Restructure Phase 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give WebPulses AI real navigation (dropdowns + mobile menu), a shared tool-page layout (breadcrumb, about, FAQ, related tools), a landing-style homepage with a URL hero, and About / FAQ / Privacy / (optional) Contact pages.

**Architecture:** A single tool registry (`src/lib/tools-config.ts`) drives the header, footer, homepage, sitemap, tool pages and FAQ page. A server component `ToolPageShell` wraps every tool. Client components are used only where interaction is needed (dropdowns, mobile menu, hero form, analyze page). No backend changes.

**Tech Stack:** Next.js 16.2 (App Router — read `frontend/node_modules/next/dist/docs/` before using an unfamiliar API), React 19, Tailwind CSS 4, lucide-react 1.x, next-themes. Node 22 built-in test runner for registry tests.

**Spec:** `docs/superpowers/specs/2026-12-30-site-restructure-phase1-design.md`

## Global Constraints

- All work is in `frontend/`. All commands below run from `frontend/` unless stated.
- Reuse existing design tokens/classes: `bg-surface`, `bg-surface-muted`, `text-foreground`, `text-muted`, `border-border`, `text-accent`, `bg-accent-soft`, `wp-card`, `wp-input`, `wp-btn`, `wp-stat`. No new colors.
- Tool logic, API calls (`src/lib/api.ts`) and result components (`*Results.tsx`, `*Card.tsx`, `image/*Tool.tsx`) are not modified, except `UrlForm.tsx` gains an optional `defaultValue` prop.
- Per-route `metadata` titles/descriptions stay exactly as they are today.
- `CONTACT_EMAIL` comes from `NEXT_PUBLIC_CONTACT_EMAIL`, empty by default. When empty: `/contact` calls `notFound()`, and Contact is omitted from header, mobile nav, footer, sitemap and the Privacy page.
- Categories with zero tools are hidden everywhere.
- Lint rule `react-hooks/set-state-in-effect` is enforced: never call `setState` synchronously inside a `useEffect` body.
- `src/lib/tools-config.ts` must only use `import type` for types and import nothing via `@/` (it is loaded directly by Node in tests).
- Verification gate for every task: `npm test`, `npm run lint`, `npm run build` all pass (from Task 1 on, lint must be clean — Task 4 fixes the pre-existing ThemeToggle error; until then the only allowed lint error is that one in `src/components/ThemeToggle.tsx`).

## File Map

| File | Responsibility |
|------|----------------|
| `src/lib/tools-config.ts` (rewrite) | Tool registry, categories, lookup helpers |
| `src/lib/tools-config.test.ts` (new) | Registry integrity tests |
| `src/lib/site-config.ts` (modify) | `CONTACT_EMAIL`, `companyLinks`, `legalLinks`, derived `ROUTES` |
| `src/lib/structured-data.ts` (new) | `faqJsonLd`, `breadcrumbJsonLd` builders |
| `src/lib/site-faqs.ts` (new) | General FAQ entries (homepage + /faq) |
| `src/components/JsonLd.tsx` (new) | Renders a `<script type="application/ld+json">` |
| `src/components/FaqAccordion.tsx` (new) | `<details>` FAQ list |
| `src/components/Breadcrumb.tsx` (new) | Breadcrumb nav |
| `src/components/ToolPageShell.tsx` (new) | Shared tool page layout |
| `src/components/NavDropdown.tsx` (new) | Desktop category dropdown |
| `src/components/MobileNav.tsx` (new) | Mobile hamburger menu |
| `src/components/SiteHeader.tsx` (rewrite) | Header composition |
| `src/components/ThemeToggle.tsx` (modify) | Fix set-state-in-effect lint error |
| `src/components/SiteFooter.tsx` (rewrite) | 4-column footer |
| `src/components/AnalyzeTool.tsx` (new, moved from `app/analyze/page.tsx`) | Analyze UI + `?url=` auto-run |
| `src/components/UrlForm.tsx` (modify) | Optional `defaultValue` |
| `src/components/HeroAnalyzeForm.tsx` (new) | Homepage URL hero form |
| `src/components/ToolGroupSection.tsx` (modify) | Category header with icon + count |
| `src/components/ContentPage.tsx` (new) | Prose layout for trust pages |
| `src/app/page.tsx` (rewrite) | Homepage |
| `src/app/about/page.tsx`, `faq/page.tsx`, `privacy/page.tsx`, `contact/page.tsx` (new) | Trust pages |
| 7 tool `layout.tsx` + `page.tsx`, 3 image `page.tsx` (modify) | Use `ToolPageShell` |
| `src/components/ToolSeoBlurb.tsx` (delete) | Replaced by shell |
| `src/app/manifest.ts` (modify) | Drop unused import (lint warning) |
| `package.json`, `tsconfig.json`, `.env.local.example`, root `README.md` (modify) | Test script, exclude tests from tsc, document env var |

---

### Task 1: Tool registry + integrity tests

**Files:**
- Rewrite: `src/lib/tools-config.ts`
- Create: `src/lib/tools-config.test.ts`
- Modify: `package.json` (scripts), `tsconfig.json` (exclude)

**Interfaces:**
- Produces:
  - `type ToolCategory = 'website' | 'image' | 'utility'`
  - `type ToolFaq = { question: string; answer: string }`
  - `type ToolItem = { href; title; description; tagline; about; faqs: ToolFaq[]; related: string[]; category: ToolCategory; icon: LucideIcon; popular?: boolean }`
  - `type ToolCategoryInfo = { id: ToolCategory; title: string; navLabel: string; description: string; icon: LucideIcon }`
  - `type ToolGroup = ToolCategoryInfo & { tools: ToolItem[] }`
  - `allTools: ToolItem[]`, `toolGroups: ToolGroup[]` (non-empty categories only, in category order)
  - `getTool(href: string): ToolItem | undefined`
  - `getCategory(id: ToolCategory): ToolCategoryInfo`
  - `getRelatedTools(href: string): ToolItem[]`
  - `popularTools: ToolItem[]`

- [ ] **Step 1: Add the test script and exclude tests from Next's type-check**

In `package.json` `scripts`, add after `"lint": "eslint"`:

```json
    "lint": "eslint",
    "test": "node --no-warnings --test src/lib/*.test.ts"
```

In `tsconfig.json`, change `"exclude": ["node_modules"]` to:

```json
  "exclude": ["node_modules", "**/*.test.ts"]
```

(Node 22 strips TS types natively; the test imports `./tools-config.ts` with its extension, which tsc would reject, hence the exclude.)

- [ ] **Step 2: Write the failing test** — `src/lib/tools-config.test.ts`

```ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  allTools,
  getCategory,
  getRelatedTools,
  getTool,
  popularTools,
  toolGroups,
} from './tools-config.ts';

test('has all 10 existing tools', () => {
  const hrefs = allTools.map((t) => t.href).sort();
  assert.deepEqual(hrefs, [
    '/analyze',
    '/broken-links',
    '/dns',
    '/headers',
    '/image/compress',
    '/image/convert',
    '/image/resize',
    '/ip',
    '/ssl',
    '/uptime',
  ]);
});

test('hrefs are unique', () => {
  const hrefs = allTools.map((t) => t.href);
  assert.equal(new Set(hrefs).size, hrefs.length);
});

test('every tool has copy, 2-3 FAQs and exactly 3 valid related tools', () => {
  for (const tool of allTools) {
    assert.ok(tool.tagline.length > 0, `${tool.href} tagline`);
    assert.ok(tool.about.length > 40, `${tool.href} about`);
    assert.ok(tool.faqs.length >= 2 && tool.faqs.length <= 3, `${tool.href} faqs`);
    for (const faq of tool.faqs) {
      assert.ok(faq.question.endsWith('?'), `${tool.href} question mark`);
      assert.ok(faq.answer.length > 20, `${tool.href} answer`);
    }
    assert.equal(tool.related.length, 3, `${tool.href} related count`);
    for (const href of tool.related) {
      assert.notEqual(href, tool.href, `${tool.href} relates to itself`);
      assert.ok(getTool(href), `${tool.href} related ${href} missing`);
    }
  }
});

test('toolGroups hides empty categories and keeps order', () => {
  assert.deepEqual(
    toolGroups.map((g) => g.id),
    ['website', 'image'],
  );
  assert.equal(toolGroups[0].tools.length, 7);
  assert.equal(toolGroups[1].tools.length, 3);
});

test('helpers', () => {
  assert.equal(getTool('/dns')?.title, 'DNS Lookup');
  assert.equal(getTool('/nope'), undefined);
  assert.equal(getCategory('image').title, 'Image Tools');
  assert.deepEqual(
    getRelatedTools('/dns').map((t) => t.href),
    getTool('/dns')!.related,
  );
  assert.ok(popularTools.length >= 3 && popularTools.length <= 6);
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npm test`
Expected: FAIL — `SyntaxError`/missing export (`getCategory`, `getRelatedTools`, `popularTools`, `getTool` do not exist yet).

- [ ] **Step 4: Rewrite `src/lib/tools-config.ts`**

```ts
import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  FileCode2,
  FileImage,
  Globe,
  ImageIcon,
  Link2Off,
  MapPin,
  Maximize2,
  Network,
  ScanSearch,
  ShieldCheck,
  Shrink,
  Wrench,
} from 'lucide-react';

export type ToolCategory = 'website' | 'image' | 'utility';

export type ToolFaq = { question: string; answer: string };

export type ToolItem = {
  href: string;
  title: string;
  description: string;
  tagline: string;
  about: string;
  faqs: ToolFaq[];
  related: string[];
  category: ToolCategory;
  icon: LucideIcon;
  popular?: boolean;
};

export type ToolCategoryInfo = {
  id: ToolCategory;
  title: string;
  navLabel: string;
  description: string;
  icon: LucideIcon;
};

export type ToolGroup = ToolCategoryInfo & { tools: ToolItem[] };

export const toolCategories: ToolCategoryInfo[] = [
  {
    id: 'website',
    title: 'Website & Network Tools',
    navLabel: 'Website Tools',
    description: 'Analyze sites, check DNS, SSL, uptime, headers, broken links, and IP geolocation.',
    icon: Network,
  },
  {
    id: 'image',
    title: 'Image Tools',
    navLabel: 'Image Tools',
    description: 'Edit images in your browser — no upload to our servers, private and free.',
    icon: ImageIcon,
  },
  {
    id: 'utility',
    title: 'Utilities',
    navLabel: 'Utilities',
    description: 'Handy developer and creator utilities that run in your browser.',
    icon: Wrench,
  },
];

export const allTools: ToolItem[] = [
  {
    href: '/analyze',
    title: 'Analyze Site',
    description: 'SEO, PageSpeed, security headers, tech stack, and PDF report.',
    tagline: 'SEO, PageSpeed, security, tech stack — in one report.',
    about:
      'Run a full website audit in one click — SEO tags, mobile PageSpeed, HTTP security headers, and detected technologies. Ideal for developers, marketers, and site owners who need a quick health check before launch or after changes.',
    faqs: [
      {
        question: 'What does the website analyzer check?',
        answer:
          'It checks on-page SEO (title, meta description, headings, images), Google PageSpeed performance for mobile, HTTP security headers, and the technologies the site uses, then summarizes the results.',
      },
      {
        question: 'Why does the analysis take up to 30 seconds?',
        answer:
          'The speed check runs a real Google PageSpeed Insights test on the page, which loads and measures it like a browser would. That takes longer than the other checks.',
      },
      {
        question: 'Can I download the report?',
        answer:
          'Yes. After the analysis finishes, use the Download PDF button to save a shareable report.',
      },
    ],
    related: ['/headers', '/broken-links', '/ssl'],
    category: 'website',
    icon: ScanSearch,
    popular: true,
  },
  {
    href: '/headers',
    title: 'HTTP Headers',
    description: 'Inspect response headers — security, cache, server, and more.',
    tagline: 'Inspect response headers for any URL.',
    about:
      'Fetch and display HTTP response headers from any public URL. Useful for debugging security headers, caching, redirects, and server configuration.',
    faqs: [
      {
        question: 'What are HTTP response headers?',
        answer:
          'They are metadata a server sends with every response, such as content type, caching rules, cookies, and security policies like Content-Security-Policy and HSTS.',
      },
      {
        question: 'Which security headers should my site have?',
        answer:
          'Common ones are Strict-Transport-Security, Content-Security-Policy, X-Content-Type-Options, X-Frame-Options (or frame-ancestors), and Referrer-Policy.',
      },
    ],
    related: ['/analyze', '/ssl', '/uptime'],
    category: 'website',
    icon: FileCode2,
  },
  {
    href: '/broken-links',
    title: 'Broken Links',
    description: 'Crawl your site and find dead links, images, scripts, and CSS.',
    tagline: 'Find dead links, images, scripts, and stylesheets on your site.',
    about:
      'Enter your site URL and we crawl internal pages (same domain only), extract every link, image, script, and stylesheet, then check each one for 404s and other errors. Great for SEO audits and pre-launch checks.',
    faqs: [
      {
        question: 'How many pages does the broken link checker crawl?',
        answer:
          'It crawls up to 50 pages on the same domain as the URL you enter and checks every link and asset it finds on them.',
      },
      {
        question: 'Why do broken links matter for SEO?',
        answer:
          'Broken links waste crawl budget, frustrate visitors, and can signal a poorly maintained site. Fixing them improves user experience and search visibility.',
      },
    ],
    related: ['/analyze', '/headers', '/uptime'],
    category: 'website',
    icon: Link2Off,
    popular: true,
  },
  {
    href: '/dns',
    title: 'DNS Lookup',
    description: 'View A, AAAA, MX, CNAME, NS, TXT, and SOA records.',
    tagline: 'View DNS records for any domain.',
    about:
      'Query public DNS records for any domain name. Useful for verifying mail servers, CDN setup, domain transfers, and troubleshooting connectivity issues.',
    faqs: [
      {
        question: 'Which DNS record types can I look up?',
        answer: 'A, AAAA, MX, CNAME, NS, TXT, and SOA records are returned for the domain you enter.',
      },
      {
        question: 'Why do my DNS changes not show up yet?',
        answer:
          'DNS changes take time to propagate because resolvers cache records until their TTL expires. This can take from a few minutes up to 48 hours.',
      },
    ],
    related: ['/ssl', '/ip', '/uptime'],
    category: 'website',
    icon: Globe,
    popular: true,
  },
  {
    href: '/ssl',
    title: 'SSL Check',
    description: 'Certificate validity, issuer, expiry, and TLS version.',
    tagline: 'Verify certificate validity and expiry.',
    about:
      'Verify HTTPS certificates before they expire. See issuer details, valid dates, SANs, and TLS version — essential for security audits and production deployments.',
    faqs: [
      {
        question: 'What happens when an SSL certificate expires?',
        answer:
          'Browsers show a security warning and many visitors leave. Renew certificates before the expiry date this tool shows.',
      },
      {
        question: 'What is a SAN on a certificate?',
        answer:
          'Subject Alternative Names list every hostname the certificate is valid for, such as example.com and www.example.com.',
      },
    ],
    related: ['/headers', '/dns', '/analyze'],
    category: 'website',
    icon: ShieldCheck,
  },
  {
    href: '/uptime',
    title: 'Uptime Ping',
    description: 'Check if a site is reachable and how fast it responds.',
    tagline: 'Check if a site is up and measure response time.',
    about:
      'Ping any URL to see if it is reachable and how fast it responds. A simple uptime check for monitoring landing pages, APIs, and production sites.',
    faqs: [
      {
        question: 'Is the site down for everyone or just me?',
        answer:
          'This check runs from our server, not your device. If it reports the site as up, the problem is likely your network, DNS, or browser.',
      },
      {
        question: 'What is a good response time?',
        answer:
          'Under 200 ms is excellent, under 500 ms is good, and anything over 1 second is worth investigating.',
      },
    ],
    related: ['/headers', '/dns', '/ssl'],
    category: 'website',
    icon: Activity,
  },
  {
    href: '/ip',
    title: 'IP / Geolocation',
    description: 'Resolve a domain or IP to location, ISP, and timezone.',
    tagline: 'Look up location and network info for a domain or IP address.',
    about:
      'Look up geolocation and network details for any IP address or domain. Find country, region, ISP, timezone, and coordinates for troubleshooting and analytics.',
    faqs: [
      {
        question: 'How accurate is IP geolocation?',
        answer:
          'Country is usually accurate; city and coordinates are approximate and may point to the ISP or data center rather than an exact address.',
      },
      {
        question: 'Can I look up a domain instead of an IP?',
        answer: 'Yes. Enter a domain and it is resolved to its IP address before the lookup.',
      },
    ],
    related: ['/dns', '/uptime', '/ssl'],
    category: 'website',
    icon: MapPin,
  },
  {
    href: '/image/compress',
    title: 'Compress Image',
    description: 'Reduce file size with adjustable quality — JPG, PNG, or WebP.',
    tagline: 'Shrink file size with adjustable quality.',
    about:
      'Compress photos for web, email, or storage. Adjust quality and format to balance size and clarity — all processing happens locally in your browser.',
    faqs: [
      {
        question: 'Are my images uploaded to a server?',
        answer:
          'No. Compression runs entirely in your browser, so your files never leave your device.',
      },
      {
        question: 'Which format gives the smallest file?',
        answer:
          'WebP usually produces the smallest files at similar quality. JPG is best for maximum compatibility; PNG keeps transparency but is larger.',
      },
    ],
    related: ['/image/resize', '/image/convert', '/analyze'],
    category: 'image',
    icon: Shrink,
    popular: true,
  },
  {
    href: '/image/resize',
    title: 'Resize Image',
    description: 'Scale images to exact width and height with aspect ratio lock.',
    tagline: 'Set width and height in pixels.',
    about:
      'Scale images for social media, thumbnails, or web use. Lock aspect ratio to avoid distortion — fast, free, and private.',
    faqs: [
      {
        question: 'Will resizing distort my image?',
        answer:
          'Not if aspect ratio lock is on — changing the width updates the height proportionally, and vice versa.',
      },
      {
        question: 'Are my images uploaded to a server?',
        answer: 'No. Resizing happens entirely in your browser.',
      },
    ],
    related: ['/image/compress', '/image/convert', '/analyze'],
    category: 'image',
    icon: Maximize2,
  },
  {
    href: '/image/convert',
    title: 'Convert Format',
    description: 'Convert between PNG, JPG, and WebP in one click.',
    tagline: 'Switch between PNG, JPG, and WebP.',
    about:
      'Convert image formats without desktop software. Perfect when you need PNG transparency, JPEG compatibility, or modern WebP compression.',
    faqs: [
      {
        question: 'Which image formats are supported?',
        answer: 'You can convert between PNG, JPG, and WebP.',
      },
      {
        question: 'What happens to transparency when converting to JPG?',
        answer:
          'JPG does not support transparency, so transparent areas are filled with a solid background. Use PNG or WebP to keep transparency.',
      },
    ],
    related: ['/image/compress', '/image/resize', '/analyze'],
    category: 'image',
    icon: FileImage,
  },
];

export function getTool(href: string): ToolItem | undefined {
  return allTools.find((t) => t.href === href);
}

export function getCategory(id: ToolCategory): ToolCategoryInfo {
  const category = toolCategories.find((c) => c.id === id);
  if (!category) throw new Error(`Unknown tool category: ${id}`);
  return category;
}

export function getRelatedTools(href: string): ToolItem[] {
  const tool = getTool(href);
  if (!tool) return [];
  return tool.related.map(getTool).filter((t): t is ToolItem => Boolean(t));
}

export const toolGroups: ToolGroup[] = toolCategories
  .map((c) => ({ ...c, tools: allTools.filter((t) => t.category === c.id) }))
  .filter((g) => g.tools.length > 0);

export const popularTools: ToolItem[] = allTools.filter((t) => t.popular);
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `npm test`
Expected: PASS — 5 tests, 0 failures.

- [ ] **Step 6: Fix existing consumers so the build compiles**

`diagnosticsTools` and `imageTools` no longer exist. `SiteFooter.tsx` imports them — replace its import and two `.map` sources temporarily (Task 5 rewrites this file):

```ts
import { toolGroups } from '@/lib/tools-config';
```
```tsx
// replace `diagnosticsTools.map(` with:
toolGroups.find((g) => g.id === 'website')!.tools.map(
// replace `imageTools.map(` with:
toolGroups.find((g) => g.id === 'image')!.tools.map(
```
The homepage uses `toolGroups` with `group.id`/`group.title`/`group.description`/`group.tools`, which still exist. The header links `#diagnostics` — leave it; Task 4 rewrites the header.

Run: `npm run build`
Expected: build succeeds.

- [ ] **Step 7: Commit**

```bash
git add package.json tsconfig.json src/lib/tools-config.ts src/lib/tools-config.test.ts src/components/SiteFooter.tsx
git commit -m "feat: tool registry with categories, FAQs, related tools and tests"
```

---

### Task 2: Site config — contact email, link lists, derived routes

**Files:**
- Modify: `src/lib/site-config.ts`
- Modify: `src/app/manifest.ts:1` (remove unused `SITE_URL` import)
- Modify: `.env.local.example`

**Interfaces:**
- Consumes: `allTools` from `@/lib/tools-config`
- Produces:
  - `CONTACT_EMAIL: string` (`''` when unset)
  - `type SiteLink = { href: string; label: string }`
  - `companyLinks: SiteLink[]` — About, FAQ, and Contact only if `CONTACT_EMAIL`
  - `legalLinks: SiteLink[]` — Privacy Policy
  - `ROUTES` — same shape as today, now derived

- [ ] **Step 1: Edit `src/lib/site-config.ts`**

Add after the `import type { Metadata } from 'next';` line:

```ts
import { allTools } from '@/lib/tools-config';
```

Add after `SITE_DESCRIPTION`:

```ts
export const CONTACT_EMAIL = (process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? '').trim();

export type SiteLink = { href: string; label: string };

export const companyLinks: SiteLink[] = [
  { href: '/about', label: 'About' },
  { href: '/faq', label: 'FAQ' },
  ...(CONTACT_EMAIL ? [{ href: '/contact', label: 'Contact' }] : []),
];

export const legalLinks: SiteLink[] = [{ href: '/privacy', label: 'Privacy Policy' }];
```

Replace the whole `export const ROUTES = [ ... ];` block with:

```ts
type Route = {
  path: string;
  priority: number;
  changeFrequency: 'weekly' | 'monthly' | 'yearly';
};

export const ROUTES: Route[] = [
  { path: '/', priority: 1, changeFrequency: 'weekly' },
  ...allTools.map((t) => ({ path: t.href, priority: 0.9, changeFrequency: 'weekly' as const })),
  ...[...companyLinks, ...legalLinks].map((l) => ({
    path: l.href,
    priority: 0.5,
    changeFrequency: 'monthly' as const,
  })),
];
```

- [ ] **Step 2: Fix manifest lint warning**

In `src/app/manifest.ts` line 1, change
`import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site-config';`
to
`import { SITE_DESCRIPTION, SITE_NAME } from '@/lib/site-config';`

- [ ] **Step 3: Document the env var** — append to `.env.local.example`:

```
# Contact email shown on /contact and /privacy (optional — leave unset to hide the Contact page)
# NEXT_PUBLIC_CONTACT_EMAIL=contact@webpulsesai.com
```

- [ ] **Step 4: Verify**

Run: `npm run build`
Expected: succeeds. Then `npm run start` (or `npm run dev`) and open `http://localhost:3000/sitemap.xml`: lists `/`, the 10 tools, `/about`, `/faq`, `/privacy`; **no** `/contact`. (These pages 404 until Task 8 — expected.)

- [ ] **Step 5: Commit**

```bash
git add src/lib/site-config.ts src/app/manifest.ts .env.local.example
git commit -m "feat: optional contact email, site link lists and derived sitemap routes"
```

---

### Task 3: Tool page shell + migrate all 10 tool pages

**Files:**
- Create: `src/lib/structured-data.ts`, `src/components/JsonLd.tsx`, `src/components/FaqAccordion.tsx`, `src/components/Breadcrumb.tsx`, `src/components/ToolPageShell.tsx`
- Modify: `src/app/{analyze,headers,broken-links,dns,ssl,uptime,ip}/layout.tsx` and their `page.tsx`
- Modify: `src/app/image/{compress,resize,convert}/page.tsx`
- Delete: `src/components/ToolSeoBlurb.tsx`

**Interfaces:**
- Consumes: `getTool`, `getCategory`, `getRelatedTools`, `ToolFaq` (Task 1); `SITE_URL` (site-config); existing `ToolCard` (props = `ToolItem`; it reads `href`, `title`, `description`, `icon`).
- Produces:
  - `faqJsonLd(faqs: ToolFaq[]): object`
  - `breadcrumbJsonLd(items: { name: string; href: string }[]): object`
  - `<JsonLd data={object} />`
  - `<FaqAccordion faqs={ToolFaq[]} />`
  - `<Breadcrumb items={{ name: string; href?: string }[]} />` (last item has no href)
  - `<ToolPageShell href="/dns">{children}</ToolPageShell>` — renders the `<main>`

- [ ] **Step 1: `src/lib/structured-data.ts`**

```ts
import type { ToolFaq } from '@/lib/tools-config';
import { SITE_URL } from '@/lib/site-config';

export function faqJsonLd(faqs: ToolFaq[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };
}

export function breadcrumbJsonLd(items: { name: string; href: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.href === '/' ? SITE_URL : `${SITE_URL}${item.href}`,
    })),
  };
}
```

- [ ] **Step 2: `src/components/JsonLd.tsx`**

```tsx
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
```

- [ ] **Step 3: `src/components/FaqAccordion.tsx`**

```tsx
import { ChevronDown } from 'lucide-react';
import type { ToolFaq } from '@/lib/tools-config';

export function FaqAccordion({ faqs }: { faqs: ToolFaq[] }) {
  return (
    <div className="wp-card divide-y divide-border">
      {faqs.map((faq) => (
        <details key={faq.question} className="group px-5 py-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-foreground [&::-webkit-details-marker]:hidden">
            {faq.question}
            <ChevronDown className="h-4 w-4 shrink-0 text-muted transition-transform group-open:rotate-180" />
          </summary>
          <p className="mt-3 text-sm leading-relaxed text-muted">{faq.answer}</p>
        </details>
      ))}
    </div>
  );
}
```

- [ ] **Step 4: `src/components/Breadcrumb.tsx`**

```tsx
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export type BreadcrumbItem = { name: string; href?: string };

export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((item, i) => (
          <li key={item.name} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="h-3.5 w-3.5" aria-hidden />}
            {item.href ? (
              <Link href={item.href} className="hover:text-accent transition-colors">
                {item.name}
              </Link>
            ) : (
              <span aria-current="page" className="text-foreground">
                {item.name}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
```

- [ ] **Step 5: `src/components/ToolPageShell.tsx`**

```tsx
import { notFound } from 'next/navigation';
import { Breadcrumb } from '@/components/Breadcrumb';
import { FaqAccordion } from '@/components/FaqAccordion';
import { JsonLd } from '@/components/JsonLd';
import { ToolCard } from '@/components/ToolCard';
import { breadcrumbJsonLd, faqJsonLd } from '@/lib/structured-data';
import { getCategory, getRelatedTools, getTool } from '@/lib/tools-config';

export function ToolPageShell({ href, children }: { href: string; children: React.ReactNode }) {
  const tool = getTool(href);
  if (!tool) notFound();
  const category = getCategory(tool.category);
  const related = getRelatedTools(href);

  return (
    <main className="flex-1 px-4 py-8 sm:px-8">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Home', href: '/' },
          { name: category.title, href: `/#${category.id}` },
          { name: tool.title, href: tool.href },
        ])}
      />
      <JsonLd data={faqJsonLd(tool.faqs)} />

      <div className="mx-auto max-w-6xl">
        <Breadcrumb
          items={[
            { name: 'Home', href: '/' },
            { name: category.title, href: `/#${category.id}` },
            { name: tool.title },
          ]}
        />
      </div>

      <header className="mx-auto mb-8 mt-6 max-w-2xl text-center">
        <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-accent-soft text-accent">
          <tool.icon className="h-6 w-6" strokeWidth={2} />
        </span>
        <h1 className="text-3xl font-bold text-foreground">{tool.title}</h1>
        <p className="mt-2 text-muted">{tool.tagline}</p>
      </header>

      {children}

      <div className="mx-auto mt-16 max-w-3xl space-y-12">
        <section>
          <h2 className="mb-3 text-xl font-semibold text-foreground">About this tool</h2>
          <p className="leading-relaxed text-muted">{tool.about}</p>
        </section>

        <section>
          <h2 className="mb-4 text-xl font-semibold text-foreground">Frequently asked questions</h2>
          <FaqAccordion faqs={tool.faqs} />
        </section>
      </div>

      {related.length > 0 && (
        <section className="mx-auto mt-12 max-w-5xl">
          <h2 className="mb-4 text-xl font-semibold text-foreground">Related tools</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((t) => (
              <ToolCard key={t.href} {...t} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
```

Note: `ToolCard` renders its title as `<h2>`; under the "Related tools" `<h2>` that is acceptable for Phase 1 and keeps `ToolCard` unchanged.

- [ ] **Step 6: Migrate the 7 website tool layouts**

For each of `analyze`, `headers`, `broken-links`, `dns`, `ssl`, `uptime`, `ip`: keep the `metadata` export exactly as-is, remove the `ToolSeoBlurb` import, add the shell import, and replace the default export. Example for `src/app/dns/layout.tsx` (use the matching href per route: `/analyze`, `/headers`, `/broken-links`, `/dns`, `/ssl`, `/uptime`, `/ip`; keep each file's existing function name):

```tsx
import type { Metadata } from 'next';
import { ToolPageShell } from '@/components/ToolPageShell';
import { pageMetadata } from '@/lib/site-config';

export const metadata: Metadata = pageMetadata({
  title: 'DNS Lookup Tool',
  description:
    'Look up DNS records for any domain — A, AAAA, MX, CNAME, NS, TXT, and SOA records instantly.',
  path: '/dns',
});

export default function DnsLayout({ children }: { children: React.ReactNode }) {
  return <ToolPageShell href="/dns">{children}</ToolPageShell>;
}
```

- [ ] **Step 7: Strip the title block and `<main>` from the 7 website tool pages**

In each `src/app/{analyze,headers,broken-links,dns,ssl,uptime,ip}/page.tsx`:
1. Replace the outer `<main className="flex-1 p-8">` with `<div>` and its closing `</main>` with `</div>`.
2. Delete the first child block `<div className="text-center mb-8"> <h1>…</h1> <p>…</p> </div>` (the shell now renders the H1 and tagline).

Example result for `src/app/dns/page.tsx` return:

```tsx
  return (
    <div>
      <div className="flex justify-center mb-8">
        <DomainForm
          loading={loading}
          onSubmit={async (domain) => {
            /* unchanged */
          }}
        />
      </div>
      {error && <p className="text-center text-red-600">{error}</p>}
      {result && <DnsResults result={result} />}
    </div>
  );
```

(The analyze page is moved to a component in Task 6; for now just apply the same two edits to it.)

Run: `grep -rn "<h1" src/app --include=page.tsx`
Expected: no matches under the 7 website tool folders.

- [ ] **Step 8: Migrate the 3 image pages**

`src/app/image/compress/page.tsx`:

```tsx
import type { Metadata } from 'next';
import { ToolPageShell } from '@/components/ToolPageShell';
import { CompressImageTool } from '@/components/image/CompressImageTool';
import { pageMetadata } from '@/lib/site-config';

export const metadata: Metadata = pageMetadata({
  title: 'Compress Image Online',
  description: 'Reduce image file size with adjustable quality. Export as JPG, PNG, or WebP — free and private.',
  path: '/image/compress',
});

export default function CompressImagePage() {
  return (
    <ToolPageShell href="/image/compress">
      <CompressImageTool />
    </ToolPageShell>
  );
}
```

`src/app/image/resize/page.tsx`:

```tsx
import type { Metadata } from 'next';
import { ToolPageShell } from '@/components/ToolPageShell';
import { ResizeImageTool } from '@/components/image/ResizeImageTool';
import { pageMetadata } from '@/lib/site-config';

export const metadata: Metadata = pageMetadata({
  title: 'Resize Image Online',
  description: 'Resize images to exact dimensions with optional aspect ratio lock. Free browser-based tool.',
  path: '/image/resize',
});

export default function ResizeImagePage() {
  return (
    <ToolPageShell href="/image/resize">
      <ResizeImageTool />
    </ToolPageShell>
  );
}
```

`src/app/image/convert/page.tsx`:

```tsx
import type { Metadata } from 'next';
import { ToolPageShell } from '@/components/ToolPageShell';
import { ConvertImageTool } from '@/components/image/ConvertImageTool';
import { pageMetadata } from '@/lib/site-config';

export const metadata: Metadata = pageMetadata({
  title: 'Convert Image Format',
  description: 'Convert images between PNG, JPG, and WebP online. Free, private, runs in your browser.',
  path: '/image/convert',
});

export default function ConvertImagePage() {
  return (
    <ToolPageShell href="/image/convert">
      <ConvertImageTool />
    </ToolPageShell>
  );
}
```

- [ ] **Step 9: Delete `ToolSeoBlurb`**

Run: `grep -rn "ToolSeoBlurb" src` → expected: only `src/components/ToolSeoBlurb.tsx` itself. Then `git rm src/components/ToolSeoBlurb.tsx`.

- [ ] **Step 10: Verify**

Run: `npm test && npm run build`
Expected: both pass. Run `npm run lint` — only the pre-existing ThemeToggle error.
Run `npm run dev` (with backend on :3001 if available) and open `/dns` and `/image/compress`: breadcrumb, icon + H1 + tagline, tool, About, FAQ (click to expand), 3 related cards. DNS lookup of `example.com` still returns records; image compress still works. View source on `/dns`: contains `"@type":"FAQPage"` and `"@type":"BreadcrumbList"`.

- [ ] **Step 11: Commit**

```bash
git add -A src
git commit -m "feat: shared tool page shell with breadcrumb, FAQ, related tools and JSON-LD"
```

---

### Task 4: Header — desktop dropdowns, mobile menu, ThemeToggle lint fix

**Files:**
- Create: `src/components/NavDropdown.tsx`, `src/components/MobileNav.tsx`
- Rewrite: `src/components/SiteHeader.tsx`
- Modify: `src/components/ThemeToggle.tsx`

**Interfaces:**
- Consumes: `toolGroups`, `ToolGroup` (Task 1); `companyLinks` (Task 2)
- Produces: `<NavDropdown group={ToolGroup} />`, `<MobileNav />`

Design note: open state is stored as "the pathname it was opened on" (`openOn`), and `open = openOn === pathname`. Navigating changes the pathname, which closes the menu without any effect calling `setState`.

- [ ] **Step 1: Fix `src/components/ThemeToggle.tsx`** (pre-existing lint error)

Replace the imports and the `mounted` logic:

```tsx
'use client';

import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';
import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);

  if (!mounted) {
    return <span className="h-9 w-9" aria-hidden />;
  }
  // ...rest of the component unchanged
```

Run: `npm run lint`
Expected: 0 errors, 0 warnings.

- [ ] **Step 2: `src/components/NavDropdown.tsx`**

```tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type { ToolGroup } from '@/lib/tools-config';

export function NavDropdown({ group }: { group: ToolGroup }) {
  const pathname = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const active = group.tools.some((t) => t.href === pathname);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpenOn(null);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpenOn(null);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpenOn(open ? null : pathname)}
        className={`flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:text-accent ${
          active || open ? 'text-accent' : 'text-muted'
        }`}
      >
        {group.navLabel}
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div
          id={panelId}
          className="absolute left-1/2 top-full z-20 mt-2 w-[22rem] -translate-x-1/2 wp-card p-2 shadow-lg"
        >
          <ul>
            {group.tools.map((tool) => (
              <li key={tool.href}>
                <Link
                  href={tool.href}
                  onClick={() => setOpenOn(null)}
                  aria-current={tool.href === pathname ? 'page' : undefined}
                  className={`flex gap-3 rounded-lg p-3 transition-colors hover:bg-surface-muted ${
                    tool.href === pathname ? 'bg-surface-muted' : ''
                  }`}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
                    <tool.icon className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-sm font-medium text-foreground">{tool.title}</span>
                    <span className="block text-xs leading-snug text-muted">{tool.description}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
```

(`setOpenOn` inside event-listener callbacks is fine for the lint rule — it is not synchronous in the effect body.)

- [ ] **Step 3: `src/components/MobileNav.tsx`**

```tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { companyLinks } from '@/lib/site-config';
import { toolGroups } from '@/lib/tools-config';

export function MobileNav() {
  const pathname = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const close = () => setOpenOn(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpenOn(null);
    }
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        aria-controls="mobile-nav"
        onClick={() => setOpenOn(open ? null : pathname)}
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted hover:text-accent hover:bg-surface-muted transition-colors"
      >
        {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </button>
      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="absolute inset-x-0 top-full z-20 h-[calc(100dvh-100%)] overflow-y-auto border-t border-border bg-surface px-6 py-6"
        >
          {toolGroups.map((group) => (
            <div key={group.id} className="mb-6">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
                {group.navLabel}
              </p>
              <ul className="space-y-1">
                {group.tools.map((tool) => (
                  <li key={tool.href}>
                    <Link
                      href={tool.href}
                      onClick={close}
                      className={`flex items-center gap-3 rounded-lg px-2 py-2 text-foreground hover:bg-surface-muted ${
                        tool.href === pathname ? 'bg-surface-muted text-accent' : ''
                      }`}
                    >
                      <tool.icon className="h-4 w-4 text-accent" />
                      {tool.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <ul className="space-y-1 border-t border-border pt-4">
            {companyLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={close}
                  className="block rounded-lg px-2 py-2 text-foreground hover:bg-surface-muted"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
```

Positioning: the panel is `absolute` relative to the sticky `<header>` (its nearest positioned ancestor), so `top-full` sits right under the header and `100%` in the height calc is the header height. Do **not** use `fixed` — the header's `backdrop-blur` makes it the containing block for fixed descendants, so `fixed inset-0` would be clipped to the header.

- [ ] **Step 4: Rewrite `src/components/SiteHeader.tsx`**

```tsx
import Link from 'next/link';
import { Activity } from 'lucide-react';
import { MobileNav } from '@/components/MobileNav';
import { NavDropdown } from '@/components/NavDropdown';
import { ThemeToggle } from '@/components/ThemeToggle';
import { toolGroups } from '@/lib/tools-config';

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
        <Link
          href="/"
          className="flex items-center gap-2 text-xl font-bold tracking-tight text-foreground transition-colors hover:text-accent"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
            <Activity className="h-4 w-4" strokeWidth={2.5} />
          </span>
          WebPulses <span className="text-accent">AI</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {toolGroups.map((group) => (
            <NavDropdown key={group.id} group={group} />
          ))}
          <Link
            href="/about"
            className="rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:text-accent"
          >
            About
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
```

(The header is now a server component; `'use client'` and `usePathname` are removed — the client parts live in `NavDropdown`/`MobileNav`.)

- [ ] **Step 5: Verify**

Run: `npm test && npm run lint && npm run build` — all pass, lint clean.
In `npm run dev`:
- ≥768px: "Website Tools ▾" opens a panel with 7 tools; clicking outside closes; Escape closes and focus returns to the button; Tab reaches each link; clicking a tool navigates and the panel is closed on the new page; current tool highlighted.
- 375px (devtools): dropdowns hidden, hamburger visible; opens full panel, page behind doesn't scroll, tapping a link navigates and closes; Escape closes.
- Toggle dark mode — panels readable in both themes.

- [ ] **Step 6: Commit**

```bash
git add src/components/NavDropdown.tsx src/components/MobileNav.tsx src/components/SiteHeader.tsx src/components/ThemeToggle.tsx
git commit -m "feat: header dropdown navigation and mobile menu"
```

---

### Task 5: Footer

**Files:**
- Rewrite: `src/components/SiteFooter.tsx`

**Interfaces:**
- Consumes: `toolGroups` (Task 1); `companyLinks`, `legalLinks`, `SITE_NAME` (Task 2)

- [ ] **Step 1: Rewrite `src/components/SiteFooter.tsx`**

```tsx
import Link from 'next/link';
import { companyLinks, legalLinks, SITE_NAME, type SiteLink } from '@/lib/site-config';
import { toolGroups } from '@/lib/tools-config';

function FooterColumn({ title, links }: { title: string; links: SiteLink[] }) {
  return (
    <nav aria-label={title}>
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">{title}</p>
      <ul className="space-y-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="text-sm text-muted transition-colors hover:text-accent">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteFooter() {
  const columns = [
    ...toolGroups.map((g) => ({
      title: g.navLabel,
      links: g.tools.map((t) => ({ href: t.href, label: t.title })),
    })),
    { title: 'Company', links: companyLinks },
    { title: 'Legal', links: legalLinks },
  ];

  return (
    <footer className="mt-auto border-t border-border bg-surface/50">
      <div className="mx-auto max-w-6xl space-y-8 px-6 py-10">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {columns.map((c) => (
            <FooterColumn key={c.title} title={c.title} links={c.links} />
          ))}
        </div>
        <p className="border-t border-border pt-6 text-center text-xs text-muted">
          © {new Date().getFullYear()} {SITE_NAME} — free website & image tools.
        </p>
      </div>
    </footer>
  );
}
```

(With a third category in Phase 3 there will be 5 columns; `md:grid-cols-4` wraps the 5th — acceptable, revisit in Phase 3.)

- [ ] **Step 2: Verify**

Run: `npm run lint && npm run build` — pass. In dev: footer shows Website Tools (7), Image Tools (3), Company (About, FAQ), Legal (Privacy Policy); 2 columns on mobile, 4 on desktop.

- [ ] **Step 3: Commit**

```bash
git add src/components/SiteFooter.tsx
git commit -m "feat: four-column footer driven by the tool registry"
```

---

### Task 6: Analyze page `?url=` support

**Files:**
- Create: `src/components/AnalyzeTool.tsx` (content moved from `src/app/analyze/page.tsx`)
- Rewrite: `src/app/analyze/page.tsx`
- Modify: `src/components/UrlForm.tsx`

**Interfaces:**
- Consumes: `validateUrlInput(input: string): string` (throws on invalid) from `@/lib/url-utils`; `analyzeUrl` from `@/lib/api`
- Produces: `/analyze?url=<encoded>` auto-runs when valid; `UrlForm` prop `defaultValue?: string`

- [ ] **Step 1: Add `defaultValue` to `UrlForm`**

In `src/components/UrlForm.tsx`, add to the props destructuring and type:

```tsx
  loadingLabel = 'Analyzing…',
  defaultValue,
}: {
  onSubmit: (url: string) => void;
  loading: boolean;
  submitLabel?: string;
  loadingLabel?: string;
  defaultValue?: string;
}) {
```

and on the `<input>` add `defaultValue={defaultValue}`.

- [ ] **Step 2: Create `src/components/AnalyzeTool.tsx`**

```tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { analyzeUrl } from '@/lib/api';
import { validateUrlInput } from '@/lib/url-utils';
import { AnalysisReport } from '@/types/analysis';
import { UrlForm } from '@/components/UrlForm';
import { SummaryCard } from '@/components/SummaryCard';
import { SeoCard } from '@/components/SeoCard';
import { SpeedCard } from '@/components/SpeedCard';
import { SecurityCard } from '@/components/SecurityCard';
import { TechStackCard } from '@/components/TechStackCard';

function parseUrlParam(raw: string | null): { prefill: string; valid: string | null } {
  if (!raw) return { prefill: '', valid: null };
  try {
    return { prefill: raw, valid: validateUrlInput(raw) };
  } catch {
    return { prefill: raw, valid: null };
  }
}

export function AnalyzeTool() {
  const searchParams = useSearchParams();
  const [{ prefill, valid: initialUrl }] = useState(() => parseUrlParam(searchParams.get('url')));
  const [loading, setLoading] = useState(initialUrl !== null);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const autoRan = useRef(false);

  useEffect(() => {
    if (!initialUrl || autoRan.current) return;
    autoRan.current = true;
    analyzeUrl(initialUrl)
      .then(setReport)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : 'Something went wrong'))
      .finally(() => setLoading(false));
  }, [initialUrl]);

  return (
    <div>
      <div className="flex justify-center mb-8">
        <UrlForm
          loading={loading}
          defaultValue={prefill}
          onSubmit={async (url) => {
            setLoading(true);
            setError(null);
            setReport(null);
            try {
              setReport(await analyzeUrl(url));
            } catch (e) {
              setError(e instanceof Error ? e.message : 'Something went wrong');
            } finally {
              setLoading(false);
            }
          }}
        />
      </div>
      {loading && <p className="text-center text-muted">Analyzing… speed checks can take up to 30 seconds</p>}
      {error && <p className="text-center text-red-600">{error}</p>}
      {report && (
        <section className="max-w-6xl mx-auto space-y-6">
          <SummaryCard report={report} />
          <div className="grid md:grid-cols-2 gap-4">
            <SeoCard data={report.seo} />
            <SpeedCard data={report.speed} />
            <SecurityCard data={report.security} />
            <TechStackCard data={report.techStack} />
          </div>
        </section>
      )}
    </div>
  );
}
```

Before relying on it, compare against the current `src/app/analyze/page.tsx`: the JSX below the form must match what's there now (it's moved, not changed). If the current file differs from the snippet (e.g. a `DownloadPdfButton` inside `SummaryCard`), keep the current file's JSX.

- [ ] **Step 3: Rewrite `src/app/analyze/page.tsx`**

```tsx
import { Suspense } from 'react';
import { AnalyzeTool } from '@/components/AnalyzeTool';

export default function AnalyzePage() {
  return (
    <Suspense fallback={<p className="text-center text-muted">Loading…</p>}>
      <AnalyzeTool />
    </Suspense>
  );
}
```

(`useSearchParams` in a prerendered route must be under `<Suspense>` or the production build fails — see `node_modules/next/dist/docs/01-app/03-api-reference/04-functions/use-search-params.md`.)

- [ ] **Step 4: Verify**

Run: `npm run lint && npm run build` — pass (no "Missing Suspense boundary" error).
With backend running: `/analyze?url=example.com` → input shows `example.com`, "Analyzing…" appears immediately, report renders. `/analyze?url=%20not%20a%20url%20` → prefilled, no auto-run. `/analyze` → empty form, works as before.

- [ ] **Step 5: Commit**

```bash
git add src/components/AnalyzeTool.tsx src/app/analyze/page.tsx src/components/UrlForm.tsx
git commit -m "feat: analyze page accepts ?url= and auto-runs"
```

---

### Task 7: Homepage

**Files:**
- Create: `src/components/HeroAnalyzeForm.tsx`, `src/lib/site-faqs.ts`
- Modify: `src/components/ToolGroupSection.tsx`
- Rewrite: `src/app/page.tsx`

**Interfaces:**
- Consumes: `toolGroups`, `popularTools`, `ToolGroup` (Task 1); `FaqAccordion`, `JsonLd`, `faqJsonLd` (Task 3); `validateUrlInput`
- Produces: `generalFaqs: ToolFaq[]` (used by Task 9)

- [ ] **Step 1: `src/lib/site-faqs.ts`**

```ts
import type { ToolFaq } from '@/lib/tools-config';

export const generalFaqs: ToolFaq[] = [
  {
    question: 'Is WebPulses AI free?',
    answer: 'Yes. Every tool is free to use with no signup, no account, and no usage limits for normal use.',
  },
  {
    question: 'Do I need to create an account?',
    answer: 'No. Open any tool and use it straight away — there are no accounts.',
  },
  {
    question: 'Are my images uploaded anywhere?',
    answer:
      'No. Image tools (compress, resize, convert) run entirely in your browser, so your files never leave your device.',
  },
  {
    question: 'What happens to the URLs I check?',
    answer:
      'Website tools send the URL or domain to our API, which checks the public site and returns the result. We do not store your results.',
  },
  {
    question: 'Why is the first check sometimes slow?',
    answer:
      'Our API sleeps when idle to keep the service free. The first request after a quiet period can take up to a minute while it wakes up; later checks are fast.',
  },
];
```

- [ ] **Step 2: `src/components/HeroAnalyzeForm.tsx`**

```tsx
'use client';

import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { validateUrlInput } from '@/lib/url-utils';

export function HeroAnalyzeForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="mx-auto w-full max-w-2xl">
      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          setError(null);
          const raw = String(new FormData(e.currentTarget).get('url') ?? '').trim();
          if (!raw) return;
          try {
            router.push(`/analyze?url=${encodeURIComponent(validateUrlInput(raw))}`);
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Please enter a valid URL');
          }
        }}
      >
        <label htmlFor="hero-url" className="sr-only">
          Website URL
        </label>
        <input
          id="hero-url"
          name="url"
          type="text"
          required
          inputMode="url"
          autoComplete="url"
          placeholder="Enter a website, e.g. example.com"
          className="wp-input py-3.5 text-lg"
        />
        <button type="submit" className="wp-btn flex items-center justify-center gap-2 py-3.5 text-lg">
          Analyze <ArrowRight className="h-5 w-5" />
        </button>
      </form>
      {error && <p className="mt-2 text-center text-sm text-red-600">{error}</p>}
    </div>
  );
}
```

- [ ] **Step 3: Update `src/components/ToolGroupSection.tsx`**

```tsx
import { ToolCard } from '@/components/ToolCard';
import type { ToolGroup } from '@/lib/tools-config';

export function ToolGroupSection({ group }: { group: ToolGroup }) {
  return (
    <section id={group.id} className="scroll-mt-24">
      <div className="mb-6 flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
          <group.icon className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            {group.title}{' '}
            <span className="align-middle text-sm font-medium text-muted">({group.tools.length})</span>
          </h2>
          <p className="mt-1 text-muted">{group.description}</p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {group.tools.map((tool) => (
          <ToolCard key={tool.href} {...tool} />
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Rewrite `src/app/page.tsx`**

```tsx
import type { Metadata } from 'next';
import Link from 'next/link';
import { FileDown, Gift, Lock, ScanSearch, UserX, Zap, type LucideIcon } from 'lucide-react';
import { FaqAccordion } from '@/components/FaqAccordion';
import { HeroAnalyzeForm } from '@/components/HeroAnalyzeForm';
import { JsonLd } from '@/components/JsonLd';
import { ToolGroupSection } from '@/components/ToolGroupSection';
import { pageMetadata } from '@/lib/site-config';
import { generalFaqs } from '@/lib/site-faqs';
import { faqJsonLd } from '@/lib/structured-data';
import { popularTools, toolGroups } from '@/lib/tools-config';

export const metadata: Metadata = pageMetadata({
  title: 'Free Website Diagnostics Tools',
  description:
    'Free online tools — website SEO analysis, HTTP headers, DNS, SSL, uptime, IP lookup, and image editing (compress, resize, convert).',
});

const features: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Gift, title: 'Free forever', text: 'Every tool is free, with no trials or paywalls.' },
  { icon: UserX, title: 'No signup', text: 'No accounts, no email — open a tool and go.' },
  { icon: Lock, title: 'Private by design', text: 'Image tools run in your browser; files never leave your device.' },
  { icon: Zap, title: 'Fast results', text: 'Most checks finish in seconds, with clear, readable output.' },
];

const steps: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: ScanSearch, title: 'Enter a URL', text: 'Paste any public website address into the box above.' },
  { icon: Zap, title: 'We run the checks', text: 'SEO, PageSpeed, security headers and tech stack — in parallel.' },
  { icon: FileDown, title: 'Get your report', text: 'Review the scores and fixes, then download a PDF to share.' },
];

export default function HubPage() {
  return (
    <main className="flex-1">
      <JsonLd data={faqJsonLd(generalFaqs)} />

      {/* Hero */}
      <section className="border-b border-border bg-gradient-to-b from-accent-soft/40 to-transparent px-4 pb-16 pt-16 sm:px-8 sm:pt-24">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Pulse-check any website <span className="text-accent">in seconds</span>
          </h1>
          <p className="mt-4 text-lg text-muted">
            Free SEO, speed, security and network tools — plus private, in-browser image editing. No
            signup required.
          </p>
          <div className="mt-8">
            <HeroAnalyzeForm />
          </div>
          {popularTools.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              <span className="text-sm text-muted">Popular:</span>
              {popularTools.map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-sm text-foreground transition-colors hover:border-accent/50 hover:text-accent"
                >
                  <tool.icon className="h-3.5 w-3.5 text-accent" />
                  {tool.title}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Tool categories */}
      <div className="mx-auto max-w-5xl space-y-16 px-4 py-16 sm:px-8">
        {toolGroups.map((group) => (
          <ToolGroupSection key={group.id} group={group} />
        ))}
      </div>

      {/* Why */}
      <section className="border-y border-border bg-surface/50 px-4 py-16 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-2xl font-bold text-foreground">Why WebPulses AI</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <div key={f.title} className="wp-card p-5">
                <f.icon className="h-6 w-6 text-accent" />
                <h3 className="mt-3 font-semibold text-foreground">{f.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-4 py-16 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-2xl font-bold text-foreground">How it works</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent">
                  <s.icon className="h-5 w-5" />
                </span>
                <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-muted">Step {i + 1}</p>
                <h3 className="mt-1 font-semibold text-foreground">{s.title}</h3>
                <p className="mt-1 text-sm text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section className="px-4 pb-20 sm:px-8">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-6 text-center text-2xl font-bold text-foreground">Frequently asked questions</h2>
          <FaqAccordion faqs={generalFaqs} />
          <p className="mt-4 text-center text-sm text-muted">
            More answers on the{' '}
            <Link href="/faq" className="text-accent hover:underline">
              FAQ page
            </Link>
            .
          </p>
        </div>
      </section>
    </main>
  );
}
```

- [ ] **Step 5: Verify**

Run: `npm run lint && npm run build` — pass.
In dev: hero renders; typing `example.com` + Enter lands on `/analyze?url=https%3A%2F%2Fexample.com%2F` and starts analysis; typing `not a url !!` shows the validation error and stays. Popular chips link correctly. Header "Website Tools" breadcrumb link `/#website` scrolls to the section. Check light and dark mode; check 375px width (form stacks).

- [ ] **Step 6: Commit**

```bash
git add src/lib/site-faqs.ts src/components/HeroAnalyzeForm.tsx src/components/ToolGroupSection.tsx src/app/page.tsx
git commit -m "feat: landing-style homepage with URL hero, features, steps and FAQ"
```

---

### Task 8: Content pages — About, Privacy, Contact

**Files:**
- Create: `src/components/ContentPage.tsx`, `src/app/about/page.tsx`, `src/app/privacy/page.tsx`, `src/app/contact/page.tsx`

**Interfaces:**
- Consumes: `pageMetadata`, `CONTACT_EMAIL`, `SITE_NAME` (Task 2); `toolGroups` (Task 1)
- Produces: `<ContentPage title description? updated?>{children}</ContentPage>`

- [ ] **Step 1: `src/components/ContentPage.tsx`**

```tsx
export function ContentPage({
  title,
  description,
  updated,
  children,
}: {
  title: string;
  description?: string;
  updated?: string;
  children: React.ReactNode;
}) {
  return (
    <main className="flex-1 px-4 py-12 sm:px-8">
      <article className="mx-auto max-w-3xl">
        <header className="mb-10">
          <h1 className="text-3xl font-bold text-foreground sm:text-4xl">{title}</h1>
          {description && <p className="mt-3 text-lg text-muted">{description}</p>}
          {updated && <p className="mt-2 text-sm text-muted">Last updated: {updated}</p>}
        </header>
        <div className="space-y-8 leading-relaxed text-muted [&_a]:text-accent [&_a:hover]:underline [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1">
          {children}
        </div>
      </article>
    </main>
  );
}
```

- [ ] **Step 2: `src/app/about/page.tsx`**

```tsx
import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage } from '@/components/ContentPage';
import { pageMetadata, SITE_NAME } from '@/lib/site-config';
import { toolGroups } from '@/lib/tools-config';

export const metadata: Metadata = pageMetadata({
  title: 'About',
  description: `${SITE_NAME} is a free collection of website diagnostics and image tools — no signup, private, and fast.`,
  path: '/about',
});

export default function AboutPage() {
  return (
    <ContentPage
      title={`About ${SITE_NAME}`}
      description="Free, fast tools to check websites and edit images — without accounts or paywalls."
    >
      <section>
        <h2>What we do</h2>
        <p>
          {SITE_NAME} brings the checks you reach for every day into one place: a full website audit
          (SEO, PageSpeed, security headers and tech stack), plus focused tools for DNS, SSL, HTTP
          headers, uptime, broken links and IP geolocation. Alongside them are image tools that
          compress, resize and convert files directly in your browser.
        </p>
      </section>
      <section>
        <h2>Who it&apos;s for</h2>
        <ul>
          <li>Developers debugging deployments, DNS, certificates and headers.</li>
          <li>Site owners and marketers checking SEO and performance before and after changes.</li>
          <li>Creators who need quick, private image edits without installing software.</li>
        </ul>
      </section>
      <section>
        <h2>Our principles</h2>
        <ul>
          <li>Free to use, with no signup.</li>
          <li>Private by default — image files never leave your device, and check results are not stored.</li>
          <li>Clear results you can act on.</li>
        </ul>
      </section>
      <section>
        <h2>The tools</h2>
        {toolGroups.map((group) => (
          <div key={group.id} className="mb-4">
            <p className="font-medium text-foreground">{group.title}</p>
            <ul>
              {group.tools.map((tool) => (
                <li key={tool.href}>
                  <Link href={tool.href}>{tool.title}</Link> — {tool.description}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </ContentPage>
  );
}
```

- [ ] **Step 3: `src/app/privacy/page.tsx`**

```tsx
import type { Metadata } from 'next';
import { ContentPage } from '@/components/ContentPage';
import { CONTACT_EMAIL, pageMetadata, SITE_NAME } from '@/lib/site-config';

export const metadata: Metadata = pageMetadata({
  title: 'Privacy Policy',
  description: `How ${SITE_NAME} handles the URLs you check, the images you edit, and analytics data.`,
  path: '/privacy',
});

export default function PrivacyPage() {
  return (
    <ContentPage title="Privacy Policy" updated="December 30, 2026">
      <section>
        <p>
          {SITE_NAME} is designed to collect as little as possible. There are no accounts, and we do
          not sell personal data. This page explains what happens when you use the site.
        </p>
      </section>
      <section>
        <h2>Website and network tools</h2>
        <p>
          When you use a website tool (Analyze, HTTP Headers, Broken Links, DNS, SSL, Uptime, IP
          lookup), the URL, domain or IP address you enter is sent to our API at
          api.webpulsesai.com. The API contacts the public target to perform the check and returns
          the result to your browser. The Analyze tool also sends the URL to Google PageSpeed
          Insights to measure performance. We do not store your results.
        </p>
        <p>
          Like most web servers, our hosting providers may keep short-lived technical logs (such as
          IP address and request time) for security and reliability.
        </p>
      </section>
      <section>
        <h2>Image tools</h2>
        <p>
          Compress, Resize and Convert run entirely in your browser. Your images are never uploaded
          to our servers.
        </p>
      </section>
      <section>
        <h2>Analytics</h2>
        <p>
          We use Google Analytics and Vercel Analytics to understand how the site is used (for
          example, which pages are visited). Google Analytics may set cookies. You can learn more in{' '}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
            Google&apos;s Privacy Policy
          </a>{' '}
          and{' '}
          <a
            href="https://vercel.com/docs/analytics/privacy-policy"
            target="_blank"
            rel="noopener noreferrer"
          >
            Vercel Analytics&apos; privacy documentation
          </a>
          . You can block analytics cookies in your browser settings or with an ad/tracker blocker.
        </p>
      </section>
      <section>
        <h2>Changes</h2>
        <p>If this policy changes, we will update this page and the date above.</p>
      </section>
      {CONTACT_EMAIL && (
        <section>
          <h2>Contact</h2>
          <p>
            Questions about privacy? Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </p>
        </section>
      )}
    </ContentPage>
  );
}
```

- [ ] **Step 4: `src/app/contact/page.tsx`**

```tsx
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Mail } from 'lucide-react';
import { ContentPage } from '@/components/ContentPage';
import { CONTACT_EMAIL, pageMetadata, SITE_NAME } from '@/lib/site-config';

export const metadata: Metadata = pageMetadata({
  title: 'Contact',
  description: `Get in touch with ${SITE_NAME} — feedback, bug reports and tool requests.`,
  path: '/contact',
});

export default function ContactPage() {
  if (!CONTACT_EMAIL) notFound();

  return (
    <ContentPage
      title="Contact"
      description="Found a bug, have feedback, or want a new tool? We'd love to hear from you."
    >
      <section className="wp-card p-6 text-center">
        <Mail className="mx-auto h-8 w-8 text-accent" />
        <p className="mt-3">Email us at</p>
        <p className="mt-1 text-lg font-medium text-foreground">{CONTACT_EMAIL}</p>
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="wp-btn mt-5 inline-block !text-white hover:!no-underline"
        >
          Send an email
        </a>
      </section>
    </ContentPage>
  );
}
```

- [ ] **Step 5: Verify**

Run: `npm run lint && npm run build` — pass.
In dev: `/about` and `/privacy` render with readable headings/links in both themes; `/contact` returns the 404 page. Then stop dev, run `NEXT_PUBLIC_CONTACT_EMAIL=test@example.com npm run dev` (PowerShell: `$env:NEXT_PUBLIC_CONTACT_EMAIL='test@example.com'; npm run dev`): `/contact` renders with a working mailto button, Contact appears in footer and mobile menu, Privacy shows the Contact section, `/sitemap.xml` includes `/contact`. Stop dev and clear the variable.

- [ ] **Step 6: Commit**

```bash
git add src/components/ContentPage.tsx src/app/about src/app/privacy src/app/contact
git commit -m "feat: about, privacy and optional contact pages"
```

---

### Task 9: FAQ page

**Files:**
- Create: `src/app/faq/page.tsx`

**Interfaces:**
- Consumes: `generalFaqs` (Task 7); `toolGroups` (Task 1); `FaqAccordion`, `JsonLd`, `faqJsonLd` (Task 3); `ContentPage` (Task 8)

- [ ] **Step 1: `src/app/faq/page.tsx`**

```tsx
import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentPage } from '@/components/ContentPage';
import { FaqAccordion } from '@/components/FaqAccordion';
import { JsonLd } from '@/components/JsonLd';
import { pageMetadata, SITE_NAME } from '@/lib/site-config';
import { generalFaqs } from '@/lib/site-faqs';
import { faqJsonLd } from '@/lib/structured-data';
import { toolGroups } from '@/lib/tools-config';

export const metadata: Metadata = pageMetadata({
  title: 'FAQ',
  description: `Answers to common questions about ${SITE_NAME} and each of its website and image tools.`,
  path: '/faq',
});

export default function FaqPage() {
  const allFaqs = [...generalFaqs, ...toolGroups.flatMap((g) => g.tools.flatMap((t) => t.faqs))];

  return (
    <ContentPage title="Frequently asked questions" description={`Everything you need to know about ${SITE_NAME}.`}>
      <JsonLd data={faqJsonLd(allFaqs)} />
      <section>
        <h2>General</h2>
        <FaqAccordion faqs={generalFaqs} />
      </section>
      {toolGroups.map((group) => (
        <section key={group.id}>
          <h2>{group.title}</h2>
          <div className="space-y-6">
            {group.tools.map((tool) => (
              <div key={tool.href}>
                <p className="mb-2 font-medium text-foreground">
                  <Link href={tool.href}>{tool.title}</Link>
                </p>
                <FaqAccordion faqs={tool.faqs} />
              </div>
            ))}
          </div>
        </section>
      ))}
    </ContentPage>
  );
}
```

Note: two image-tool FAQs share the question "Are my images uploaded to a server?". The `FaqAccordion` keys are per-list, so no React key clash; Google accepts repeated questions within a FAQPage, but if Search Console complains later, dedupe by question here.

- [ ] **Step 2: Verify**

Run: `npm run lint && npm run build` — pass. In dev `/faq`: General section, then Website & Network Tools (7 sub-lists) and Image Tools (3); tool names link to tools; view source contains one `"@type":"FAQPage"` script on this page.

- [ ] **Step 3: Commit**

```bash
git add src/app/faq
git commit -m "feat: FAQ page aggregating general and per-tool questions"
```

---

### Task 10: Final verification and docs

**Files:**
- Modify: root `README.md` (frontend env table)

- [ ] **Step 1: Document the env var** — in root `README.md`, in the "Frontend (`frontend/.env.local`)" table add a row:

```
| `NEXT_PUBLIC_CONTACT_EMAIL` | No | — (Contact page hidden when unset) |
```

And in the "Frontend (Vercel)" production table add:

```
| `NEXT_PUBLIC_CONTACT_EMAIL` | optional, e.g. `contact@webpulsesai.com` |
```

- [ ] **Step 2: Full check**

Run from `frontend/`: `npm test && npm run lint && npm run build`
Expected: tests pass (5), lint 0 problems, build succeeds and lists `/about`, `/faq`, `/privacy`, `/contact` among routes.

- [ ] **Step 3: Manual pass (spec §7)** with `npm run dev` and backend on :3001

- [ ] Desktop dropdowns: click, outside-click, Escape, keyboard Tab.
- [ ] Mobile menu at 375px: open, navigate, closes; body doesn't scroll behind it.
- [ ] All 10 tool pages: breadcrumb, icon/H1/tagline, tool works, About, FAQ, 3 related tools.
- [ ] Homepage hero → `/analyze?url=…` auto-runs.
- [ ] Light + dark on `/`, `/dns`, `/privacy`.
- [ ] `/sitemap.xml` lists 14 URLs (no `/contact` when email unset).
- [ ] View source `/dns`: valid `FAQPage` + `BreadcrumbList` JSON-LD (paste into https://validator.schema.org if desired).

- [ ] **Step 4: Commit**

```bash
git add ../README.md
git commit -m "docs: document optional contact email env var"
```
