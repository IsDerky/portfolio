import { cn } from '@/lib/utils';

// Spinner del modelo 3D. Va aparte de VoxelViewer para poder enseñarlo mientras baja three.js.
export default function CargadorModelo({ oculto = false }: { oculto?: boolean }) {
  return (
    <div
      className={cn('pointer-events-none absolute inset-0 flex items-center justify-center transition-[opacity,visibility] duration-500', oculto && 'invisible opacity-0')}
      aria-hidden="true"
    >
      <div className="relative h-10 w-10 md:h-12 md:w-12">
        <div className="absolute inset-0 rounded-full border-2 border-fg-subtle/15" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-fg-subtle" style={{ animationDuration: '0.8s' }} />
      </div>
    </div>
  );
}
