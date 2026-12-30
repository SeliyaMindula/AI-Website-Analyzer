export function ContentPage({
  title,
  description,
  updated,
  children,
}: {
  title: string;
  description?: string;
  updated?: string;
  children: React.ReactNode;
}) {
  return (
    <main className="flex-1 px-4 py-12 sm:px-8">
      <article className="mx-auto max-w-3xl">
        <header className="mb-10">
          <h1 className="text-3xl font-bold text-foreground sm:text-4xl">{title}</h1>
          {description && <p className="mt-3 text-lg text-muted">{description}</p>}
          {updated && <p className="mt-2 text-sm text-muted">Last updated: {updated}</p>}
        </header>
        <div className="space-y-8 leading-relaxed text-muted [&_a]:text-accent [&_a:hover]:underline [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1">
          {children}
        </div>
      </article>
    </main>
  );
}
