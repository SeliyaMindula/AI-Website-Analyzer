'use client';

// Client component: toolGroups carry icon functions, which can't be passed from a server to a client component.
import Link from 'next/link';
import { Activity } from 'lucide-react';
import { MobileNav } from '@/components/MobileNav';
import { NavDropdown } from '@/components/NavDropdown';
import { ThemeToggle } from '@/components/ThemeToggle';
import { toolGroups } from '@/lib/tools-config';

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
        <Link
          href="/"
          className="flex items-center gap-2 text-xl font-bold tracking-tight text-foreground transition-colors hover:text-accent"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
            <Activity className="h-4 w-4" strokeWidth={2.5} />
          </span>
          WebPulses <span className="text-accent">AI</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {toolGroups.map((group) => (
            <NavDropdown key={group.id} group={group} />
          ))}
          <Link
            href="/about"
            className="rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:text-accent"
          >
            About
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
