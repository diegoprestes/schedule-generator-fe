import { afterEach, describe, expect, it, vi } from 'vitest';

import * as client from '../client';
import { createBath, deleteBath, getBath, listBaths } from '../baths';

describe('baths api', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('listBaths calls GET /schedule/baths', async () => {
    const requestMock = vi.spyOn(client, 'request').mockResolvedValue([]);

    await listBaths();

    expect(requestMock).toHaveBeenCalledWith('/schedule/baths');
  });

  it('getBath calls GET /schedule/baths/:id', async () => {
    const requestMock = vi.spyOn(client, 'request').mockResolvedValue({
      id: 'bath-1',
      startDate: '2025-01-20',
      schedule: [],
    });

    await getBath('bath-1');

    expect(requestMock).toHaveBeenCalledWith('/schedule/baths/bath-1');
  });

  it('createBath calls POST /schedule/baths', async () => {
    const body = {
      startDate: '2025-01-20',
      daysOff: [],
      participants: ['Ana', 'Maria', 'João', 'Pedro'],
    };
    const requestMock = vi.spyOn(client, 'request').mockResolvedValue({
      id: 'bath-1',
      ...body,
      schedule: [],
    });

    await createBath(body);

    expect(requestMock).toHaveBeenCalledWith('/schedule/baths', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
  });

  it('deleteBath calls DELETE /schedule/baths/:id', async () => {
    const requestMock = vi.spyOn(client, 'request').mockResolvedValue(undefined);

    await deleteBath('bath-1');

    expect(requestMock).toHaveBeenCalledWith('/schedule/baths/bath-1', {
      method: 'DELETE',
    });
  });
});
