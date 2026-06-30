import { ChevronLeft, ChevronRight, Printer, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';

type OrderPageToolbarProps = {
  canGoBack: boolean;
  canGoForward: boolean;
  isOnCurrentScale: boolean;
  onGoBack: () => void;
  onGoForward: () => void;
  onGoToCurrent: () => void;
  showCreateScale?: boolean;
  onCreateScale?: () => void;
  createScaleDisabled?: boolean;
  canPrint?: boolean;
  onPrint?: () => void;
  disabled?: boolean;
  onDeleteScale?: () => void;
  deleteScaleDisabled?: boolean;
};

export function OrderPageToolbar({
  canGoBack,
  canGoForward,
  isOnCurrentScale,
  onGoBack,
  onGoForward,
  onGoToCurrent,
  showCreateScale = false,
  onCreateScale,
  createScaleDisabled = false,
  canPrint = false,
  onPrint,
  disabled = false,
  onDeleteScale,
  deleteScaleDisabled = false,
}: OrderPageToolbarProps) {
  const navigationDisabled = disabled;

  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <Button
        type="button"
        variant="outline"
        className="hidden md:inline-flex"
        disabled={!canPrint}
        onClick={onPrint}
      >
        <Printer aria-hidden="true" />
        Imprimir
      </Button>

      {showCreateScale && (
        <Button
          type="button"
          variant="outline"
          disabled={createScaleDisabled}
          onClick={onCreateScale}
        >
          Nova Escala
        </Button>
      )}

      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Escala anterior"
          disabled={navigationDisabled || !canGoBack}
          onClick={onGoBack}
        >
          <ChevronLeft aria-hidden="true" />
        </Button>

        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Próxima escala"
          disabled={navigationDisabled || !canGoForward}
          onClick={onGoForward}
        >
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>

      <Button
        type="button"
        variant="outline"
        disabled={navigationDisabled || isOnCurrentScale}
        onClick={onGoToCurrent}
      >
        Escala Atual
      </Button>

      {onDeleteScale && (
        <Button
          type="button"
          variant="outline"
          size="icon"
          title="Deletar escala"
          aria-label="Deletar escala"
          disabled={navigationDisabled || deleteScaleDisabled}
          onClick={onDeleteScale}
        >
          <Trash2 aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}
