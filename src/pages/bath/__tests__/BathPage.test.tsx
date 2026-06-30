import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import * as bathsApi from '@/lib/api/baths';
import type { BathListItem, BathScheduleResponse } from '@/types/bath';

import { BATH_SCHEDULE_FOOTER_NOTE } from '../BathScheduleGrid';
import { BathPage } from '../BathPage';

function createBathResponse(id = 'bath-1'): BathScheduleResponse {
  return {
    id,
    startDate: '2025-01-20',
    schedule: [
      {
        date: '2025-01-20',
        firstPair: ['Ana', 'Maria'],
        secondPair: ['João', 'Pedro'],
      },
      {
        date: '2025-01-21',
        firstPair: ['Ana', 'João'],
        secondPair: ['Maria', 'Pedro'],
      },
    ],
  };
}

function renderBathPage() {
  return render(
    <MemoryRouter>
      <BathPage />
    </MemoryRouter>,
  );
}

function expectVisibleSchedule() {
  expect(screen.getByText('20/01')).toBeInTheDocument();
  expect(screen.getByText('21/01')).toBeInTheDocument();
  expect(screen.getAllByText('Ana').length).toBeGreaterThan(0);
  expect(screen.getByText(BATH_SCHEDULE_FOOTER_NOTE)).toBeInTheDocument();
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

describe('BathPage', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  beforeEach(() => {
    vi.spyOn(window, 'print').mockImplementation(() => {});
  });

  it('renders the page title in Portuguese', async () => {
    vi.spyOn(bathsApi, 'listBaths').mockResolvedValue([]);

    renderBathPage();

    expect(screen.getByRole('heading', { name: 'Escala de Banhos' })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Nenhuma escala de banhos cadastrada')).toBeInTheDocument();
    });
  });

  it('shows loading indicator while fetching data', async () => {
    let resolveList: (value: BathListItem[]) => void;
    vi.spyOn(bathsApi, 'listBaths').mockReturnValue(
      new Promise((resolve) => {
        resolveList = resolve;
      }),
    );

    renderBathPage();

    expect(screen.getByRole('status', { name: 'Carregando' })).toBeInTheDocument();
    expect(screen.getByText('Carregando banhos...')).toBeInTheDocument();

    resolveList!([]);

    await waitFor(() => {
      expect(screen.queryByRole('status', { name: 'Carregando' })).not.toBeInTheDocument();
    });
  });

  it('shows empty state when no baths exist', async () => {
    vi.spyOn(bathsApi, 'listBaths').mockResolvedValue([]);

    renderBathPage();

    await waitFor(() => {
      expect(screen.getByText('Nenhuma escala de banhos cadastrada')).toBeInTheDocument();
    });
  });

  it('shows error message when listBaths fails', async () => {
    vi.spyOn(bathsApi, 'listBaths').mockRejectedValue(new Error('Falha na listagem'));

    renderBathPage();

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Falha na listagem');
    });

    expect(getToolbarButtons().newScale).toBeDisabled();
  });

  it('renders the latest bath on success', async () => {
    vi.spyOn(bathsApi, 'listBaths').mockResolvedValue([
      { id: 'bath-1', startDate: '2025-01-20' },
      { id: 'bath-0', startDate: '2025-01-01' },
    ]);
    vi.spyOn(bathsApi, 'getBath').mockResolvedValue(createBathResponse('bath-1'));

    renderBathPage();

    await waitFor(() => {
      expectVisibleSchedule();
    });

    expect(bathsApi.getBath).toHaveBeenCalledWith('bath-1');
  });

  it('renders all toolbar buttons on the current scale', async () => {
    vi.spyOn(bathsApi, 'listBaths').mockResolvedValue([{ id: 'bath-1', startDate: '2025-01-20' }]);
    vi.spyOn(bathsApi, 'getBath').mockResolvedValue(createBathResponse());

    renderBathPage();

    await waitFor(() => {
      expectVisibleSchedule();
    });

    const toolbar = getToolbarButtons();
    expect(toolbar.print).toBeInTheDocument();
    expect(toolbar.newScale).toBeInTheDocument();
    expect(toolbar.previous).toBeInTheDocument();
    expect(toolbar.next).toBeInTheDocument();
    expect(toolbar.current).toBeInTheDocument();
    expect(toolbar.delete).toBeInTheDocument();
  });

  it('hides Nova Escala when viewing a historical bath', async () => {
    const user = userEvent.setup();

    vi.spyOn(bathsApi, 'listBaths').mockResolvedValue([
      { id: 'bath-new', startDate: '2025-01-20' },
      { id: 'bath-old', startDate: '2025-01-01' },
    ]);
    vi.spyOn(bathsApi, 'getBath').mockImplementation(async (id) => createBathResponse(id));

    renderBathPage();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Nova Escala' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Escala anterior' }));

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'Nova Escala' })).not.toBeInTheDocument();
    });
  });

  it('navigates to an older bath when clicking previous', async () => {
    const user = userEvent.setup();

    vi.spyOn(bathsApi, 'listBaths').mockResolvedValue([
      { id: 'bath-new', startDate: '2025-01-20' },
      { id: 'bath-old', startDate: '2025-01-01' },
    ]);
    vi.spyOn(bathsApi, 'getBath').mockImplementation(async (id) => createBathResponse(id));

    renderBathPage();

    await waitFor(() => {
      expect(bathsApi.getBath).toHaveBeenCalledWith('bath-new');
    });

    await user.click(screen.getByRole('button', { name: 'Escala anterior' }));

    await waitFor(() => {
      expect(bathsApi.getBath).toHaveBeenCalledWith('bath-old');
    });
  });

  it('navigates to a newer bath when clicking next', async () => {
    const user = userEvent.setup();

    vi.spyOn(bathsApi, 'listBaths').mockResolvedValue([
      { id: 'bath-new', startDate: '2025-01-20' },
      { id: 'bath-old', startDate: '2025-01-01' },
    ]);
    vi.spyOn(bathsApi, 'getBath').mockImplementation(async (id) => createBathResponse(id));

    renderBathPage();

    await waitFor(() => {
      expect(bathsApi.getBath).toHaveBeenCalledWith('bath-new');
    });

    await user.click(screen.getByRole('button', { name: 'Escala anterior' }));

    await waitFor(() => {
      expect(bathsApi.getBath).toHaveBeenCalledWith('bath-old');
    });

    await user.click(screen.getByRole('button', { name: 'Próxima escala' }));

    await waitFor(() => {
      expect(bathsApi.getBath).toHaveBeenCalledWith('bath-new');
    });
  });

  it('returns to the current scale when clicking Escala Atual', async () => {
    const user = userEvent.setup();

    vi.spyOn(bathsApi, 'listBaths').mockResolvedValue([
      { id: 'bath-new', startDate: '2025-01-20' },
      { id: 'bath-old', startDate: '2025-01-01' },
    ]);
    vi.spyOn(bathsApi, 'getBath').mockImplementation(async (id) => createBathResponse(id));

    renderBathPage();

    await waitFor(() => {
      expect(bathsApi.getBath).toHaveBeenCalledWith('bath-new');
    });

    await user.click(screen.getByRole('button', { name: 'Escala anterior' }));

    await waitFor(() => {
      expect(bathsApi.getBath).toHaveBeenCalledWith('bath-old');
    });

    const currentButton = screen.getByRole('button', { name: 'Escala Atual' });
    expect(currentButton).toBeEnabled();

    await user.click(currentButton);

    await waitFor(() => {
      expect(bathsApi.getBath).toHaveBeenCalledWith('bath-new');
    });
  });

  it('disables navigation at list boundaries and Escala Atual on the newest bath', async () => {
    vi.spyOn(bathsApi, 'listBaths').mockResolvedValue([
      { id: 'bath-new', startDate: '2025-01-20' },
      { id: 'bath-mid', startDate: '2025-01-10' },
      { id: 'bath-old', startDate: '2025-01-01' },
    ]);
    vi.spyOn(bathsApi, 'getBath').mockImplementation(async (id) => createBathResponse(id));

    renderBathPage();

    await waitFor(() => {
      expect(bathsApi.getBath).toHaveBeenCalledWith('bath-new');
    });

    const toolbar = getToolbarButtons();
    expect(toolbar.previous).toBeEnabled();
    expect(toolbar.next).toBeDisabled();
    expect(toolbar.current).toBeDisabled();
  });

  it('disables Imprimir without a visible schedule and keeps Nova Escala enabled', async () => {
    const user = userEvent.setup();

    vi.spyOn(bathsApi, 'listBaths').mockResolvedValue([]);

    renderBathPage();

    await waitFor(() => {
      expect(screen.getByText('Nenhuma escala de banhos cadastrada')).toBeInTheDocument();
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

    vi.spyOn(bathsApi, 'listBaths').mockResolvedValue([]);

    renderBathPage();

    await waitFor(() => {
      expect(screen.getByText('Nenhuma escala de banhos cadastrada')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Nova Escala' }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Nova Escala' })).toBeInTheDocument();
  });

  it('refetches baths and selects the created bath after submit', async () => {
    const user = userEvent.setup();

    const startDate = '2025-01-20';
    const created: BathScheduleResponse = {
      id: 'bath-new',
      startDate,
      schedule: [
        {
          date: startDate,
          firstPair: ['Ana', 'Maria'],
          secondPair: ['João', 'Pedro'],
        },
      ],
    };

    vi.spyOn(bathsApi, 'listBaths')
      .mockResolvedValueOnce([])
      .mockResolvedValue([{ id: 'bath-new', startDate }]);
    vi.spyOn(bathsApi, 'createBath').mockResolvedValue(created);
    vi.spyOn(bathsApi, 'getBath').mockResolvedValue(created);

    renderBathPage();

    await waitFor(() => {
      expect(screen.getByText('Nenhuma escala de banhos cadastrada')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Nova Escala' }));

    for (const name of ['Ana', 'Maria', 'João', 'Pedro']) {
      await user.type(screen.getByLabelText('Colaboradores'), name);
      await user.click(screen.getAllByRole('button', { name: 'Adicionar' })[1]);
    }

    await user.click(screen.getByRole('button', { name: 'Criar' }));

    await waitFor(() => {
      expect(bathsApi.listBaths).toHaveBeenCalledTimes(2);
      expect(bathsApi.getBath).toHaveBeenCalledWith('bath-new');
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(screen.getByText('20/01')).toBeInTheDocument();
      expect(screen.getByText(BATH_SCHEDULE_FOOTER_NOTE)).toBeInTheDocument();
    });
  });

  it('enables Imprimir when bath data is visible', async () => {
    vi.spyOn(bathsApi, 'listBaths').mockResolvedValue([{ id: 'bath-1', startDate: '2025-01-20' }]);
    vi.spyOn(bathsApi, 'getBath').mockResolvedValue(createBathResponse());

    renderBathPage();

    await waitFor(() => {
      expectVisibleSchedule();
    });

    expect(getToolbarButtons().print).toBeEnabled();
  });

  it('calls window.print when clicking Imprimir with visible bath data', async () => {
    const user = userEvent.setup();

    vi.spyOn(bathsApi, 'listBaths').mockResolvedValue([{ id: 'bath-1', startDate: '2025-01-20' }]);
    vi.spyOn(bathsApi, 'getBath').mockResolvedValue(createBathResponse());

    renderBathPage();

    await waitFor(() => {
      expectVisibleSchedule();
    });

    await user.click(getToolbarButtons().print);

    expect(window.print).toHaveBeenCalledOnce();
  });

  it('opens delete confirmation modal when clicking Deletar escala', async () => {
    const user = userEvent.setup();

    vi.spyOn(bathsApi, 'listBaths').mockResolvedValue([{ id: 'bath-1', startDate: '2025-01-20' }]);
    vi.spyOn(bathsApi, 'getBath').mockResolvedValue(createBathResponse());

    renderBathPage();

    await waitFor(() => {
      expectVisibleSchedule();
    });

    await user.click(getToolbarButtons().delete);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Excluir escala' })).toBeInTheDocument();
  });

  it('calls deleteBath and refetches when confirming delete', async () => {
    const user = userEvent.setup();

    vi.spyOn(bathsApi, 'listBaths')
      .mockResolvedValueOnce([{ id: 'bath-1', startDate: '2025-01-20' }])
      .mockResolvedValue([]);
    vi.spyOn(bathsApi, 'getBath').mockResolvedValue(createBathResponse());
    const deleteBathMock = vi.spyOn(bathsApi, 'deleteBath').mockResolvedValue(undefined);

    renderBathPage();

    await waitFor(() => {
      expectVisibleSchedule();
    });

    await user.click(getToolbarButtons().delete);
    await user.click(screen.getByRole('button', { name: 'Excluir' }));

    await waitFor(() => {
      expect(deleteBathMock).toHaveBeenCalledWith('bath-1');
      expect(bathsApi.listBaths).toHaveBeenCalledTimes(2);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(screen.getByText('Nenhuma escala de banhos cadastrada')).toBeInTheDocument();
    });
  });

  it('does not call deleteBath when cancelling delete confirmation', async () => {
    const user = userEvent.setup();

    vi.spyOn(bathsApi, 'listBaths').mockResolvedValue([{ id: 'bath-1', startDate: '2025-01-20' }]);
    vi.spyOn(bathsApi, 'getBath').mockResolvedValue(createBathResponse());
    const deleteBathMock = vi.spyOn(bathsApi, 'deleteBath').mockResolvedValue(undefined);

    renderBathPage();

    await waitFor(() => {
      expectVisibleSchedule();
    });

    await user.click(getToolbarButtons().delete);
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(deleteBathMock).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expectVisibleSchedule();
  });
});
