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
