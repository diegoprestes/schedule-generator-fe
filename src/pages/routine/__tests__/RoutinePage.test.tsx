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
    startDate: '2025-01-01',
    tasks: ['Limpeza', 'Organização'],
    schedule: [
      { date: '2025-01-01', participants: ['Jessica', 'Ana'] },
      { date: '2025-01-08', participants: ['Bete', 'Luana'] },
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

    expect(screen.getByRole('heading', { name: 'Rotinas' })).toBeInTheDocument();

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
      expect(screen.getByText(/"id": "routine-1"/)).toBeInTheDocument();
    });

    expect(screen.queryByText(/"id": "routine-0"/)).not.toBeInTheDocument();
    expect(routinesApi.getRoutine).toHaveBeenCalledWith('routine-1');
  });

  it('renders all toolbar buttons on the current scale', async () => {
    vi.spyOn(routinesApi, 'listRoutines').mockResolvedValue([
      { id: 'routine-1', startDate: '2025-06-01' },
    ]);
    vi.spyOn(routinesApi, 'getRoutine').mockResolvedValue(createRoutineResponse());

    renderRoutinePage();

    await waitFor(() => {
      expect(screen.getByText(/"id": "routine-1"/)).toBeInTheDocument();
    });

    const toolbar = getToolbarButtons();
    expect(toolbar.print).toBeInTheDocument();
    expect(toolbar.newScale).toBeInTheDocument();
    expect(toolbar.previous).toBeInTheDocument();
    expect(toolbar.next).toBeInTheDocument();
    expect(toolbar.current).toBeInTheDocument();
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
    vi.spyOn(routinesApi, 'listRoutines').mockResolvedValue([]);

    renderRoutinePage();

    await waitFor(() => {
      expect(screen.getByText('Nenhuma escala de rotinas cadastrada')).toBeInTheDocument();
    });

    const toolbar = getToolbarButtons();
    expect(toolbar.print).toBeDisabled();
    expect(toolbar.newScale).toBeEnabled();
  });

  it('enables Imprimir when routine data is visible', async () => {
    vi.spyOn(routinesApi, 'listRoutines').mockResolvedValue([
      { id: 'routine-1', startDate: '2025-06-01' },
    ]);
    vi.spyOn(routinesApi, 'getRoutine').mockResolvedValue(createRoutineResponse());

    renderRoutinePage();

    await waitFor(() => {
      expect(screen.getByText(/"id": "routine-1"/)).toBeInTheDocument();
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
      expect(screen.getByText(/"id": "routine-1"/)).toBeInTheDocument();
    });

    await user.click(getToolbarButtons().print);

    expect(window.print).toHaveBeenCalledOnce();
  });
});
