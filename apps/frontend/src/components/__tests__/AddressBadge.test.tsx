import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AddressBadge } from '../AddressBadge';
import { toastCopySuccess, toastCopyFailure } from '@/lib/toast';

const mockAddress = '0x742d35Cc6634C0532925a3b844Bc9e7595f5c3f2';

// Mock clipboard API
const mockWriteText = vi.fn();
Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: mockWriteText },
    writable: true,
});

// Mock toast functions
vi.mock('@/lib/toast', () => ({
    toastCopySuccess: vi.fn(),
    toastCopyFailure: vi.fn(),
}));

describe('AddressBadge', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockWriteText.mockReset();
    });

    it('should render truncated address', () => {
        render(<AddressBadge address={mockAddress} />);
        expect(screen.getByText('0x742d...c3f2')).toBeInTheDocument();
    });

    it('should copy address to clipboard on click and show success toast', async () => {
        mockWriteText.mockResolvedValueOnce(undefined);
        render(<AddressBadge address={mockAddress} />);

        const copyButton = screen.getByRole('button', { name: /copy address/i });
        await fireEvent.click(copyButton);

        await waitFor(() => {
            expect(mockWriteText).toHaveBeenCalledWith(mockAddress);
            expect(toastCopySuccess).toHaveBeenCalled();
        });
    });

    it('should show failure toast when copy fails', async () => {
        mockWriteText.mockRejectedValueOnce(new Error('Copy failed'));
        render(<AddressBadge address={mockAddress} />);

        const copyButton = screen.getByRole('button', { name: /copy address/i });
        await fireEvent.click(copyButton);

        await waitFor(() => {
            expect(toastCopyFailure).toHaveBeenCalled();
        });
    });

    it('should render PolygonScan link with correct attributes', () => {
        render(<AddressBadge address={mockAddress} />);
        const link = screen.getByRole('link', { name: /view on polygonscan/i });
        expect(link).toHaveAttribute('href', `https://polygonscan.com/address/${mockAddress}`);
        expect(link).toHaveAttribute('target', '_blank');
        expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });

    it('should render with default variant styling', () => {
        render(<AddressBadge address={mockAddress} />);
        const container = screen.getByText('0x742d...c3f2').closest('div');
        expect(container).toHaveClass('bg-zinc-800/50');
    });

    it('should render with selected variant styling', () => {
        render(<AddressBadge address={mockAddress} variant="selected" />);
        const container = screen.getByText('0x742d...c3f2').closest('div');
        expect(container).toHaveClass('bg-blue-500/20');
    });

    it('should render optional label', () => {
        render(<AddressBadge address={mockAddress} label="Safe" />);
        expect(screen.getByText('Safe')).toBeInTheDocument();
    });

    it('should have font-mono class on address text', () => {
        render(<AddressBadge address={mockAddress} />);
        const addressSpan = screen.getByText('0x742d...c3f2');
        expect(addressSpan).toHaveClass('font-mono');
    });
});
