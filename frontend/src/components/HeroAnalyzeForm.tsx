'use client';

import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { validateUrlInput } from '@/lib/url-utils';

export function HeroAnalyzeForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="mx-auto w-full max-w-2xl">
      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          setError(null);
          const raw = String(new FormData(e.currentTarget).get('url') ?? '').trim();
          if (!raw) return;
          try {
            router.push(`/analyze?url=${encodeURIComponent(validateUrlInput(raw))}`);
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Please enter a valid URL');
          }
        }}
      >
        <label htmlFor="hero-url" className="sr-only">
          Website URL
        </label>
        <input
          id="hero-url"
          name="url"
          type="text"
          required
          inputMode="url"
          autoComplete="url"
          placeholder="Enter a website, e.g. example.com"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'hero-url-error' : undefined}
          className="wp-input py-3.5 text-lg"
        />
        <button type="submit" className="wp-btn flex items-center justify-center gap-2 py-3.5 text-lg">
          Analyze <ArrowRight className="h-5 w-5" />
        </button>
      </form>
      {error && <p id="hero-url-error" role="alert" className="mt-2 text-center text-sm text-red-600">{error}</p>}
    </div>
  );
}
