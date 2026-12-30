'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { analyzeUrl } from '@/lib/api';
import { validateUrlInput } from '@/lib/url-utils';
import { AnalysisReport } from '@/types/analysis';
import { UrlForm } from '@/components/UrlForm';
import { SummaryCard } from '@/components/SummaryCard';
import { SeoCard } from '@/components/SeoCard';
import { SpeedCard } from '@/components/SpeedCard';
import { SecurityCard } from '@/components/SecurityCard';
import { TechStackCard } from '@/components/TechStackCard';

function parseUrlParam(raw: string | null): { prefill: string; valid: string | null } {
  if (!raw) return { prefill: '', valid: null };
  try {
    return { prefill: raw, valid: validateUrlInput(raw) };
  } catch {
    return { prefill: raw, valid: null };
  }
}

export function AnalyzeTool() {
  const searchParams = useSearchParams();
  const [{ prefill, valid: initialUrl }] = useState(() => parseUrlParam(searchParams.get('url')));
  const [loading, setLoading] = useState(initialUrl !== null);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const autoRan = useRef(false);

  useEffect(() => {
    if (!initialUrl || autoRan.current) return;
    autoRan.current = true;
    analyzeUrl(initialUrl)
      .then(setReport)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : 'Something went wrong'))
      .finally(() => setLoading(false));
  }, [initialUrl]);

  return (
    <div>
      <div className="flex justify-center mb-8">
        <UrlForm
          loading={loading}
          defaultValue={prefill}
          onSubmit={async (url) => {
            setLoading(true);
            setError(null);
            setReport(null);
            try {
              setReport(await analyzeUrl(url));
            } catch (e) {
              setError(e instanceof Error ? e.message : 'Something went wrong');
            } finally {
              setLoading(false);
            }
          }}
        />
      </div>
      {loading && <p className="text-center text-muted">Analyzing… speed checks can take up to 30 seconds</p>}
      {error && <p className="text-center text-red-600">{error}</p>}
      {report && (
        <section className="max-w-6xl mx-auto space-y-6">
          <SummaryCard report={report} />
          <div className="grid md:grid-cols-2 gap-4">
            <SeoCard data={report.seo} />
            <SpeedCard data={report.speed} />
            <SecurityCard data={report.security} />
            <TechStackCard data={report.techStack} />
          </div>
        </section>
      )}
    </div>
  );
}
