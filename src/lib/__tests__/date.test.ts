import { describe, expect, it } from 'vitest';

import { formatWeekRange } from '../date';

describe('formatWeekRange', () => {
  it('formats a week from Monday to Sunday as DD/MM a DD/MM', () => {
    expect(formatWeekRange('2025-06-02')).toBe('02/06 a 08/06');
  });

  it('handles month boundaries', () => {
    expect(formatWeekRange('2025-06-30')).toBe('30/06 a 06/07');
  });
});
