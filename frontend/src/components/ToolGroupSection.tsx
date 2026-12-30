import { ToolCard } from '@/components/ToolCard';
import type { ToolGroup } from '@/lib/tools-config';

export function ToolGroupSection({ group }: { group: ToolGroup }) {
  return (
    <section id={group.id} className="scroll-mt-24">
      <div className="mb-6 flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
          <group.icon className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            {group.title}{' '}
            <span className="align-middle text-sm font-medium text-muted">({group.tools.length})</span>
          </h2>
          <p className="mt-1 text-muted">{group.description}</p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {group.tools.map((tool) => (
          <ToolCard key={tool.href} {...tool} />
        ))}
      </div>
    </section>
  );
}
