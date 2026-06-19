import { Loader2, X } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCreateOrder } from '@/hooks/useCreateOrder';
import {
  computeNextParticipantsOrder,
  formatFullDate,
  formatPeriodLabel,
  getDefaultStartDate,
  getScheduleEndDate,
} from '@/lib/order/orderDefaults';
import type { OrderScheduleResponse } from '@/types/order';

import { ParticipantSortableList } from './ParticipantSortableList';

type CreateOrderModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sourceOrder: OrderScheduleResponse | undefined;
  onCreated: (order: OrderScheduleResponse) => void;
};

function getInitialParticipants(sourceOrder: OrderScheduleResponse | undefined): string[] {
  if (!sourceOrder?.schedule?.length) {
    return [];
  }

  return computeNextParticipantsOrder(sourceOrder.schedule);
}

type CreateOrderModalFormProps = {
  sourceOrder: OrderScheduleResponse | undefined;
  onOpenChange: (open: boolean) => void;
  onCreated: (order: OrderScheduleResponse) => void;
};

function CreateOrderModalForm({ sourceOrder, onOpenChange, onCreated }: CreateOrderModalFormProps) {
  const { createOrder, loading, error } = useCreateOrder();
  const [startDate, setStartDate] = useState(() => getDefaultStartDate(sourceOrder?.startDate));
  const [daysOff, setDaysOff] = useState<string[]>([]);
  const [participants, setParticipants] = useState(() => getInitialParticipants(sourceOrder));
  const [dayOffInput, setDayOffInput] = useState('');
  const [participantInput, setParticipantInput] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const endDate = startDate ? getScheduleEndDate(startDate) : '';
  const displayError = validationError ?? error?.message ?? null;

  function handleAddDayOff() {
    const value = dayOffInput.trim();
    if (!value) {
      return;
    }

    if (daysOff.includes(value)) {
      setValidationError('Esta folga já foi adicionada.');
      return;
    }

    if (startDate && endDate && (value < startDate || value > endDate)) {
      setValidationError('A folga deve estar dentro do período da escala.');
      return;
    }

    setDaysOff([...daysOff, value].sort());
    setDayOffInput('');
    setValidationError(null);
  }

  function handleAddParticipant() {
    const value = participantInput.trim();
    if (!value) {
      return;
    }

    if (participants.includes(value)) {
      setValidationError('Este colaborador já foi adicionado.');
      return;
    }

    setParticipants([...participants, value]);
    setParticipantInput('');
    setValidationError(null);
  }

  async function handleSubmit() {
    if (participants.length === 0) {
      setValidationError('Adicione pelo menos um colaborador.');
      return;
    }

    setValidationError(null);

    try {
      const created = await createOrder({
        startDate,
        participants,
        daysOff,
      });
      onCreated(created);
    } catch {
      // Error state is handled by useCreateOrder.
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Nova Escala</DialogTitle>
      </DialogHeader>

      <div className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="start-date">Data Inicial</Label>
          <Input
            id="start-date"
            type="date"
            value={startDate}
            onChange={(event) => {
              setStartDate(event.target.value);
              setValidationError(null);
            }}
          />
          {startDate && (
            <p className="text-muted-foreground text-sm">{formatPeriodLabel(startDate)}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="day-off">Folgas</Label>
          <div className="flex gap-2">
            <Input
              id="day-off"
              type="date"
              value={dayOffInput}
              min={startDate || undefined}
              max={endDate || undefined}
              onChange={(event) => setDayOffInput(event.target.value)}
            />
            <Button type="button" variant="outline" onClick={handleAddDayOff}>
              Adicionar
            </Button>
          </div>
          {daysOff.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {daysOff.map((date) => (
                <li
                  key={date}
                  className="bg-secondary text-secondary-foreground inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm"
                >
                  {formatFullDate(date)}
                  <button
                    type="button"
                    className="hover:text-foreground text-muted-foreground"
                    aria-label={`Remover folga ${formatFullDate(date)}`}
                    onClick={() => setDaysOff(daysOff.filter((day) => day !== date))}
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="participant">Colaboradores</Label>
          <div className="flex gap-2">
            <Input
              id="participant"
              value={participantInput}
              placeholder="Nome do colaborador"
              onChange={(event) => setParticipantInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  handleAddParticipant();
                }
              }}
            />
            <Button type="button" variant="outline" onClick={handleAddParticipant}>
              Adicionar
            </Button>
          </div>
          <ParticipantSortableList participants={participants} onChange={setParticipants} />
        </div>

        {displayError && (
          <p className="text-destructive text-sm" role="alert">
            {displayError}
          </p>
        )}
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          Cancelar
        </Button>
        <Button type="button" disabled={loading} onClick={() => void handleSubmit()}>
          {loading && <Loader2 className="animate-spin" aria-hidden="true" />}
          Criar
        </Button>
      </DialogFooter>
    </>
  );
}

export function CreateOrderModal({
  open,
  onOpenChange,
  sourceOrder,
  onCreated,
}: CreateOrderModalProps) {
  const formKey = sourceOrder?.id ?? 'empty';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg print:hidden">
        {open && (
          <CreateOrderModalForm
            key={formKey}
            sourceOrder={sourceOrder}
            onOpenChange={onOpenChange}
            onCreated={onCreated}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
