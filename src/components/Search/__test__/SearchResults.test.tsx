import React from 'react';
import { render, screen } from '@testing-library/react';
import SearchResults from '../SearchResults';
import SearchResultItem from '../SearchResultItem';

const results = [
  { id: '2026-12-10-factory-functions-pure-functions', date: '2026-12-10', title: 'Factory functions' },
];

describe('SearchResults', () => {
  it('links to the trailing-slash URL of each article', () => {
    render(<SearchResults searchData={{ keyword: 'factory', results }} />);

    expect(screen.getByRole('link', { name: /read article/i })).toHaveAttribute(
      'href',
      '/blog/2026-12-10-factory-functions-pure-functions/'
    );
  });
});

describe('SearchResultItem', () => {
  it('links to the trailing-slash URL of the article', () => {
    render(<ul><SearchResultItem result={results[0]} /></ul>);

    expect(screen.getByRole('link')).toHaveAttribute(
      'href',
      '/blog/2026-12-10-factory-functions-pure-functions/'
    );
  });
});
