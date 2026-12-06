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
import { AIAssistantWidget } from '../../src/components/ai/AIAssistantWidget';
import { AI_CONFIG_KEY } from '../../src/utils/aiStorage';
import { CMMS } from '../../src/pages/CMMS';
import { FirstVisitModal, FIRST_VISIT_KEY } from '../../src/components/common/FirstVisitModal';
import { Footer } from '../../src/components/layout/Footer';
import { Createurs } from '../../src/pages/Createurs';
import { DownloadReportButton } from '../../src/components/common/DownloadReportButton';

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

  it('AIAssistantWidget opens drawer and answers via offline RAG fallback', async () => {
    render(
      <MemoryRouter>
        <AIAssistantWidget />
      </MemoryRouter>
    );
    fireEvent.click(screen.getByRole('button', { name: /Ouvrir 4H2M AI/i }));
    const input = screen.getByPlaceholderText(/Question sur 4H2M/i);
    fireEvent.change(input, { target: { value: 'SKF 6312' } });
    fireEvent.submit(input.closest('form')!);
    expect((await screen.findAllByText(/121\.75/i)).length).toBeGreaterThan(0);
  });

  it('FirstVisitModal displays once, persists flag, and reopens from Footer link', () => {
    const { unmount } = render(
      <MemoryRouter>
        <FirstVisitModal />
        <Footer />
      </MemoryRouter>
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/Bienvenue sur 4H2M/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Explorer le site/i }));
    expect(localStorage.getItem(FIRST_VISIT_KEY)).toBe('1');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    unmount();
    render(
      <MemoryRouter>
        <FirstVisitModal />
        <Footer />
      </MemoryRouter>
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Revoir l'introduction/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('CMMS page renders simulated equipment and creates a local work order', () => {
    render(
      <MemoryRouter>
        <CMMS />
      </MemoryRouter>
    );
    expect(screen.getByText(/GMAO 4\.0 & Supervision IIoT/i)).toBeInTheDocument();
    const input = screen.getByPlaceholderText(/Nouvel ordre de travail/i);
    fireEvent.change(input, { target: { value: 'Vérifier capteur IEPE' } });
    fireEvent.submit(input.closest('form')!);
    expect(screen.getByText('Vérifier capteur IEPE')).toBeInTheDocument();
  });

  it('AIAssistantWidget persists level, lang, and open state across page refreshes', () => {
    const { unmount } = render(
      <MemoryRouter>
        <AIAssistantWidget />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Ouvrir 4H2M AI/i }));
    fireEvent.change(screen.getByLabelText(/Niveau d'explication/i), {
      target: { value: 'ingenieur' },
    });
    fireEvent.change(screen.getByLabelText(/Langue/i), {
      target: { value: 'en' },
    });

    const saved = JSON.parse(localStorage.getItem(AI_CONFIG_KEY) || '{}');
    expect(saved).toEqual({
      level: 'ingenieur',
      lang: 'en',
      widgetOpen: true,
    });

    unmount();
    render(
      <MemoryRouter>
        <AIAssistantWidget />
      </MemoryRouter>
    );

    expect((screen.getByLabelText(/Niveau d'explication/i) as HTMLSelectElement).value).toBe('ingenieur');
    expect((screen.getByLabelText(/Langue/i) as HTMLSelectElement).value).toBe('en');
  });

  it('Createurs page renders all 6 student names with exact spelling', () => {
    render(
      <MemoryRouter>
        <Createurs />
      </MemoryRouter>
    );

    const expectedNames = [
      'Hanin Harbeoui',
      'Hedi Baha Eddine Brahem',
      'Haroun Benbli',
      'Hsan Mokni',
      'Mohamed Aziz Ammari',
      'Mohamed Bouriga',
    ];
    for (const name of expectedNames) {
      expect(screen.getByText(name)).toBeInTheDocument();
    }
    const portfolioLinks = screen.getAllByRole('link', { name: /Portfolio personnel/i });
    expect(portfolioLinks).toHaveLength(5);
  });

  it('DownloadReportButton renders PDF download link with exact filename and size', () => {
    render(<DownloadReportButton />);
    const link = screen.getByRole('link', { name: /Télécharger le rapport/i });
    expect(link).toHaveAttribute('download', 'Rapport_4H2M_Maintenance_4.0.pdf');
    expect(link.getAttribute('href')).toContain('rapport/Rapport_4H2M_Maintenance_4.0.pdf');
  });
});
