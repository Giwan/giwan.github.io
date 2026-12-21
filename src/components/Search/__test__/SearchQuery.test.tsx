import React from 'react';
import { render, screen } from '@testing-library/react';
import SearchQuery from '../SearchQuery';

describe('SearchQuery', () => {
  it('focuses the search input on first render', () => {
    render(<SearchQuery handleSearch={jest.fn()} />);

    expect(screen.getByRole('searchbox', { name: /search articles/i })).toHaveFocus();
  });
});
