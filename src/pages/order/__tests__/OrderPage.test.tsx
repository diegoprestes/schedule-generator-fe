import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import * as ordersApi from '@/lib/api/orders';
import { addDays } from '@/lib/order/orderDefaults';
import type { OrderScheduleResponse, ScheduleDay } from '@/types/order';

import { OrderPage } from '../OrderPage';

function createScheduleDay(date: string, overrides: Partial<ScheduleDay> = {}): ScheduleDay {
  return {
    date,
    dayOff: false,
    participants: ['Jessica', 'Ana', 'Bete', 'Luana'],
    ...overrides,
  };
}

function createSchedule(count: number, startDate = '2025-01-01'): ScheduleDay[] {
  return Array.from({ length: count }, (_, index) => createScheduleDay(addDays(startDate, index)));
}

function createOrderResponse(id = 'order-1'): OrderScheduleResponse {
  return {
    id,
    startDate: '2025-01-01',
    schedule: createSchedule(20),
  };
}

function renderOrderPage() {
  return render(
    <MemoryRouter>
      <OrderPage />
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

describe('OrderPage', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  beforeEach(() => {
    vi.spyOn(window, 'print').mockImplementation(() => {});
  });

  it('renders the page title in Portuguese', async () => {
    vi.spyOn(ordersApi, 'listOrders').mockResolvedValue([]);

    renderOrderPage();

    expect(screen.getByRole('heading', { name: 'Escala de Ordem' })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Nenhuma escala de ordem cadastrada')).toBeInTheDocument();
    });
  });

  it('shows loading indicator while fetching data', async () => {
    let resolveList: (value: []) => void;
    vi.spyOn(ordersApi, 'listOrders').mockReturnValue(
      new Promise((resolve) => {
        resolveList = resolve;
      }),
    );

    renderOrderPage();

    expect(screen.getByText('Carregando escala...')).toBeInTheDocument();

    resolveList!([]);

    await waitFor(() => {
      expect(screen.queryByText('Carregando escala...')).not.toBeInTheDocument();
    });
  });

  it('shows empty state when no orders exist', async () => {
    vi.spyOn(ordersApi, 'listOrders').mockResolvedValue([]);

    renderOrderPage();

    await waitFor(() => {
      expect(screen.getByText('Nenhuma escala de ordem cadastrada')).toBeInTheDocument();
    });
  });

  it('renders the latest order schedule on success', async () => {
    vi.spyOn(ordersApi, 'listOrders').mockResolvedValue([
      { id: 'order-1', startDate: '2025-01-20' },
      { id: 'order-0', startDate: '2025-01-01' },
    ]);
    vi.spyOn(ordersApi, 'getOrder').mockResolvedValue(createOrderResponse());

    renderOrderPage();

    await waitFor(() => {
      expect(screen.getByText('01/01')).toBeInTheDocument();
    });

    expect(screen.getByText('20/01')).toBeInTheDocument();
    expect(screen.getAllByText('1: Jessica')).toHaveLength(20);
    expect(ordersApi.getOrder).toHaveBeenCalledWith('order-1');
  });

  it('shows list error message when listOrders fails', async () => {
    vi.spyOn(ordersApi, 'listOrders').mockRejectedValue(new Error('Falha na listagem'));

    renderOrderPage();

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Falha na listagem');
    });

    expect(getToolbarButtons().newScale).toBeDisabled();
  });

  it('shows detail error message when getOrder fails', async () => {
    vi.spyOn(ordersApi, 'listOrders').mockResolvedValue([
      { id: 'order-1', startDate: '2025-01-01' },
    ]);
    vi.spyOn(ordersApi, 'getOrder').mockRejectedValue(new Error('Falha no detalhe'));

    renderOrderPage();

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Falha no detalhe');
    });

    expect(getToolbarButtons().newScale).toBeDisabled();
  });

  it('renders all toolbar buttons on the current scale', async () => {
    vi.spyOn(ordersApi, 'listOrders').mockResolvedValue([
      { id: 'order-1', startDate: '2025-01-20' },
    ]);
    vi.spyOn(ordersApi, 'getOrder').mockResolvedValue(createOrderResponse());

    renderOrderPage();

    await waitFor(() => {
      expect(screen.getByText('01/01')).toBeInTheDocument();
    });

    const toolbar = getToolbarButtons();
    expect(toolbar.print).toBeInTheDocument();
    expect(toolbar.newScale).toBeInTheDocument();
    expect(toolbar.previous).toBeInTheDocument();
    expect(toolbar.next).toBeInTheDocument();
    expect(toolbar.current).toBeInTheDocument();
    expect(toolbar.delete).toBeInTheDocument();
  });

  it('hides Nova Escala when viewing a historical order', async () => {
    const user = userEvent.setup();

    vi.spyOn(ordersApi, 'listOrders').mockResolvedValue([
      { id: 'order-new', startDate: '2025-02-01' },
      { id: 'order-old', startDate: '2025-01-01' },
    ]);
    vi.spyOn(ordersApi, 'getOrder').mockImplementation(async (id) => createOrderResponse(id));

    renderOrderPage();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Nova Escala' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Escala anterior' }));

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'Nova Escala' })).not.toBeInTheDocument();
    });
  });

  it('opens the create modal when clicking Nova Escala', async () => {
    const user = userEvent.setup();

    vi.spyOn(ordersApi, 'listOrders').mockResolvedValue([]);

    renderOrderPage();

    await waitFor(() => {
      expect(screen.getByText('Nenhuma escala de ordem cadastrada')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Nova Escala' }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Nova Escala' })).toBeInTheDocument();
  });

  it('refetches orders and selects the created order after submit', async () => {
    const user = userEvent.setup();
    const startDate = '2025-06-19';
    const created: OrderScheduleResponse = {
      id: 'order-new',
      startDate,
      schedule: createSchedule(20, startDate),
    };

    vi.spyOn(ordersApi, 'listOrders')
      .mockResolvedValueOnce([])
      .mockResolvedValue([{ id: 'order-new', startDate }]);
    vi.spyOn(ordersApi, 'createOrder').mockResolvedValue(created);
    vi.spyOn(ordersApi, 'getOrder').mockResolvedValue(created);

    renderOrderPage();

    await waitFor(() => {
      expect(screen.getByText('Nenhuma escala de ordem cadastrada')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Nova Escala' }));
    await user.type(screen.getByLabelText('Colaboradores'), 'Maria');
    await user.click(screen.getAllByRole('button', { name: 'Adicionar' })[1]);
    await user.click(screen.getByRole('button', { name: 'Criar' }));

    await waitFor(() => {
      expect(ordersApi.listOrders).toHaveBeenCalledTimes(2);
      expect(ordersApi.getOrder).toHaveBeenCalledWith('order-new');
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(screen.getByText('19/06')).toBeInTheDocument();
    });
  });

  it('navigates to an older order when clicking previous', async () => {
    const user = userEvent.setup();

    vi.spyOn(ordersApi, 'listOrders').mockResolvedValue([
      { id: 'order-new', startDate: '2025-02-01' },
      { id: 'order-old', startDate: '2025-01-01' },
    ]);
    vi.spyOn(ordersApi, 'getOrder').mockImplementation(async (id) => createOrderResponse(id));

    renderOrderPage();

    await waitFor(() => {
      expect(ordersApi.getOrder).toHaveBeenCalledWith('order-new');
    });

    await user.click(screen.getByRole('button', { name: 'Escala anterior' }));

    await waitFor(() => {
      expect(ordersApi.getOrder).toHaveBeenCalledWith('order-old');
    });
  });

  it('navigates to a newer order when clicking next', async () => {
    const user = userEvent.setup();

    vi.spyOn(ordersApi, 'listOrders').mockResolvedValue([
      { id: 'order-new', startDate: '2025-02-01' },
      { id: 'order-old', startDate: '2025-01-01' },
    ]);
    vi.spyOn(ordersApi, 'getOrder').mockImplementation(async (id) => createOrderResponse(id));

    renderOrderPage();

    await waitFor(() => {
      expect(ordersApi.getOrder).toHaveBeenCalledWith('order-new');
    });

    await user.click(screen.getByRole('button', { name: 'Escala anterior' }));

    await waitFor(() => {
      expect(ordersApi.getOrder).toHaveBeenCalledWith('order-old');
    });

    await user.click(screen.getByRole('button', { name: 'Próxima escala' }));

    await waitFor(() => {
      expect(ordersApi.getOrder).toHaveBeenCalledWith('order-new');
    });
  });

  it('returns to the current scale when clicking Escala Atual', async () => {
    const user = userEvent.setup();

    vi.spyOn(ordersApi, 'listOrders').mockResolvedValue([
      { id: 'order-new', startDate: '2025-02-01' },
      { id: 'order-old', startDate: '2025-01-01' },
    ]);
    vi.spyOn(ordersApi, 'getOrder').mockImplementation(async (id) => createOrderResponse(id));

    renderOrderPage();

    await waitFor(() => {
      expect(ordersApi.getOrder).toHaveBeenCalledWith('order-new');
    });

    await user.click(screen.getByRole('button', { name: 'Escala anterior' }));

    await waitFor(() => {
      expect(ordersApi.getOrder).toHaveBeenCalledWith('order-old');
    });

    const currentButton = screen.getByRole('button', { name: 'Escala Atual' });
    expect(currentButton).toBeEnabled();

    await user.click(currentButton);

    await waitFor(() => {
      expect(ordersApi.getOrder).toHaveBeenCalledWith('order-new');
    });
  });

  it('disables navigation at list boundaries and Escala Atual on the newest order', async () => {
    vi.spyOn(ordersApi, 'listOrders').mockResolvedValue([
      { id: 'order-new', startDate: '2025-02-01' },
      { id: 'order-mid', startDate: '2025-01-15' },
      { id: 'order-old', startDate: '2025-01-01' },
    ]);
    vi.spyOn(ordersApi, 'getOrder').mockImplementation(async (id) => createOrderResponse(id));

    renderOrderPage();

    await waitFor(() => {
      expect(ordersApi.getOrder).toHaveBeenCalledWith('order-new');
    });

    const toolbar = getToolbarButtons();
    expect(toolbar.previous).toBeEnabled();
    expect(toolbar.next).toBeDisabled();
    expect(toolbar.current).toBeDisabled();
  });

  it('disables Imprimir without a visible schedule and keeps Nova Escala enabled', async () => {
    const user = userEvent.setup();

    vi.spyOn(ordersApi, 'listOrders').mockResolvedValue([]);

    renderOrderPage();

    await waitFor(() => {
      expect(screen.getByText('Nenhuma escala de ordem cadastrada')).toBeInTheDocument();
    });

    const toolbar = getToolbarButtons();
    expect(toolbar.print).toBeDisabled();
    expect(toolbar.newScale).toBeEnabled();

    await user.click(toolbar.newScale);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('enables Imprimir when the schedule grid is visible', async () => {
    vi.spyOn(ordersApi, 'listOrders').mockResolvedValue([
      { id: 'order-1', startDate: '2025-01-20' },
    ]);
    vi.spyOn(ordersApi, 'getOrder').mockResolvedValue(createOrderResponse());

    renderOrderPage();

    await waitFor(() => {
      expect(screen.getByText('01/01')).toBeInTheDocument();
    });

    expect(getToolbarButtons().print).toBeEnabled();
  });

  it('calls window.print when clicking Imprimir with a visible schedule', async () => {
    const user = userEvent.setup();

    vi.spyOn(ordersApi, 'listOrders').mockResolvedValue([
      { id: 'order-1', startDate: '2025-01-20' },
    ]);
    vi.spyOn(ordersApi, 'getOrder').mockResolvedValue(createOrderResponse());

    renderOrderPage();

    await waitFor(() => {
      expect(screen.getByText('01/01')).toBeInTheDocument();
    });

    await user.click(getToolbarButtons().print);

    expect(window.print).toHaveBeenCalledOnce();
  });

  it('opens delete confirmation modal when clicking Deletar escala', async () => {
    const user = userEvent.setup();

    vi.spyOn(ordersApi, 'listOrders').mockResolvedValue([
      { id: 'order-1', startDate: '2025-01-20' },
    ]);
    vi.spyOn(ordersApi, 'getOrder').mockResolvedValue(createOrderResponse());

    renderOrderPage();

    await waitFor(() => {
      expect(screen.getByText('01/01')).toBeInTheDocument();
    });

    await user.click(getToolbarButtons().delete);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Excluir escala' })).toBeInTheDocument();
  });

  it('calls deleteOrder and refetches when confirming delete', async () => {
    const user = userEvent.setup();

    vi.spyOn(ordersApi, 'listOrders')
      .mockResolvedValueOnce([{ id: 'order-1', startDate: '2025-01-20' }])
      .mockResolvedValue([]);
    vi.spyOn(ordersApi, 'getOrder').mockResolvedValue(createOrderResponse());
    const deleteOrderMock = vi.spyOn(ordersApi, 'deleteOrder').mockResolvedValue(undefined);

    renderOrderPage();

    await waitFor(() => {
      expect(screen.getByText('01/01')).toBeInTheDocument();
    });

    await user.click(getToolbarButtons().delete);
    await user.click(screen.getByRole('button', { name: 'Excluir' }));

    await waitFor(() => {
      expect(deleteOrderMock).toHaveBeenCalledWith('order-1');
      expect(ordersApi.listOrders).toHaveBeenCalledTimes(2);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(screen.getByText('Nenhuma escala de ordem cadastrada')).toBeInTheDocument();
    });
  });

  it('does not call deleteOrder when cancelling delete confirmation', async () => {
    const user = userEvent.setup();

    vi.spyOn(ordersApi, 'listOrders').mockResolvedValue([
      { id: 'order-1', startDate: '2025-01-20' },
    ]);
    vi.spyOn(ordersApi, 'getOrder').mockResolvedValue(createOrderResponse());
    const deleteOrderMock = vi.spyOn(ordersApi, 'deleteOrder').mockResolvedValue(undefined);

    renderOrderPage();

    await waitFor(() => {
      expect(screen.getByText('01/01')).toBeInTheDocument();
    });

    await user.click(getToolbarButtons().delete);
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(deleteOrderMock).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('01/01')).toBeInTheDocument();
  });
});
