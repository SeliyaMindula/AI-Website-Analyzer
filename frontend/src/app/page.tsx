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
