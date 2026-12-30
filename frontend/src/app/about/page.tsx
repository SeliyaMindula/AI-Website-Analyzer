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
