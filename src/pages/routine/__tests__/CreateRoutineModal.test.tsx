import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import * as routinesApi from '@/lib/api/routines';
import type { RoutineScheduleResponse } from '@/types/routine';

import { CreateRoutineModal } from '../CreateRoutineModal';

function createRoutineResponse(id = 'routine-1'): RoutineScheduleResponse {
  return {
    id,
    startDate: '2025-06-02',
    tasks: ['Limpeza', 'Organização'],
    schedule: [
      { date: '2025-06-02', participants: ['Jessica', 'Ana', 'Bete', 'Luana'] },
      { date: '2025-06-09', participants: ['Ana', 'Bete', 'Luana', 'Jessica'] },
      { date: '2025-06-16', participants: ['Bete', 'Luana', 'Jessica', 'Ana'] },
      { date: '2025-06-23', participants: ['Luana', 'Jessica', 'Ana', 'Bete'] },
    ],
  };
}

describe('CreateRoutineModal', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('shows empty defaults when there is no source routine', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2025, 5, 19));

    render(
      <CreateRoutineModal
        open
        onOpenChange={vi.fn()}
        sourceRoutine={undefined}
        onCreated={vi.fn()}
      />,
    );

    expect(screen.getByLabelText('Data Inicial')).toHaveValue('2025-06-16');
    expect(screen.getByText('Período: 16/06/2025 a 07/07/2025')).toBeInTheDocument();
    expect(screen.getByText('Adicione pelo menos um colaborador.')).toBeInTheDocument();

    vi.useRealTimers();
  });

  it('prefills start date, participants and tasks from the source routine', async () => {
    render(
      <CreateRoutineModal
        open
        onOpenChange={vi.fn()}
        sourceRoutine={createRoutineResponse()}
        onCreated={vi.fn()}
      />,
    );

    expect(screen.getByLabelText('Data Inicial')).toHaveValue('2025-06-30');
    expect(screen.getByText('Período: 30/06/2025 a 21/07/2025')).toBeInTheDocument();
    expect(screen.getByText('Jessica')).toBeInTheDocument();
    expect(screen.getByText('Ana')).toBeInTheDocument();
    expect(screen.getByText('Bete')).toBeInTheDocument();
    expect(screen.getByText('Luana')).toBeInTheDocument();
    expect(screen.getByText('Limpeza')).toBeInTheDocument();
    expect(screen.getByText('Organização')).toBeInTheDocument();
  });

  it('adds and removes a participant', async () => {
    const user = userEvent.setup();

    render(
      <CreateRoutineModal
        open
        onOpenChange={vi.fn()}
        sourceRoutine={undefined}
        onCreated={vi.fn()}
      />,
    );

    await user.type(screen.getByLabelText('Colaboradores'), 'Maria');
    await user.click(screen.getAllByRole('button', { name: 'Adicionar' })[0]);

    expect(screen.getByText('Maria')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remover Maria' }));

    expect(screen.queryByText('Maria')).not.toBeInTheDocument();
  });

  it('adds and removes a task', async () => {
    const user = userEvent.setup();

    render(
      <CreateRoutineModal
        open
        onOpenChange={vi.fn()}
        sourceRoutine={undefined}
        onCreated={vi.fn()}
      />,
    );

    await user.type(screen.getByLabelText('Colaboradores'), 'Maria');
    await user.click(screen.getAllByRole('button', { name: 'Adicionar' })[0]);
    await user.type(screen.getByLabelText('Tarefas'), 'Limpeza');
    await user.click(screen.getAllByRole('button', { name: 'Adicionar' })[1]);

    expect(screen.getByText('Limpeza')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remover tarefa Limpeza' }));

    expect(screen.queryByText('Limpeza')).not.toBeInTheDocument();
  });

  it('submits the form and calls onCreated on success', async () => {
    const user = userEvent.setup();
    const onCreated = vi.fn();
    const created: RoutineScheduleResponse = {
      id: 'routine-new',
      startDate: '2025-06-16',
      tasks: ['Limpeza'],
      schedule: [],
    };

    vi.spyOn(routinesApi, 'createRoutine').mockResolvedValue(created);

    render(
      <CreateRoutineModal
        open
        onOpenChange={vi.fn()}
        sourceRoutine={undefined}
        onCreated={onCreated}
      />,
    );

    await user.type(screen.getByLabelText('Colaboradores'), 'Maria');
    await user.click(screen.getAllByRole('button', { name: 'Adicionar' })[0]);
    await user.type(screen.getByLabelText('Tarefas'), 'Limpeza');
    await user.click(screen.getAllByRole('button', { name: 'Adicionar' })[1]);
    await user.click(screen.getByRole('button', { name: 'Criar' }));

    await waitFor(() => {
      expect(routinesApi.createRoutine).toHaveBeenCalledWith({
        startDate: expect.any(String),
        participants: ['Maria'],
        tasks: ['Limpeza'],
      });
      expect(onCreated).toHaveBeenCalledWith(created);
    });
  });

  it('shows API error and keeps the modal open', async () => {
    const user = userEvent.setup();

    vi.spyOn(routinesApi, 'createRoutine').mockRejectedValue(new Error('Falha ao criar'));

    render(
      <CreateRoutineModal
        open
        onOpenChange={vi.fn()}
        sourceRoutine={undefined}
        onCreated={vi.fn()}
      />,
    );

    await user.type(screen.getByLabelText('Colaboradores'), 'Maria');
    await user.click(screen.getAllByRole('button', { name: 'Adicionar' })[0]);
    await user.click(screen.getByRole('button', { name: 'Criar' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Falha ao criar');
    });
  });

  it('disables the create button while loading', async () => {
    const user = userEvent.setup();
    let resolveCreate: (value: RoutineScheduleResponse) => void;

    vi.spyOn(routinesApi, 'createRoutine').mockReturnValue(
      new Promise((resolve) => {
        resolveCreate = resolve;
      }),
    );

    render(
      <CreateRoutineModal
        open
        onOpenChange={vi.fn()}
        sourceRoutine={undefined}
        onCreated={vi.fn()}
      />,
    );

    await user.type(screen.getByLabelText('Colaboradores'), 'Maria');
    await user.click(screen.getAllByRole('button', { name: 'Adicionar' })[0]);
    await user.click(screen.getByRole('button', { name: 'Criar' }));

    expect(screen.getByRole('button', { name: 'Criar' })).toBeDisabled();

    resolveCreate!({
      id: 'routine-new',
      startDate: '2025-06-16',
      tasks: [],
      schedule: [],
    });

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Criar' })).toBeEnabled();
    });
  });
});
