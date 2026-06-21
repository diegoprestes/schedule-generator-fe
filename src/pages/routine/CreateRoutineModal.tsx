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
import { useCreateRoutine } from '@/hooks/useCreateRoutine';
import {
  computeNextParticipantsOrder,
  formatPeriodLabel,
  getDefaultStartDate,
  isMonday,
} from '@/lib/routine/routineDefaults';
import type { RoutineScheduleResponse } from '@/types/routine';

import { ParticipantSortableList } from '../order/ParticipantSortableList';

type CreateRoutineModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sourceRoutine: RoutineScheduleResponse | undefined;
  onCreated: (routine: RoutineScheduleResponse) => void;
};

function getInitialParticipants(sourceRoutine: RoutineScheduleResponse | undefined): string[] {
  if (!sourceRoutine?.schedule?.length) {
    return [];
  }

  return computeNextParticipantsOrder(sourceRoutine.schedule);
}

function getInitialTasks(sourceRoutine: RoutineScheduleResponse | undefined): string[] {
  return sourceRoutine?.tasks ? [...sourceRoutine.tasks] : [];
}

type CreateRoutineModalFormProps = {
  sourceRoutine: RoutineScheduleResponse | undefined;
  onOpenChange: (open: boolean) => void;
  onCreated: (routine: RoutineScheduleResponse) => void;
};

function CreateRoutineModalForm({
  sourceRoutine,
  onOpenChange,
  onCreated,
}: CreateRoutineModalFormProps) {
  const { createRoutine, loading, error } = useCreateRoutine();
  const [startDate, setStartDate] = useState(() => getDefaultStartDate(sourceRoutine?.startDate));
  const [participants, setParticipants] = useState(() => getInitialParticipants(sourceRoutine));
  const [tasks, setTasks] = useState(() => getInitialTasks(sourceRoutine));
  const [participantInput, setParticipantInput] = useState('');
  const [taskInput, setTaskInput] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const displayError = validationError ?? error?.message ?? null;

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

  function handleAddTask() {
    const value = taskInput.trim();
    if (!value) {
      return;
    }

    if (tasks.includes(value)) {
      setValidationError('Esta tarefa já foi adicionada.');
      return;
    }

    if (tasks.length >= participants.length) {
      setValidationError('A quantidade de tarefas não pode exceder a de colaboradores.');
      return;
    }

    setTasks([...tasks, value]);
    setTaskInput('');
    setValidationError(null);
  }

  async function handleSubmit() {
    if (!isMonday(startDate)) {
      setValidationError('A data inicial deve ser uma segunda-feira.');
      return;
    }

    if (participants.length === 0) {
      setValidationError('Adicione pelo menos um colaborador.');
      return;
    }

    if (tasks.length > participants.length) {
      setValidationError('A quantidade de tarefas não pode exceder a de colaboradores.');
      return;
    }

    setValidationError(null);

    try {
      const created = await createRoutine({
        startDate,
        participants,
        tasks,
      });
      onCreated(created);
    } catch {
      // Error state is handled by useCreateRoutine.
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

        <div className="space-y-2">
          <Label htmlFor="task">Tarefas</Label>
          <div className="flex gap-2">
            <Input
              id="task"
              value={taskInput}
              placeholder="Nome da tarefa"
              onChange={(event) => setTaskInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  handleAddTask();
                }
              }}
            />
            <Button type="button" variant="outline" onClick={handleAddTask}>
              Adicionar
            </Button>
          </div>
          {tasks.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {tasks.map((task) => (
                <li
                  key={task}
                  className="bg-secondary text-secondary-foreground inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm"
                >
                  {task}
                  <button
                    type="button"
                    className="hover:text-foreground text-muted-foreground"
                    aria-label={`Remover tarefa ${task}`}
                    onClick={() => setTasks(tasks.filter((item) => item !== task))}
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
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

export function CreateRoutineModal({
  open,
  onOpenChange,
  sourceRoutine,
  onCreated,
}: CreateRoutineModalProps) {
  const formKey = sourceRoutine?.id ?? 'empty';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg print:hidden">
        {open && (
          <CreateRoutineModalForm
            key={formKey}
            sourceRoutine={sourceRoutine}
            onOpenChange={onOpenChange}
            onCreated={onCreated}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
