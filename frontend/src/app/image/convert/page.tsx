import type { Metadata } from 'next';
import { ToolPageShell } from '@/components/ToolPageShell';
import { ConvertImageTool } from '@/components/image/ConvertImageTool';
import { pageMetadata } from '@/lib/site-config';

export const metadata: Metadata = pageMetadata({
  title: 'Convert Image Format',
  description: 'Convert images between PNG, JPG, and WebP online. Free, private, runs in your browser.',
  path: '/image/convert',
});

export default function ConvertImagePage() {
  return (
    <ToolPageShell href="/image/convert">
      <ConvertImageTool />
    </ToolPageShell>
  );
}
