import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import type { BathDay } from '@/types/bath';

import { BATH_SCHEDULE_FOOTER_NOTE, BathScheduleGrid } from '../BathScheduleGrid';

function createScheduleDay(date: string, overrides: Partial<BathDay> = {}): BathDay {
  return {
    date,
    firstPair: ['Jessica', 'Bete'],
    secondPair: ['Francine', 'Luana'],
    ...overrides,
  };
}

function createSchedule(count: number): BathDay[] {
  return Array.from({ length: count }, (_, index) => {
    const day = String(index + 13).padStart(2, '0');
    return createScheduleDay(`2025-06-${day}`);
  });
}

describe('BathScheduleGrid', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders 12 cells with dates formatted as DD/MM in a two-column grid', () => {
    render(<BathScheduleGrid schedule={createSchedule(12)} />);

    expect(screen.getByText('13/06')).toBeInTheDocument();
    expect(screen.getByText('18/06')).toBeInTheDocument();
    expect(screen.getByText('24/06')).toBeInTheDocument();
    expect(screen.getAllByText(/\d{2}\/\d{2}/)).toHaveLength(12);
  });

  it('shows first and second pairs in separate columns for each day', () => {
    render(
      <BathScheduleGrid
        schedule={[
          createScheduleDay('2025-06-13', {
            firstPair: ['Jessica', 'Bete'],
            secondPair: ['Francine', 'Luana'],
          }),
        ]}
      />,
    );

    const dayCell = screen.getByText('13/06').parentElement!;
    expect(within(dayCell).getByText('Jessica')).toBeInTheDocument();
    expect(within(dayCell).getByText('Bete')).toBeInTheDocument();
    expect(within(dayCell).getByText('Francine')).toBeInTheDocument();
    expect(within(dayCell).getByText('Luana')).toBeInTheDocument();
  });

  it('renders the footer note below the schedule', () => {
    render(<BathScheduleGrid schedule={createSchedule(1)} />);

    expect(screen.getByText(BATH_SCHEDULE_FOOTER_NOTE)).toBeInTheDocument();
  });
});
