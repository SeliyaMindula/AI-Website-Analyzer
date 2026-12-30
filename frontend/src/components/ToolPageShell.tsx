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
