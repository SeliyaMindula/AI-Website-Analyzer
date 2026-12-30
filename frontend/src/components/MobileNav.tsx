'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { companyLinks } from '@/lib/site-config';
import { toolGroups } from '@/lib/tools-config';

export function MobileNav() {
  const pathname = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const close = () => setOpenOn(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpenOn(null);
    }
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        aria-controls="mobile-nav"
        onClick={() => setOpenOn(open ? null : pathname)}
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted hover:text-accent hover:bg-surface-muted transition-colors"
      >
        {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </button>
      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="absolute inset-x-0 top-full z-20 h-[calc(100dvh-100%)] overflow-y-auto border-t border-border bg-surface px-6 py-6"
        >
          {toolGroups.map((group) => (
            <div key={group.id} className="mb-6">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
                {group.navLabel}
              </p>
              <ul className="space-y-1">
                {group.tools.map((tool) => (
                  <li key={tool.href}>
                    <Link
                      href={tool.href}
                      onClick={close}
                      className={`flex items-center gap-3 rounded-lg px-2 py-2 text-foreground hover:bg-surface-muted ${
                        tool.href === pathname ? 'bg-surface-muted text-accent' : ''
                      }`}
                    >
                      <tool.icon className="h-4 w-4 text-accent" />
                      {tool.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <ul className="space-y-1 border-t border-border pt-4">
            {companyLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={close}
                  className="block rounded-lg px-2 py-2 text-foreground hover:bg-surface-muted"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
