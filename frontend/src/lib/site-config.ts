import type { Metadata } from 'next';
import { allTools } from '@/lib/tools-config';

export const SITE_NAME = 'WebPulses AI';
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.webpulsesai.com';
export const SITE_DESCRIPTION =
  'Free online tools for website SEO analysis, HTTP headers, DNS, SSL, uptime, IP geolocation, and image editing — compress, resize, and convert.';

export const CONTACT_EMAIL = (process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? '').trim();

export type SiteLink = { href: string; label: string };

export const companyLinks: SiteLink[] = [
  { href: '/about', label: 'About' },
  { href: '/faq', label: 'FAQ' },
  ...(CONTACT_EMAIL ? [{ href: '/contact', label: 'Contact' }] : []),
];

export const legalLinks: SiteLink[] = [{ href: '/privacy', label: 'Privacy Policy' }];

export const SITE_KEYWORDS = [
  'website analyzer',
  'SEO checker',
  'HTTP headers checker',
  'broken link checker',
  'DNS lookup',
  'SSL certificate check',
  'uptime monitor',
  'IP geolocation',
  'compress image',
  'resize image',
  'convert image',
];

export function pageMetadata({
  title,
  description,
  path = '',
}: {
  title: string;
  description: string;
  path?: string;
}): Metadata {
  const url = path ? `${SITE_URL}${path}` : SITE_URL;

  return {
    title,
    description,
    keywords: SITE_KEYWORDS,
    alternates: { canonical: url },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url,
      siteName: SITE_NAME,
      type: 'website',
      locale: 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${SITE_NAME}`,
      description,
    },
  };
}

export const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
    },
    {
      '@type': 'WebApplication',
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    },
  ],
};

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
