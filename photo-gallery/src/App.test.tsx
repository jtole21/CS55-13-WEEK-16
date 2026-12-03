import { render } from '@testing-library/react';
import { expect, test, vi } from 'vitest';

import App from './App';

vi.stubGlobal(
  'fetch',
  vi.fn(async () => ({
    ok: true,
    json: async () => [],
  })),
);

test('renders the recipe tab', () => {
  const { baseElement } = render(<App />);
  expect(baseElement).toHaveTextContent('Recipes');
  expect(baseElement).toHaveTextContent('Camera');
});
