import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import * as routinesApi from '@/lib/api/routines';
import type { RoutineListItem, RoutineScheduleResponse } from '@/types/routine';

import { RoutinePage } from '../RoutinePage';

function createRoutineResponse(id = 'routine-1'): RoutineScheduleResponse {
  return {
    id,
    startDate: '2025-06-02',
    tasks: ['Limpeza', 'Organização'],
    schedule: [
      { date: '2025-06-02', participants: ['Jessica', 'Ana'] },
      { date: '2025-06-09', participants: ['Ana', 'Jessica'] },
      { date: '2025-06-16', participants: ['Jessica', 'Ana'] },
      { date: '2025-06-23', participants: ['Ana', 'Jessica'] },
    ],
  };
}

function renderRoutinePage() {
  return render(
    <MemoryRouter>
      <RoutinePage />
    </MemoryRouter>,
  );
}

function getToolbarButtons() {
  return {
    print: screen.getByRole('button', { name: /Imprimir/i }),
    newScale: screen.getByRole('button', { name: 'Nova Escala' }),
    previous: screen.getByRole('button', { name: 'Escala anterior' }),
    next: screen.getByRole('button', { name: 'Próxima escala' }),
    current: screen.getByRole('button', { name: 'Escala Atual' }),
    delete: screen.getByRole('button', { name: 'Deletar escala' }),
  };
}

