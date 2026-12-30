import type { Metadata } from 'next';
import { ToolPageShell } from '@/components/ToolPageShell';
import { CompressImageTool } from '@/components/image/CompressImageTool';
import { pageMetadata } from '@/lib/site-config';

export const metadata: Metadata = pageMetadata({
  title: 'Compress Image Online',
  description: 'Reduce image file size with adjustable quality. Export as JPG, PNG, or WebP — free and private.',
  path: '/image/compress',
});

export default function CompressImagePage() {
  return (
    <ToolPageShell href="/image/compress">
      <CompressImageTool />
    </ToolPageShell>
  );
}
