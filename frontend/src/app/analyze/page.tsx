import { Suspense } from 'react';
import { AnalyzeTool } from '@/components/AnalyzeTool';

export default function AnalyzePage() {
  return (
    <Suspense fallback={<p className="text-center text-muted">Loading…</p>}>
      <AnalyzeTool />
    </Suspense>
  );
}