describe('RoutinePage', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  beforeEach(() => {
    vi.spyOn(window, 'print').mockImplementation(() => {});
  });

  it('renders the page title in Portuguese', async () => {
    vi.spyOn(routinesApi, 'listRoutines').mockResolvedValue([]);

    renderRoutinePage();

    expect(screen.getByRole('heading', { name: 'Escala de Rotinas' })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Nenhuma escala de rotinas cadastrada')).toBeInTheDocument();
    });
  });

  it('shows loading indicator while fetching data', async () => {
    let resolveList: (value: RoutineListItem[]) => void;
    vi.spyOn(routinesApi, 'listRoutines').mockReturnValue(
      new Promise((resolve) => {
        resolveList = resolve;
      }),
    );

    renderRoutinePage();

    expect(screen.getByRole('status', { name: 'Carregando' })).toBeInTheDocument();
    expect(screen.getByText('Carregando rotinas...')).toBeInTheDocument();

    resolveList!([]);

    await waitFor(() => {
      expect(screen.queryByRole('status', { name: 'Carregando' })).not.toBeInTheDocument();
    });
  });

  it('shows error message when fetch fails', async () => {
    vi.spyOn(routinesApi, 'listRoutines').mockRejectedValue(new Error('Failed to fetch'));

    renderRoutinePage();

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    expect(screen.getByText('Não foi possível conectar ao servidor.')).toBeInTheDocument();
    expect(screen.getByText('Verifique se o servidor está em execução.')).toBeInTheDocument();
    expect(getToolbarButtons().newScale).toBeDisabled();
  });

  it('renders the latest routine on success', async () => {
    vi.spyOn(routinesApi, 'listRoutines').mockResolvedValue([
      { id: 'routine-1', startDate: '2025-06-01' },
      { id: 'routine-0', startDate: '2025-01-01' },
    ]);
    vi.spyOn(routinesApi, 'getRoutine').mockResolvedValue(createRoutineResponse('routine-1'));

    renderRoutinePage();

    await waitFor(() => {
      expect(screen.getByText('02/06 a 08/06')).toBeInTheDocument();
    });

    expect(screen.getAllByText('Limpeza').length).toBeGreaterThan(0);
    expect(screen.getAllByText('JESSICA').length).toBeGreaterThan(0);
    expect(routinesApi.getRoutine).toHaveBeenCalledWith('routine-1');
  });

  it('renders all toolbar buttons on the current scale', async () => {
    vi.spyOn(routinesApi, 'listRoutines').mockResolvedValue([
      { id: 'routine-1', startDate: '2025-06-01' },
    ]);
    vi.spyOn(routinesApi, 'getRoutine').mockResolvedValue(createRoutineResponse());

    renderRoutinePage();

    await waitFor(() => {
      expect(screen.getByText('02/06 a 08/06')).toBeInTheDocument();
    });

    const toolbar = getToolbarButtons();
    expect(toolbar.print).toBeInTheDocument();
    expect(toolbar.newScale).toBeInTheDocument();
    expect(toolbar.previous).toBeInTheDocument();
    expect(toolbar.next).toBeInTheDocument();
    expect(toolbar.current).toBeInTheDocument();
    expect(toolbar.delete).toBeInTheDocument();
  });

  it('hides Nova Escala when viewing a historical routine', async () => {
    const user = userEvent.setup();

    vi.spyOn(routinesApi, 'listRoutines').mockResolvedValue([
      { id: 'routine-new', startDate: '2025-06-01' },
      { id: 'routine-old', startDate: '2025-01-01' },
    ]);
    vi.spyOn(routinesApi, 'getRoutine').mockImplementation(async (id) => createRoutineResponse(id));

    renderRoutinePage();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Nova Escala' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Escala anterior' }));

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'Nova Escala' })).not.toBeInTheDocument();
    });
  });

  it('navigates to an older routine when clicking previous', async () => {
    const user = userEvent.setup();

    vi.spyOn(routinesApi, 'listRoutines').mockResolvedValue([
      { id: 'routine-new', startDate: '2025-06-01' },
      { id: 'routine-old', startDate: '2025-01-01' },
    ]);
    vi.spyOn(routinesApi, 'getRoutine').mockImplementation(async (id) => createRoutineResponse(id));

    renderRoutinePage();

    await waitFor(() => {
      expect(routinesApi.getRoutine).toHaveBeenCalledWith('routine-new');
    });

    await user.click(screen.getByRole('button', { name: 'Escala anterior' }));

    await waitFor(() => {
      expect(routinesApi.getRoutine).toHaveBeenCalledWith('routine-old');
    });
  });

  it('navigates to a newer routine when clicking next', async () => {
    const user = userEvent.setup();

    vi.spyOn(routinesApi, 'listRoutines').mockResolvedValue([
      { id: 'routine-new', startDate: '2025-06-01' },
      { id: 'routine-old', startDate: '2025-01-01' },
    ]);
    vi.spyOn(routinesApi, 'getRoutine').mockImplementation(async (id) => createRoutineResponse(id));

    renderRoutinePage();

    await waitFor(() => {
      expect(routinesApi.getRoutine).toHaveBeenCalledWith('routine-new');
    });

    await user.click(screen.getByRole('button', { name: 'Escala anterior' }));

    await waitFor(() => {
      expect(routinesApi.getRoutine).toHaveBeenCalledWith('routine-old');
    });

    await user.click(screen.getByRole('button', { name: 'Próxima escala' }));

    await waitFor(() => {
      expect(routinesApi.getRoutine).toHaveBeenCalledWith('routine-new');
    });
  });

  it('returns to the current scale when clicking Escala Atual', async () => {
    const user = userEvent.setup();

    vi.spyOn(routinesApi, 'listRoutines').mockResolvedValue([
      { id: 'routine-new', startDate: '2025-06-01' },
      { id: 'routine-old', startDate: '2025-01-01' },
    ]);
    vi.spyOn(routinesApi, 'getRoutine').mockImplementation(async (id) => createRoutineResponse(id));

    renderRoutinePage();

    await waitFor(() => {
      expect(routinesApi.getRoutine).toHaveBeenCalledWith('routine-new');
    });

    await user.click(screen.getByRole('button', { name: 'Escala anterior' }));

    await waitFor(() => {
      expect(routinesApi.getRoutine).toHaveBeenCalledWith('routine-old');
    });

    const currentButton = screen.getByRole('button', { name: 'Escala Atual' });
    expect(currentButton).toBeEnabled();

    await user.click(currentButton);

    await waitFor(() => {
      expect(routinesApi.getRoutine).toHaveBeenCalledWith('routine-new');
    });
  });

  it('disables navigation at list boundaries and Escala Atual on the newest routine', async () => {
    vi.spyOn(routinesApi, 'listRoutines').mockResolvedValue([
      { id: 'routine-new', startDate: '2025-06-01' },
      { id: 'routine-mid', startDate: '2025-03-01' },
      { id: 'routine-old', startDate: '2025-01-01' },
    ]);
    vi.spyOn(routinesApi, 'getRoutine').mockImplementation(async (id) => createRoutineResponse(id));

    renderRoutinePage();

    await waitFor(() => {
      expect(routinesApi.getRoutine).toHaveBeenCalledWith('routine-new');
    });

    const toolbar = getToolbarButtons();
    expect(toolbar.previous).toBeEnabled();
    expect(toolbar.next).toBeDisabled();
    expect(toolbar.current).toBeDisabled();
  });

  it('disables Imprimir without a visible schedule and keeps Nova Escala enabled', async () => {
    const user = userEvent.setup();

    vi.spyOn(routinesApi, 'listRoutines').mockResolvedValue([]);

    renderRoutinePage();

    await waitFor(() => {
      expect(screen.getByText('Nenhuma escala de rotinas cadastrada')).toBeInTheDocument();
    });

    const toolbar = getToolbarButtons();
    expect(toolbar.print).toBeDisabled();
    expect(toolbar.newScale).toBeEnabled();

    await user.click(toolbar.newScale);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Nova Escala' })).toBeInTheDocument();
  });

  it('opens the create modal when clicking Nova Escala', async () => {
    const user = userEvent.setup();

    vi.spyOn(routinesApi, 'listRoutines').mockResolvedValue([]);

    renderRoutinePage();

    await waitFor(() => {
      expect(screen.getByText('Nenhuma escala de rotinas cadastrada')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Nova Escala' }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Nova Escala' })).toBeInTheDocument();
  });

  it('refetches routines and selects the created routine after submit', async () => {
    const user = userEvent.setup();

    const startDate = '2025-06-16';
    const created: RoutineScheduleResponse = {
      id: 'routine-new',
      startDate,
      tasks: ['Limpeza'],
      schedule: [{ date: startDate, participants: ['Maria'] }],
    };

    vi.spyOn(routinesApi, 'listRoutines')
      .mockResolvedValueOnce([])
      .mockResolvedValue([{ id: 'routine-new', startDate }]);
    vi.spyOn(routinesApi, 'createRoutine').mockResolvedValue(created);
    vi.spyOn(routinesApi, 'getRoutine').mockResolvedValue(created);

    renderRoutinePage();

    await waitFor(() => {
      expect(screen.getByText('Nenhuma escala de rotinas cadastrada')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Nova Escala' }));
    await user.type(screen.getByLabelText('Colaboradores'), 'Maria');
    await user.click(screen.getAllByRole('button', { name: 'Adicionar' })[0]);
    await user.click(screen.getByRole('button', { name: 'Criar' }));

    await waitFor(() => {
      expect(routinesApi.listRoutines).toHaveBeenCalledTimes(2);
      expect(routinesApi.getRoutine).toHaveBeenCalledWith('routine-new');
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(screen.getByText('16/06 a 22/06')).toBeInTheDocument();
      expect(screen.getByText('MARIA')).toBeInTheDocument();
    });
  });

  it('enables Imprimir when routine data is visible', async () => {
    vi.spyOn(routinesApi, 'listRoutines').mockResolvedValue([
      { id: 'routine-1', startDate: '2025-06-01' },
    ]);
    vi.spyOn(routinesApi, 'getRoutine').mockResolvedValue(createRoutineResponse());

    renderRoutinePage();

    await waitFor(() => {
      expect(screen.getByText('02/06 a 08/06')).toBeInTheDocument();
    });

    expect(getToolbarButtons().print).toBeEnabled();
  });

  it('calls window.print when clicking Imprimir with visible routine data', async () => {
    const user = userEvent.setup();

    vi.spyOn(routinesApi, 'listRoutines').mockResolvedValue([
      { id: 'routine-1', startDate: '2025-06-01' },
    ]);
    vi.spyOn(routinesApi, 'getRoutine').mockResolvedValue(createRoutineResponse());

    renderRoutinePage();

    await waitFor(() => {
      expect(screen.getByText('02/06 a 08/06')).toBeInTheDocument();
    });

    await user.click(getToolbarButtons().print);

    expect(window.print).toHaveBeenCalledOnce();
  });

  it('opens delete confirmation modal when clicking Deletar escala', async () => {
    const user = userEvent.setup();

    vi.spyOn(routinesApi, 'listRoutines').mockResolvedValue([
      { id: 'routine-1', startDate: '2025-06-01' },
    ]);
    vi.spyOn(routinesApi, 'getRoutine').mockResolvedValue(createRoutineResponse());

    renderRoutinePage();

    await waitFor(() => {
      expect(screen.getByText('02/06 a 08/06')).toBeInTheDocument();
    });

    await user.click(getToolbarButtons().delete);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Excluir escala' })).toBeInTheDocument();
  });

  it('calls deleteRoutine and refetches when confirming delete', async () => {
    const user = userEvent.setup();

    vi.spyOn(routinesApi, 'listRoutines')
      .mockResolvedValueOnce([{ id: 'routine-1', startDate: '2025-06-01' }])
      .mockResolvedValue([]);
    vi.spyOn(routinesApi, 'getRoutine').mockResolvedValue(createRoutineResponse());
    const deleteRoutineMock = vi.spyOn(routinesApi, 'deleteRoutine').mockResolvedValue(undefined);

    renderRoutinePage();

    await waitFor(() => {
      expect(screen.getByText('02/06 a 08/06')).toBeInTheDocument();
    });

    await user.click(getToolbarButtons().delete);
    await user.click(screen.getByRole('button', { name: 'Excluir' }));

    await waitFor(() => {
      expect(deleteRoutineMock).toHaveBeenCalledWith('routine-1');
      expect(routinesApi.listRoutines).toHaveBeenCalledTimes(2);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(screen.getByText('Nenhuma escala de rotinas cadastrada')).toBeInTheDocument();
    });
  });

  it('does not call deleteRoutine when cancelling delete confirmation', async () => {
    const user = userEvent.setup();

    vi.spyOn(routinesApi, 'listRoutines').mockResolvedValue([
      { id: 'routine-1', startDate: '2025-06-01' },
    ]);
    vi.spyOn(routinesApi, 'getRoutine').mockResolvedValue(createRoutineResponse());
    const deleteRoutineMock = vi.spyOn(routinesApi, 'deleteRoutine').mockResolvedValue(undefined);

    renderRoutinePage();

    await waitFor(() => {
      expect(screen.getByText('02/06 a 08/06')).toBeInTheDocument();
    });

    await user.click(getToolbarButtons().delete);
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(deleteRoutineMock).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('02/06 a 08/06')).toBeInTheDocument();
  });
});
