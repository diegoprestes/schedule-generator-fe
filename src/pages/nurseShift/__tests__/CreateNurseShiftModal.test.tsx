import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import * as nurseShiftsApi from '@/lib/api/nurseShifts';
import { addDays } from '@/lib/nurseShift/nurseShiftDefaults';
import type { NurseShiftDay, NurseShiftScheduleResponse } from '@/types/nurseShift';

import { CreateNurseShiftModal } from '../CreateNurseShiftModal';

const defaultAssignments = [
  { name: 'Ana', shiftTime: '08:00' },
  { name: 'Bruno', shiftTime: '16:00' },
];

function createNurseShiftDay(date: string): NurseShiftDay {
  return {
    date,
    people: defaultAssignments.map((person) => ({ ...person })),
  };
}

function createDays(count: number, startDate = '2025-01-01'): NurseShiftDay[] {
  return Array.from({ length: count }, (_, index) =>
    createNurseShiftDay(addDays(startDate, index * 2)),
  );
}

function createNurseShiftResponse(id = 'shift-1'): NurseShiftScheduleResponse {
  return {
    id,
    startDate: '2025-01-01',
    days: createDays(10),
  };
}

describe('CreateNurseShiftModal', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('shows empty defaults when there is no source schedule', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2025, 5, 19));

    render(
      <CreateNurseShiftModal
        open
        onOpenChange={vi.fn()}
        sourceSchedule={undefined}
        onCreated={vi.fn()}
      />,
    );

    expect(screen.getByLabelText('Data Inicial')).toHaveValue('2025-06-19');
    expect(screen.getByText('Período: 19/06/2025 a 07/07/2025')).toBeInTheDocument();
    expect(screen.getByText('Adicione pelo menos um enfermeiro.')).toBeInTheDocument();

    vi.useRealTimers();
  });

  it('prefills start date and assignments from the source schedule', async () => {
    render(
      <CreateNurseShiftModal
        open
        onOpenChange={vi.fn()}
        sourceSchedule={createNurseShiftResponse()}
        onCreated={vi.fn()}
      />,
    );

    expect(screen.getByLabelText('Data Inicial')).toHaveValue('2025-01-21');
    expect(screen.getByText('Período: 21/01/2025 a 08/02/2025')).toBeInTheDocument();
    expect(screen.getByText('Ana — 08:00')).toBeInTheDocument();
    expect(screen.getByText('Bruno — 16:00')).toBeInTheDocument();
  });

  it('adds and removes an assignment', async () => {
    const user = userEvent.setup();

    render(
      <CreateNurseShiftModal
        open
        onOpenChange={vi.fn()}
        sourceSchedule={undefined}
        onCreated={vi.fn()}
      />,
    );

    await user.type(screen.getByLabelText('Enfermeiros'), 'Maria');
    await user.type(screen.getByLabelText('Horário do turno'), '09:00');
    await user.click(screen.getByRole('button', { name: 'Adicionar' }));

    expect(screen.getByText('Maria — 09:00')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remover Maria' }));

    expect(screen.queryByText('Maria — 09:00')).not.toBeInTheDocument();
  });

  it('submits the form and calls onCreated on success', async () => {
    const user = userEvent.setup();
    const onCreated = vi.fn();
    const created: NurseShiftScheduleResponse = {
      id: 'shift-new',
      startDate: '2025-06-19',
      days: [],
    };

    vi.spyOn(nurseShiftsApi, 'createNurseShift').mockResolvedValue(created);

    render(
      <CreateNurseShiftModal
        open
        onOpenChange={vi.fn()}
        sourceSchedule={undefined}
        onCreated={onCreated}
      />,
    );

    await user.type(screen.getByLabelText('Enfermeiros'), 'Maria');
    await user.type(screen.getByLabelText('Horário do turno'), '09:00');
    await user.click(screen.getByRole('button', { name: 'Adicionar' }));
    await user.click(screen.getByRole('button', { name: 'Criar' }));

    await waitFor(() => {
      expect(nurseShiftsApi.createNurseShift).toHaveBeenCalledWith({
        startDate: expect.any(String),
        assignments: [{ name: 'Maria', shiftTime: '09:00' }],
      });
      expect(onCreated).toHaveBeenCalledWith(created);
    });
  });

  it('shows validation error when submitting without assignments', async () => {
    const user = userEvent.setup();

    render(
      <CreateNurseShiftModal
        open
        onOpenChange={vi.fn()}
        sourceSchedule={undefined}
        onCreated={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Criar' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Adicione pelo menos um enfermeiro.');
  });

  it('shows API error and keeps the modal open', async () => {
    const user = userEvent.setup();

    vi.spyOn(nurseShiftsApi, 'createNurseShift').mockRejectedValue(new Error('Falha ao criar'));

    render(
      <CreateNurseShiftModal
        open
        onOpenChange={vi.fn()}
        sourceSchedule={undefined}
        onCreated={vi.fn()}
      />,
    );

    await user.type(screen.getByLabelText('Enfermeiros'), 'Maria');
    await user.type(screen.getByLabelText('Horário do turno'), '09:00');
    await user.click(screen.getByRole('button', { name: 'Adicionar' }));
    await user.click(screen.getByRole('button', { name: 'Criar' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Falha ao criar');
    });
  });

  it('disables the create button while loading', async () => {
    const user = userEvent.setup();
    let resolveCreate: (value: NurseShiftScheduleResponse) => void;

    vi.spyOn(nurseShiftsApi, 'createNurseShift').mockReturnValue(
      new Promise((resolve) => {
        resolveCreate = resolve;
      }),
    );

    render(
      <CreateNurseShiftModal
        open
        onOpenChange={vi.fn()}
        sourceSchedule={undefined}
        onCreated={vi.fn()}
      />,
    );

    await user.type(screen.getByLabelText('Enfermeiros'), 'Maria');
    await user.type(screen.getByLabelText('Horário do turno'), '09:00');
    await user.click(screen.getByRole('button', { name: 'Adicionar' }));
    await user.click(screen.getByRole('button', { name: 'Criar' }));

    expect(screen.getByRole('button', { name: 'Criar' })).toBeDisabled();

    resolveCreate!({
      id: 'shift-new',
      startDate: '2025-06-19',
      days: [],
    });

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Criar' })).toBeEnabled();
    });
  });
});
