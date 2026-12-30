import type { Metadata } from 'next';
import { ToolPageShell } from '@/components/ToolPageShell';
import { ResizeImageTool } from '@/components/image/ResizeImageTool';
import { pageMetadata } from '@/lib/site-config';

export const metadata: Metadata = pageMetadata({
  title: 'Resize Image Online',
  description: 'Resize images to exact dimensions with optional aspect ratio lock. Free browser-based tool.',
  path: '/image/resize',
});

export default function ResizeImagePage() {
  return (
    <ToolPageShell href="/image/resize">
      <ResizeImageTool />
    </ToolPageShell>
  );
}
