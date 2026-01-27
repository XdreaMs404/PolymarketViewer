import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TradeRowSkeleton } from '../TradeRowSkeleton';

describe('TradeRowSkeleton', () => {
    it('should render skeleton container with testid', () => {
        render(<TradeRowSkeleton />);
        const skeleton = screen.getByTestId('trade-row-skeleton');
        expect(skeleton).toBeInTheDocument();
    });

    it('should be hidden from accessibility tree', () => {
        render(<TradeRowSkeleton />);
        const skeleton = screen.getByTestId('trade-row-skeleton');
        expect(skeleton).toHaveAttribute('aria-hidden', 'true');
    });

    it('should contain multiple skeleton elements', () => {
        const { container } = render(<TradeRowSkeleton />);
        // Skeleton component has data-slot="skeleton" attribute
        const skeletonElements = container.querySelectorAll('[data-slot="skeleton"]');
        // Expected: timestamp, badge, title, outcome, pseudonym, price, size, value, icon = 9 elements
        expect(skeletonElements.length).toBeGreaterThanOrEqual(8);
    });

    it('should apply bg-zinc-900/40 background like TradeRow', () => {
        render(<TradeRowSkeleton />);
        const skeleton = screen.getByTestId('trade-row-skeleton');
        expect(skeleton.className).toContain('bg-zinc-900/40');
    });

    it('should have responsive flex layout', () => {
        render(<TradeRowSkeleton />);
        const skeleton = screen.getByTestId('trade-row-skeleton');
        expect(skeleton.className).toContain('flex-col');
        expect(skeleton.className).toContain('md:flex-row');
    });
});
