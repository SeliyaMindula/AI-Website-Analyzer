import type { Metadata } from 'next';
import { ToolPageShell } from '@/components/ToolPageShell';
import { pageMetadata } from '@/lib/site-config';

export const metadata: Metadata = pageMetadata({
  title: 'Broken Link Checker',
  description:
    'Crawl a website and find broken links, images, scripts, and stylesheets. Same-domain scan with up to 50 pages.',
  path: '/broken-links',
});

export default function BrokenLinksLayout({ children }: { children: React.ReactNode }) {
  return <ToolPageShell href="/broken-links">{children}</ToolPageShell>;
}
