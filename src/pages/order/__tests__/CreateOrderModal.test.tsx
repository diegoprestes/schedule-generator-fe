import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import * as ordersApi from '@/lib/api/orders';
import { addDays, formatFullDate, getTodayIsoDate } from '@/lib/order/orderDefaults';
import type { OrderScheduleResponse, ScheduleDay } from '@/types/order';

import { CreateOrderModal } from '../CreateOrderModal';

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

describe('CreateOrderModal', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('shows empty defaults when there is no source order', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2025, 5, 19));

    render(
      <CreateOrderModal open onOpenChange={vi.fn()} sourceOrder={undefined} onCreated={vi.fn()} />,
    );

    expect(screen.getByLabelText('Data Inicial')).toHaveValue('2025-06-19');
    expect(screen.getByText('Período: 19/06/2025 a 08/07/2025')).toBeInTheDocument();
    expect(screen.getByText('Adicione pelo menos um colaborador.')).toBeInTheDocument();

    vi.useRealTimers();
  });

  it('prefills start date and participants from the source order', async () => {
    render(
      <CreateOrderModal
        open
        onOpenChange={vi.fn()}
        sourceOrder={createOrderResponse()}
        onCreated={vi.fn()}
      />,
    );

    expect(screen.getByLabelText('Data Inicial')).toHaveValue('2025-01-21');
    expect(screen.getByText('Período: 21/01/2025 a 09/02/2025')).toBeInTheDocument();
    expect(screen.getByText('Jessica')).toBeInTheDocument();
    expect(screen.getByText('Ana')).toBeInTheDocument();
    expect(screen.getByText('Bete')).toBeInTheDocument();
    expect(screen.getByText('Luana')).toBeInTheDocument();
  });

  it('adds and removes a day off', async () => {
    const user = userEvent.setup();
    const dayOff = addDays(getTodayIsoDate(), 1);

    render(
      <CreateOrderModal open onOpenChange={vi.fn()} sourceOrder={undefined} onCreated={vi.fn()} />,
    );

    await user.type(screen.getByLabelText('Folgas'), dayOff);
    await user.click(screen.getAllByRole('button', { name: 'Adicionar' })[0]);

    expect(screen.getByText(formatFullDate(dayOff))).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: `Remover folga ${formatFullDate(dayOff)}` }),
    );

    expect(screen.queryByText(formatFullDate(dayOff))).not.toBeInTheDocument();
  });

  it('adds and removes a participant', async () => {
    const user = userEvent.setup();

    render(
      <CreateOrderModal open onOpenChange={vi.fn()} sourceOrder={undefined} onCreated={vi.fn()} />,
    );

    await user.type(screen.getByLabelText('Colaboradores'), 'Maria');
    await user.click(screen.getAllByRole('button', { name: 'Adicionar' })[1]);

    expect(screen.getByText('Maria')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remover Maria' }));

    expect(screen.queryByText('Maria')).not.toBeInTheDocument();
  });

  it('submits the form and calls onCreated on success', async () => {
    const user = userEvent.setup();
    const onCreated = vi.fn();
    const created: OrderScheduleResponse = {
      id: 'order-new',
      startDate: '2025-06-19',
      schedule: [],
    };

    vi.spyOn(ordersApi, 'createOrder').mockResolvedValue(created);

    render(
      <CreateOrderModal
        open
        onOpenChange={vi.fn()}
        sourceOrder={undefined}
        onCreated={onCreated}
      />,
    );

    await user.type(screen.getByLabelText('Colaboradores'), 'Maria');
    await user.click(screen.getAllByRole('button', { name: 'Adicionar' })[1]);
    await user.click(screen.getByRole('button', { name: 'Criar' }));

    await waitFor(() => {
      expect(ordersApi.createOrder).toHaveBeenCalledWith({
        startDate: expect.any(String),
        participants: ['Maria'],
        daysOff: [],
      });
      expect(onCreated).toHaveBeenCalledWith(created);
    });
  });

  it('shows API error and keeps the modal open', async () => {
    const user = userEvent.setup();

    vi.spyOn(ordersApi, 'createOrder').mockRejectedValue(new Error('Falha ao criar'));

    render(
      <CreateOrderModal open onOpenChange={vi.fn()} sourceOrder={undefined} onCreated={vi.fn()} />,
    );

    await user.type(screen.getByLabelText('Colaboradores'), 'Maria');
    await user.click(screen.getAllByRole('button', { name: 'Adicionar' })[1]);
    await user.click(screen.getByRole('button', { name: 'Criar' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Falha ao criar');
    });
  });

  it('disables the create button while loading', async () => {
    const user = userEvent.setup();
    let resolveCreate: (value: OrderScheduleResponse) => void;

    vi.spyOn(ordersApi, 'createOrder').mockReturnValue(
      new Promise((resolve) => {
        resolveCreate = resolve;
      }),
    );

    render(
      <CreateOrderModal open onOpenChange={vi.fn()} sourceOrder={undefined} onCreated={vi.fn()} />,
    );

    await user.type(screen.getByLabelText('Colaboradores'), 'Maria');
    await user.click(screen.getAllByRole('button', { name: 'Adicionar' })[1]);
    await user.click(screen.getByRole('button', { name: 'Criar' }));

    expect(screen.getByRole('button', { name: 'Criar' })).toBeDisabled();

    resolveCreate!({
      id: 'order-new',
      startDate: '2025-06-19',
      schedule: [],
    });

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Criar' })).toBeEnabled();
    });
  });
});
