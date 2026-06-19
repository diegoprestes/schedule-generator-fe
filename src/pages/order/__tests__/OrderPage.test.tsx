import { cleanup, render, screen, waitFor } from '@testing-library/react';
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

function createOrderResponse(): OrderScheduleResponse {
  return {
    id: 'order-1',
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
});
