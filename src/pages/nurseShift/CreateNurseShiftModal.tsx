import { Loader2 } from 'lucide-react';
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
import { useCreateNurseShift } from '@/hooks/useCreateNurseShift';
import { formatPeriodLabel, getDefaultStartDate } from '@/lib/nurseShift/nurseShiftDefaults';
import type { NurseShiftPerson, NurseShiftScheduleResponse } from '@/types/nurseShift';

import { NurseAssignmentSortableList } from './NurseAssignmentSortableList';

type CreateNurseShiftModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sourceSchedule: NurseShiftScheduleResponse | undefined;
  onCreated: (schedule: NurseShiftScheduleResponse) => void;
};

function getInitialAssignments(
  sourceSchedule: NurseShiftScheduleResponse | undefined,
): NurseShiftPerson[] {
  if (!sourceSchedule?.days?.length) {
    return [];
  }

  return sourceSchedule.days[0].people.map((person) => ({ ...person }));
}

type CreateNurseShiftModalFormProps = {
  sourceSchedule: NurseShiftScheduleResponse | undefined;
  onOpenChange: (open: boolean) => void;
  onCreated: (schedule: NurseShiftScheduleResponse) => void;
};

function CreateNurseShiftModalForm({
  sourceSchedule,
  onOpenChange,
  onCreated,
}: CreateNurseShiftModalFormProps) {
  const { createNurseShift, loading, error } = useCreateNurseShift();
  const [startDate, setStartDate] = useState(() =>
    getDefaultStartDate(sourceSchedule?.days, sourceSchedule?.startDate),
  );
  const [assignments, setAssignments] = useState(() => getInitialAssignments(sourceSchedule));
  const [nameInput, setNameInput] = useState('');
  const [shiftTimeInput, setShiftTimeInput] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const displayError = validationError ?? error?.message ?? null;

  function handleAddAssignment() {
    const name = nameInput.trim();
    const shiftTime = shiftTimeInput.trim();

    if (!name) {
      setValidationError('Informe o nome do enfermeiro.');
      return;
    }

    if (!shiftTime) {
      setValidationError('Informe o horário do turno.');
      return;
    }

    if (assignments.some((item) => item.name === name)) {
      setValidationError('Este enfermeiro já foi adicionado.');
      return;
    }

    setAssignments([...assignments, { name, shiftTime }]);
    setNameInput('');
    setShiftTimeInput('');
    setValidationError(null);
  }

  async function handleSubmit() {
    if (assignments.length === 0) {
      setValidationError('Adicione pelo menos um enfermeiro.');
      return;
    }

    setValidationError(null);

    try {
      const created = await createNurseShift({
        startDate,
        assignments,
      });
      onCreated(created);
    } catch {
      // Error state is handled by useCreateNurseShift.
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
          <Label htmlFor="nurse-name">Enfermeiros</Label>
          <div className="flex flex-wrap gap-2">
            <Input
              id="nurse-name"
              value={nameInput}
              placeholder="Nome"
              className="min-w-0 flex-1"
              onChange={(event) => setNameInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  handleAddAssignment();
                }
              }}
            />
            <Input
              id="shift-time"
              value={shiftTimeInput}
              placeholder="Horário"
              aria-label="Horário do turno"
              className="w-32"
              onChange={(event) => setShiftTimeInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  handleAddAssignment();
                }
              }}
            />
            <Button type="button" variant="outline" onClick={handleAddAssignment}>
              Adicionar
            </Button>
          </div>
          <NurseAssignmentSortableList assignments={assignments} onChange={setAssignments} />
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

export function CreateNurseShiftModal({
  open,
  onOpenChange,
  sourceSchedule,
  onCreated,
}: CreateNurseShiftModalProps) {
  const formKey = sourceSchedule?.id ?? 'empty';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg print:hidden">
        {open && (
          <CreateNurseShiftModalForm
            key={formKey}
            sourceSchedule={sourceSchedule}
            onOpenChange={onOpenChange}
            onCreated={onCreated}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
