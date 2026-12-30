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
          api.webpulsesai.com. For most tools, the API contacts the public target to perform the
          check and returns the result to your browser. The Analyze tool also sends the URL to
          Google PageSpeed Insights to measure performance. The IP / Geolocation tool sends the IP address (resolved from the domain if
          you enter one) to ipwho.is, a third-party geolocation service. If you download a PDF
          report, the report data is sent to our API to generate the file. We do not store your
          results.
        </p>
        <p>
          Like most web servers, our hosting providers may keep short-lived technical logs (such as
          IP address, request time and the page requested) for security and reliability.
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
          example, which pages are visited). We configure analytics to send page addresses without
          query parameters, so the websites you check are not included. Google Analytics may set
          cookies. You can learn more in{' '}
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
