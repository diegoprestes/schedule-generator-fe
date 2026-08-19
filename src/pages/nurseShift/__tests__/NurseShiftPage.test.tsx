import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import * as nurseShiftsApi from '@/lib/api/nurseShifts';
import { addDays } from '@/lib/nurseShift/nurseShiftDefaults';
import type { NurseShiftDay, NurseShiftScheduleResponse } from '@/types/nurseShift';

import { NurseShiftPage } from '../NurseShiftPage';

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

function renderNurseShiftPage() {
  return render(
    <MemoryRouter>
      <NurseShiftPage />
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

describe('NurseShiftPage', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  beforeEach(() => {
    vi.spyOn(window, 'print').mockImplementation(() => {});
  });

  it('renders the page title in Portuguese', async () => {
    vi.spyOn(nurseShiftsApi, 'listNurseShifts').mockResolvedValue([]);

    renderNurseShiftPage();

    expect(
      screen.getByRole('heading', { name: 'Escala de Intervalos dos Enfermeiros' }),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Nenhuma escala de enfermeiros cadastrada')).toBeInTheDocument();
    });
  });

  it('shows loading indicator while fetching data', async () => {
    let resolveList: (value: []) => void;
    vi.spyOn(nurseShiftsApi, 'listNurseShifts').mockReturnValue(
      new Promise((resolve) => {
        resolveList = resolve;
      }),
    );

    renderNurseShiftPage();

    expect(screen.getByText('Carregando escala...')).toBeInTheDocument();

    resolveList!([]);

    await waitFor(() => {
      expect(screen.queryByText('Carregando escala...')).not.toBeInTheDocument();
    });
  });

  it('shows empty state when no nurse shifts exist', async () => {
    vi.spyOn(nurseShiftsApi, 'listNurseShifts').mockResolvedValue([]);

    renderNurseShiftPage();

    await waitFor(() => {
      expect(screen.getByText('Nenhuma escala de enfermeiros cadastrada')).toBeInTheDocument();
    });
  });

  it('renders the latest nurse shift schedule on success', async () => {
    vi.spyOn(nurseShiftsApi, 'listNurseShifts').mockResolvedValue([
      { id: 'shift-1', startDate: '2025-01-20' },
      { id: 'shift-0', startDate: '2025-01-01' },
    ]);
    vi.spyOn(nurseShiftsApi, 'getNurseShift').mockResolvedValue(createNurseShiftResponse());

    renderNurseShiftPage();

    await waitFor(() => {
      expect(screen.getByText('01/01')).toBeInTheDocument();
    });

    expect(screen.getByText('19/01')).toBeInTheDocument();
    expect(screen.getAllByText('Ana — 08:00')).toHaveLength(10);
    expect(screen.getAllByText('Bruno — 16:00')).toHaveLength(10);
    expect(nurseShiftsApi.getNurseShift).toHaveBeenCalledWith('shift-1');
  });

  it('shows list error message when listNurseShifts fails', async () => {
    vi.spyOn(nurseShiftsApi, 'listNurseShifts').mockRejectedValue(new Error('Falha na listagem'));

    renderNurseShiftPage();

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Falha na listagem');
    });

    expect(getToolbarButtons().newScale).toBeDisabled();
  });

  it('shows detail error message when getNurseShift fails', async () => {
    vi.spyOn(nurseShiftsApi, 'listNurseShifts').mockResolvedValue([
      { id: 'shift-1', startDate: '2025-01-01' },
    ]);
    vi.spyOn(nurseShiftsApi, 'getNurseShift').mockRejectedValue(new Error('Falha no detalhe'));

    renderNurseShiftPage();

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Falha no detalhe');
    });

    expect(getToolbarButtons().newScale).toBeDisabled();
  });

  it('opens the create modal when clicking Nova Escala', async () => {
    const user = userEvent.setup();

    vi.spyOn(nurseShiftsApi, 'listNurseShifts').mockResolvedValue([]);

    renderNurseShiftPage();

    await waitFor(() => {
      expect(screen.getByText('Nenhuma escala de enfermeiros cadastrada')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Nova Escala' }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Nova Escala' })).toBeInTheDocument();
  });

  it('refetches nurse shifts and selects the created schedule after submit', async () => {
    const user = userEvent.setup();
    const startDate = '2025-06-19';
    const created: NurseShiftScheduleResponse = {
      id: 'shift-new',
      startDate,
      days: createDays(10, startDate),
    };

    vi.spyOn(nurseShiftsApi, 'listNurseShifts')
      .mockResolvedValueOnce([])
      .mockResolvedValue([{ id: 'shift-new', startDate }]);
    vi.spyOn(nurseShiftsApi, 'createNurseShift').mockResolvedValue(created);
    vi.spyOn(nurseShiftsApi, 'getNurseShift').mockResolvedValue(created);

    renderNurseShiftPage();

    await waitFor(() => {
      expect(screen.getByText('Nenhuma escala de enfermeiros cadastrada')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Nova Escala' }));
    await user.type(screen.getByLabelText('Enfermeiros'), 'Maria');
    await user.type(screen.getByLabelText('Horário do turno'), '09:00');
    await user.click(screen.getByRole('button', { name: 'Adicionar' }));
    await user.click(screen.getByRole('button', { name: 'Criar' }));

    await waitFor(() => {
      expect(nurseShiftsApi.listNurseShifts).toHaveBeenCalledTimes(2);
      expect(nurseShiftsApi.getNurseShift).toHaveBeenCalledWith('shift-new');
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(screen.getByText('19/06')).toBeInTheDocument();
    });
  });

  it('navigates to an older schedule when clicking previous', async () => {
    const user = userEvent.setup();

    vi.spyOn(nurseShiftsApi, 'listNurseShifts').mockResolvedValue([
      { id: 'shift-new', startDate: '2025-02-01' },
      { id: 'shift-old', startDate: '2025-01-01' },
    ]);
    vi.spyOn(nurseShiftsApi, 'getNurseShift').mockImplementation(async (id) =>
      createNurseShiftResponse(id),
    );

    renderNurseShiftPage();

    await waitFor(() => {
      expect(nurseShiftsApi.getNurseShift).toHaveBeenCalledWith('shift-new');
    });

    await user.click(screen.getByRole('button', { name: 'Escala anterior' }));

    await waitFor(() => {
      expect(nurseShiftsApi.getNurseShift).toHaveBeenCalledWith('shift-old');
    });
  });

  it('navigates to a newer schedule when clicking next', async () => {
    const user = userEvent.setup();

    vi.spyOn(nurseShiftsApi, 'listNurseShifts').mockResolvedValue([
      { id: 'shift-new', startDate: '2025-02-01' },
      { id: 'shift-old', startDate: '2025-01-01' },
    ]);
    vi.spyOn(nurseShiftsApi, 'getNurseShift').mockImplementation(async (id) =>
      createNurseShiftResponse(id),
    );

    renderNurseShiftPage();

    await waitFor(() => {
      expect(nurseShiftsApi.getNurseShift).toHaveBeenCalledWith('shift-new');
    });

    await user.click(screen.getByRole('button', { name: 'Escala anterior' }));

    await waitFor(() => {
      expect(nurseShiftsApi.getNurseShift).toHaveBeenCalledWith('shift-old');
    });

    await user.click(screen.getByRole('button', { name: 'Próxima escala' }));

    await waitFor(() => {
      expect(nurseShiftsApi.getNurseShift).toHaveBeenCalledWith('shift-new');
    });
  });

  it('returns to the current scale when clicking Escala Atual', async () => {
    const user = userEvent.setup();

    vi.spyOn(nurseShiftsApi, 'listNurseShifts').mockResolvedValue([
      { id: 'shift-new', startDate: '2025-02-01' },
      { id: 'shift-old', startDate: '2025-01-01' },
    ]);
    vi.spyOn(nurseShiftsApi, 'getNurseShift').mockImplementation(async (id) =>
      createNurseShiftResponse(id),
    );

    renderNurseShiftPage();

    await waitFor(() => {
      expect(nurseShiftsApi.getNurseShift).toHaveBeenCalledWith('shift-new');
    });

    await user.click(screen.getByRole('button', { name: 'Escala anterior' }));

    await waitFor(() => {
      expect(nurseShiftsApi.getNurseShift).toHaveBeenCalledWith('shift-old');
    });

    const currentButton = screen.getByRole('button', { name: 'Escala Atual' });
    expect(currentButton).toBeEnabled();

    await user.click(currentButton);

    await waitFor(() => {
      expect(nurseShiftsApi.getNurseShift).toHaveBeenCalledWith('shift-new');
    });
  });

  it('hides Nova Escala when viewing a historical schedule', async () => {
    const user = userEvent.setup();

    vi.spyOn(nurseShiftsApi, 'listNurseShifts').mockResolvedValue([
      { id: 'shift-new', startDate: '2025-02-01' },
      { id: 'shift-old', startDate: '2025-01-01' },
    ]);
    vi.spyOn(nurseShiftsApi, 'getNurseShift').mockImplementation(async (id) =>
      createNurseShiftResponse(id),
    );

    renderNurseShiftPage();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Nova Escala' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Escala anterior' }));

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'Nova Escala' })).not.toBeInTheDocument();
    });
  });

  it('enables Imprimir when the schedule grid is visible', async () => {
    vi.spyOn(nurseShiftsApi, 'listNurseShifts').mockResolvedValue([
      { id: 'shift-1', startDate: '2025-01-20' },
    ]);
    vi.spyOn(nurseShiftsApi, 'getNurseShift').mockResolvedValue(createNurseShiftResponse());

    renderNurseShiftPage();

    await waitFor(() => {
      expect(screen.getByText('01/01')).toBeInTheDocument();
    });

    expect(getToolbarButtons().print).toBeEnabled();
  });
});
