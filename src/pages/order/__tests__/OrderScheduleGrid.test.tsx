import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import type { ScheduleDay } from '@/types/order';

import { OrderScheduleGrid } from '../OrderScheduleGrid';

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

describe('OrderScheduleGrid', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders 20 cells with dates formatted as DD/MM', () => {
    render(<OrderScheduleGrid schedule={createSchedule(20)} />);

    expect(screen.getByText('01/01')).toBeInTheDocument();
    expect(screen.getByText('10/01')).toBeInTheDocument();
    expect(screen.getByText('20/01')).toBeInTheDocument();
    expect(screen.getAllByText(/\d{2}\/\d{2}/)).toHaveLength(20);
  });

  it('shows TARDE for day off and hides participant names', () => {
    const schedule = [
      createScheduleDay('2025-01-01', { dayOff: true, participants: [] }),
      createScheduleDay('2025-01-02'),
    ];

    render(<OrderScheduleGrid schedule={schedule} />);

    const dayOffCell = screen.getByText('TARDE').closest('div');
    expect(dayOffCell).not.toBeNull();
    expect(within(dayOffCell!).queryByRole('listitem')).not.toBeInTheDocument();
    expect(screen.getByText('1: Jessica')).toBeInTheDocument();
  });

  it('shows numbered participants for active days', () => {
    const schedule = [createScheduleDay('2025-01-01')];

    render(<OrderScheduleGrid schedule={schedule} />);

    expect(screen.getByText('1: Jessica')).toBeInTheDocument();
    expect(screen.getByText('2: Ana')).toBeInTheDocument();
    expect(screen.getByText('3: Bete')).toBeInTheDocument();
    expect(screen.getByText('4: Luana')).toBeInTheDocument();
  });
});
