import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LoadingState } from '../LoadingState';

describe('LoadingState', () => {
    it('should render loading state container with testid', () => {
        render(<LoadingState />);
        expect(screen.getByTestId('loading-state')).toBeInTheDocument();
    });

    it('should render default 5 skeleton rows', () => {
        render(<LoadingState />);
        const skeletons = screen.getAllByTestId('trade-row-skeleton');
        expect(skeletons).toHaveLength(5);
    });

    it('should render custom skeleton count when count prop is provided', () => {
        render(<LoadingState count={3} />);
        const skeletons = screen.getAllByTestId('trade-row-skeleton');
        expect(skeletons).toHaveLength(3);
    });

    it('should render 8 skeleton rows when count is 8', () => {
        render(<LoadingState count={8} />);
        const skeletons = screen.getAllByTestId('trade-row-skeleton');
        expect(skeletons).toHaveLength(8);
    });

    it('should show subtitle by default', () => {
        render(<LoadingState />);
        expect(screen.getByText(/Deriving proxies/i)).toBeInTheDocument();
    });

    it('should hide subtitle when showSubtitle is false', () => {
        render(<LoadingState showSubtitle={false} />);
        expect(screen.queryByText(/Deriving proxies/i)).not.toBeInTheDocument();
    });

    it('should have animate-pulse on subtitle', () => {
        render(<LoadingState />);
        const subtitle = screen.getByText(/Deriving proxies/i);
        expect(subtitle.className).toContain('animate-pulse');
    });

    it('should render list with accessible label', () => {
        render(<LoadingState />);
        const list = screen.getByRole('list', { name: /Loading trades/i });
        expect(list).toBeInTheDocument();
    });
});
