import Link from 'next/link';
import { companyLinks, legalLinks, SITE_NAME, type SiteLink } from '@/lib/site-config';
import { toolGroups } from '@/lib/tools-config';

function FooterColumn({ title, links }: { title: string; links: SiteLink[] }) {
  return (
    <nav aria-label={title}>
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">{title}</p>
      <ul className="space-y-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="text-sm text-muted transition-colors hover:text-accent">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteFooter() {
  const columns = [
    ...toolGroups.map((g) => ({
      title: g.navLabel,
      links: g.tools.map((t) => ({ href: t.href, label: t.title })),
    })),
    { title: 'Company', links: companyLinks },
    { title: 'Legal', links: legalLinks },
  ];

  return (
    <footer className="mt-auto border-t border-border bg-surface/50">
      <div className="mx-auto max-w-6xl space-y-8 px-6 py-10">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {columns.map((c) => (
            <FooterColumn key={c.title} title={c.title} links={c.links} />
          ))}
        </div>
        <p className="border-t border-border pt-6 text-center text-xs text-muted">
          © {new Date().getFullYear()} {SITE_NAME} — free website & image tools.
        </p>
      </div>
    </footer>
  );
}
