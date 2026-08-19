import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import type { NurseShiftDay } from '@/types/nurseShift';

import { NurseShiftScheduleGrid } from '../NurseShiftScheduleGrid';

function createDay(date: string): NurseShiftDay {
  return {
    date,
    people: [{ name: 'Ana', shiftTime: '08:00' }],
  };
}

describe('NurseShiftScheduleGrid', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders days in a 3-column grid container', () => {
    const { container } = render(
      <NurseShiftScheduleGrid
        days={[createDay('2025-01-01'), createDay('2025-01-03'), createDay('2025-01-05')]}
      />,
    );

    expect(container.firstChild).toHaveClass('nurse-shift-schedule-grid');
    expect(screen.getByText('01/01')).toBeInTheDocument();
    expect(screen.getByText('03/01')).toBeInTheDocument();
    expect(screen.getByText('05/01')).toBeInTheDocument();
  });
});
