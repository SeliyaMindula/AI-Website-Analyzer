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
