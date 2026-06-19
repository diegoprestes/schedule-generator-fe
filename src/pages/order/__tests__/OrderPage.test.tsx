import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { OrderPage } from '../OrderPage';

describe('OrderPage', () => {
  it('renders the page title in Portuguese', () => {
    render(
      <MemoryRouter>
        <OrderPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: 'Escala de Ordem' })).toBeInTheDocument();
  });
});
