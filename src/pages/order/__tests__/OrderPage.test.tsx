import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import * as ordersApi from '@/lib/api/orders';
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

function createSchedule(count: number): ScheduleDay[] {
  return Array.from({ length: count }, (_, index) => {
    const day = String(index + 1).padStart(2, '0');
    return createScheduleDay(`2025-01-${day}`);
  });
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
  };
}

describe('OrderPage', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renders the page title in Portuguese', async () => {
    vi.spyOn(ordersApi, 'listOrders').mockResolvedValue([]);

    renderOrderPage();

    expect(screen.getByRole('heading', { name: 'Escala de Ordem' })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Nenhuma escala cadastrada.')).toBeInTheDocument();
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
      expect(screen.getByText('Nenhuma escala cadastrada.')).toBeInTheDocument();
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
  });

  it('renders all toolbar buttons', async () => {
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
    vi.spyOn(ordersApi, 'listOrders').mockResolvedValue([]);

    renderOrderPage();

    await waitFor(() => {
      expect(screen.getByText('Nenhuma escala cadastrada.')).toBeInTheDocument();
    });

    const toolbar = getToolbarButtons();
    expect(toolbar.print).toBeDisabled();
    expect(toolbar.newScale).toBeEnabled();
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
});
