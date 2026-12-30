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
      'Enter your site URL and we crawl internal pages (same domain only), extract every link, image, script, and stylesheet, then check up to 250 of them for 404s and other errors. Great for SEO audits and pre-launch checks.',
    faqs: [
      {
        question: 'How many pages does the broken link checker crawl?',
        answer:
          'It crawls up to 50 pages on the same domain as the URL you enter and checks up to 250 links and assets found on them, within a 60-second limit per scan.',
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
