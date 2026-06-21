import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import * as routinesApi from '@/lib/api/routines';
import type { RoutineListItem } from '@/types/routine';

import { RoutinePage } from '../RoutinePage';

function renderRoutinePage() {
  return render(
    <MemoryRouter>
      <RoutinePage />
    </MemoryRouter>,
  );
}

describe('RoutinePage', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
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
  });

  it('displays routines as JSON when data is available', async () => {
    const routines: RoutineListItem[] = [
      { id: 'routine-1', startDate: '2025-01-01' },
      { id: 'routine-2', startDate: '2025-06-01' },
    ];
    vi.spyOn(routinesApi, 'listRoutines').mockResolvedValue(routines);

    renderRoutinePage();

    await waitFor(() => {
      expect(screen.getByText(/"id": "routine-1"/)).toBeInTheDocument();
    });

    expect(screen.getByText(/"id": "routine-2"/)).toBeInTheDocument();
  });
});
