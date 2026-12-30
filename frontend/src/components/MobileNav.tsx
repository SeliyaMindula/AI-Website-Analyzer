'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { companyLinks } from '@/lib/site-config';
import { toolGroups } from '@/lib/tools-config';

export function MobileNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setOpen(false);
  }
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('keydown', onKeyDown);
    // The panel is md:hidden, so close it (and unlock scroll) when the viewport widens.
    const mq = window.matchMedia('(min-width: 768px)');
    function onBreakpointChange() {
      if (mq.matches) setOpen(false);
    }
    mq.addEventListener('change', onBreakpointChange);
    return () => {
      mq.removeEventListener('change', onBreakpointChange);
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
        onClick={() => setOpen(!open)}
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
                      aria-current={tool.href === pathname ? 'page' : undefined}
                      className={`flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-surface-muted ${
                        tool.href === pathname ? 'text-accent bg-surface-muted' : 'text-foreground'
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
                  aria-current={link.href === pathname ? 'page' : undefined}
                  className={`block rounded-lg px-2 py-2 hover:bg-surface-muted ${
                    link.href === pathname ? 'text-accent bg-surface-muted' : 'text-foreground'
                  }`}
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
