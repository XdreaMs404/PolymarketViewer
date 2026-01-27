import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ErrorState } from '../ErrorState';

// Mock toast module
vi.mock('@/lib/toast', () => ({
    toastRetrying: vi.fn(),
}));

describe('ErrorState', () => {
    const mockOnRetry = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should render error state container with testid', () => {
        render(<ErrorState errorCode="API_UNAVAILABLE" onRetry={mockOnRetry} />);
        expect(screen.getByTestId('error-state')).toBeInTheDocument();
    });

    it('should have role="alert" for accessibility', () => {
        render(<ErrorState errorCode="API_UNAVAILABLE" onRetry={mockOnRetry} />);
        expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    it('should display error message for API_UNAVAILABLE', () => {
        render(<ErrorState errorCode="API_UNAVAILABLE" onRetry={mockOnRetry} />);
        expect(screen.getByText('Polymarket API unavailable')).toBeInTheDocument();
    });

    it('should display error message for RATE_LIMITED', () => {
        render(<ErrorState errorCode="RATE_LIMITED" onRetry={mockOnRetry} />);
        expect(
            screen.getByText('Rate limit exceeded. Please try again later')
        ).toBeInTheDocument();
    });

    it('should display error message for UPSTREAM_TIMEOUT', () => {
        render(<ErrorState errorCode="UPSTREAM_TIMEOUT" onRetry={mockOnRetry} />);
        expect(screen.getByText('Request timed out. Please retry')).toBeInTheDocument();
    });

    it('should display error message for INVALID_EOA', () => {
        render(<ErrorState errorCode="INVALID_EOA" onRetry={mockOnRetry} />);
        expect(screen.getByText('Invalid Ethereum address format')).toBeInTheDocument();
    });

    it('should render Retry button with correct label', () => {
        render(<ErrorState errorCode="API_UNAVAILABLE" onRetry={mockOnRetry} />);
        expect(screen.getByRole('button', { name: /Retry/i })).toBeInTheDocument();
    });

    it('should call onRetry when Retry button is clicked', async () => {
        render(<ErrorState errorCode="API_UNAVAILABLE" onRetry={mockOnRetry} />);

        const retryButton = screen.getByRole('button', { name: /Retry/i });
        await fireEvent.click(retryButton);

        expect(mockOnRetry).toHaveBeenCalledTimes(1);
    });

    it('should call toastRetrying when Retry button is clicked', async () => {
        const { toastRetrying } = await import('@/lib/toast');
        render(<ErrorState errorCode="API_UNAVAILABLE" onRetry={mockOnRetry} />);

        const retryButton = screen.getByRole('button', { name: /Retry/i });
        await fireEvent.click(retryButton);

        expect(toastRetrying).toHaveBeenCalledTimes(1);
    });

    it('should render Error heading', () => {
        render(<ErrorState errorCode="API_UNAVAILABLE" onRetry={mockOnRetry} />);
        expect(screen.getByRole('heading', { name: 'Error' })).toBeInTheDocument();
    });

    it('should render AlertTriangle icon (red error indicator)', () => {
        const { container } = render(
            <ErrorState errorCode="API_UNAVAILABLE" onRetry={mockOnRetry} />
        );
        // The AlertTriangle should have red text color
        const alertIcon = container.querySelector('.text-red-500');
        expect(alertIcon).toBeInTheDocument();
    });
});
