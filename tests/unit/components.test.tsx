import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../../src/context/ThemeContext';
import { FavoritesProvider } from '../../src/context/FavoritesContext';
import { OEECalculator } from '../../src/components/interactive/OEECalculator';
import { BearingFrequencyCalculator } from '../../src/components/interactive/BearingFrequencyCalculator';
import { EnergySavingsCalculator } from '../../src/components/interactive/EnergySavingsCalculator';
import { Bibliographie } from '../../src/pages/Bibliographie';
import { GlobalSearchModal } from '../../src/components/common/GlobalSearchModal';

describe('4H2M Interactive Calculators & Pages (Vitest + RTL)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('OEECalculator renders official Cas 2 TRS 63.47% and TRG 58.39%', () => {
    render(<OEECalculator />);
    expect(screen.getAllByText(/63\.47/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/58\.39/i).length).toBeGreaterThan(0);
  });

  it('BearingFrequencyCalculator displays SKF 6312 frequencies at 1480 rpm', () => {
    render(<BearingFrequencyCalculator />);
    expect(screen.getAllByText(/121\.75/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/75\.58/i).length).toBeGreaterThan(0);
  });

  it('EnergySavingsCalculator computes Cas 3 compressed air savings', () => {
    render(<EnergySavingsCalculator />);
    expect(screen.getAllByText(/291/i).length).toBeGreaterThan(0);
  });

  it('Bibliographie renders filters and opens target hash reference', () => {
    render(
      <MemoryRouter initialEntries={['/bibliographie#iso-20816-3']}>
        <Bibliographie />
      </MemoryRouter>
    );
    expect(screen.getAllByText(/ISO 20816-3/i).length).toBeGreaterThan(0);
  });

  it('GlobalSearchModal filters glossary & cases dynamically', () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <FavoritesProvider>
            <GlobalSearchModal isOpen={true} onClose={() => {}} />
          </FavoritesProvider>
        </ThemeProvider>
      </MemoryRouter>
    );
    const input = screen.getByPlaceholderText(/Rechercher une notion/i);
    fireEvent.change(input, { target: { value: 'BPFI' } });
    expect(screen.getAllByText(/BPFI/i).length).toBeGreaterThan(0);
  });
});
