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
