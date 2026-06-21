import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import type { RoutineWeek } from '@/types/routine';

import { RoutineScheduleGrid } from '../RoutineScheduleGrid';

const tasks = [
  'Levar e buscar material no CME até as 11h e aos sábados, trocas de almotolias',
  'Devolver sobras de medicação a cada final de turno',
  'Lavanderia',
  'Abrir o livro e registrar as intercorrências do plantão',
];

function createSchedule(): RoutineWeek[] {
  return [
    { date: '2025-06-02', participants: ['Francine', 'Luana', 'Jessica', 'Bete'] },
    { date: '2025-06-09', participants: ['Luana', 'Jessica', 'Bete', 'Francine'] },
    { date: '2025-06-16', participants: ['Jessica', 'Bete', 'Francine', 'Luana'] },
    { date: '2025-06-23', participants: ['Bete', 'Francine', 'Luana', 'Jessica'] },
  ];
}

describe('RoutineScheduleGrid', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders one table per week with the date range header', () => {
    render(<RoutineScheduleGrid tasks={tasks} schedule={createSchedule()} />);

    expect(screen.getByText('02/06 a 08/06')).toBeInTheDocument();
    expect(screen.getByText('09/06 a 15/06')).toBeInTheDocument();
    expect(screen.getByText('16/06 a 22/06')).toBeInTheDocument();
    expect(screen.getByText('23/06 a 29/06')).toBeInTheDocument();
  });

  it('lists tasks on the left and participants on the right for each week', () => {
    render(<RoutineScheduleGrid tasks={tasks} schedule={createSchedule()} />);

    expect(screen.getAllByText('Lavanderia')).toHaveLength(4);
    expect(screen.getAllByText('FRANCINE')).toHaveLength(4);
    expect(screen.getAllByText('LUANA')).toHaveLength(4);
    expect(screen.getAllByText('JESSICA')).toHaveLength(4);
    expect(screen.getAllByText('BETE')).toHaveLength(4);
  });

  it('rotates participants across weeks while keeping tasks fixed', () => {
    render(<RoutineScheduleGrid tasks={tasks} schedule={createSchedule()} />);

    const tables = screen.getAllByRole('table');
    expect(tables).toHaveLength(4);

    const firstWeekRows = tables[0].querySelectorAll('tbody tr');
    expect(firstWeekRows).toHaveLength(4);
    expect(firstWeekRows[0]).toHaveTextContent('FRANCINE');
    expect(firstWeekRows[0]).toHaveTextContent('Levar e buscar material');

    const secondWeekRows = tables[1].querySelectorAll('tbody tr');
    expect(secondWeekRows[0]).toHaveTextContent('LUANA');
  });

  it('adds an empty task row only for participants without a matching task', () => {
    const schedule: RoutineWeek[] = [
      { date: '2025-06-02', participants: ['Francine', 'Luana', 'Jessica'] },
    ];

    render(<RoutineScheduleGrid tasks={['Lavanderia', 'Organização']} schedule={schedule} />);

    const rows = screen.getAllByRole('table')[0].querySelectorAll('tbody tr');
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveTextContent('Lavanderia');
    expect(rows[0]).toHaveTextContent('FRANCINE');
    expect(rows[1]).toHaveTextContent('Organização');
    expect(rows[1]).toHaveTextContent('LUANA');
    expect(rows[2]).toHaveTextContent('JESSICA');
    expect(rows[2].textContent?.replace(/\s/g, '')).toBe('JESSICA');
  });
});
