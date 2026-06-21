import { ClipboardList } from 'lucide-react';

export function RoutinePageEmpty() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 print:hidden">
      <ClipboardList className="text-muted-foreground size-10" aria-hidden="true" />
      <p className="text-muted-foreground text-center text-sm">
        Nenhuma escala de rotinas cadastrada
      </p>
    </div>
  );
}
