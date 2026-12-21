import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { PolicyPage } from '../pages/PolicyPage';

function renderPolicy(kind: 'returns' | 'shipping' | 'privacy' | 'terms') {
  return render(
    <HelmetProvider>
      <MemoryRouter>
        <PolicyPage kind={kind} />
      </MemoryRouter>
    </HelmetProvider>
  );
}

describe('PolicyPage compliance routes', () => {
  it('renders Returns & Cancellation policy with 2-hour cancel and 48-hour unboxing rule', () => {
    renderPolicy('returns');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Return, Refund & Cancellation Policy/i);
    expect(screen.getAllByText(/unboxing video/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/2 hours/i).length).toBeGreaterThan(0);
  });

  it('renders Shipping policy with ready-to-wear and bespoke timelines', () => {
    renderPolicy('shipping');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Shipping/i);
    expect(screen.getByText(/Ready-to-Wear Couture/i)).toBeInTheDocument();
    expect(screen.getByText(/Bespoke Custom Stitching/i)).toBeInTheDocument();
  });

  it('renders Privacy policy with Grievance Officer contact', () => {
    renderPolicy('privacy');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Privacy/i);
    expect(screen.getAllByText(/\+91 82170 52697/i).length).toBeGreaterThan(0);
  });

  it('renders Terms policy with Grievance Officer contact', () => {
    renderPolicy('terms');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Terms/i);
    expect(screen.getAllByText(/support@zooniq.store/i).length).toBeGreaterThan(0);
  });
});
