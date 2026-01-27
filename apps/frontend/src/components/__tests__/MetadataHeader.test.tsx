import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MetadataHeader } from '../MetadataHeader';
import type { TradesResponse } from '@packages/shared';

// Mock toast functions
vi.mock('@/lib/toast', () => ({
    toastCopySuccess: vi.fn(),
    toastCopyFailure: vi.fn(),
}));

// Mock clipboard API
Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: vi.fn().mockResolvedValue(undefined) },
    writable: true,
});

const mockResponse: TradesResponse = {
    eoa: '0x742d35Cc6634C0532925a3b844Bc9e7595f5c3f2',
    derived: {
        safe: '0xSafeProxy1234567890abcdef1234567890abcdef',
        magic: '0xMagicProxy234567890abcdef1234567890abcdef',
    },
    selectedProxyType: 'safe',
    selectedProxyAddress: '0xSafeProxy1234567890abcdef1234567890abcdef',
    selectedReason: 'safe_has_trades',
    trades: [],
    sourceEndpoint: 'https://data-api.polymarket.com/activity',
    requestedLimit: 200,
};

describe('MetadataHeader', () => {
    it('should display selection reason label for safe proxy', () => {
        render(<MetadataHeader response={mockResponse} />);
        expect(screen.getByText('Safe proxy selected (activity found)')).toBeInTheDocument();
    });

    it('should display selection reason label for magic proxy', () => {
        const magicResponse = {
            ...mockResponse,
            selectedProxyType: 'magic' as const,
            selectedProxyAddress: '0xMagicProxy234567890abcdef1234567890abcdef',
            selectedReason: 'magic_has_trades' as const,
        };
        render(<MetadataHeader response={magicResponse} />);
        expect(screen.getByText('Magic proxy selected (activity found)')).toBeInTheDocument();
    });

    it('should display "none" reason when no trades found', () => {
        const noTradesResponse = {
            ...mockResponse,
            selectedProxyType: null,
            selectedProxyAddress: null,
            selectedReason: 'none' as const
        };
        render(<MetadataHeader response={noTradesResponse} />);
        expect(screen.getByText('No activity found on both proxies')).toBeInTheDocument();
    });

    it('should show details button', () => {
        render(<MetadataHeader response={mockResponse} />);
        expect(screen.getByRole('button', { name: /details/i })).toBeInTheDocument();
    });

    it('should expand to show all address labels on details click', async () => {
        render(<MetadataHeader response={mockResponse} />);

        const detailsButton = screen.getByRole('button', { name: /details/i });
        await fireEvent.click(detailsButton);

        await waitFor(() => {
            expect(screen.getByText('EOA')).toBeInTheDocument();
            expect(screen.getByText('Safe')).toBeInTheDocument();
            expect(screen.getByText('Magic')).toBeInTheDocument();
        });
    });

    it('should display selected proxy address in summary', () => {
        render(<MetadataHeader response={mockResponse} />);
        // The selected proxy should be visible in the summary (truncated)
        expect(screen.getByText('0xSafe...cdef')).toBeInTheDocument();
    });

    it('should highlight selected proxy with selected variant', async () => {
        render(<MetadataHeader response={mockResponse} />);

        const detailsButton = screen.getByRole('button', { name: /details/i });
        await fireEvent.click(detailsButton);

        await waitFor(() => {
            // Find the Safe address badge container - should have selected styling
            const safeLabel = screen.getByText('Safe');
            const safeRow = safeLabel.closest('div');
            const safeBadge = safeRow?.querySelector('.bg-blue-500\\/20');
            expect(safeBadge).toBeInTheDocument();
        });
    });

    it('should display truncated addresses in expanded view', async () => {
        render(<MetadataHeader response={mockResponse} />);

        const detailsButton = screen.getByRole('button', { name: /details/i });
        await fireEvent.click(detailsButton);

        await waitFor(() => {
            // EOA address should be truncated
            expect(screen.getByText('0x742d...c3f2')).toBeInTheDocument();
            // Magic address should be truncated  
            expect(screen.getByText('0xMagi...cdef')).toBeInTheDocument();
        });
    });

    it('should have multiple PolygonScan links when expanded', async () => {
        render(<MetadataHeader response={mockResponse} />);

        const detailsButton = screen.getByRole('button', { name: /details/i });
        await fireEvent.click(detailsButton);

        await waitFor(() => {
            const polygonLinks = screen.getAllByRole('link', { name: /view on polygonscan/i });
            // Summary (1) + Expanded (3: EOA, Safe, Magic)
            expect(polygonLinks.length).toBeGreaterThanOrEqual(3);
        });
    });

    it('should rotate chevron icon when expanded', async () => {
        render(<MetadataHeader response={mockResponse} />);

        const detailsButton = screen.getByRole('button', { name: /details/i });

        // Before click - chevron not rotated
        const chevronBefore = detailsButton.querySelector('svg');
        expect(chevronBefore).not.toHaveClass('rotate-180');

        await fireEvent.click(detailsButton);

        // After click - chevron rotated
        await waitFor(() => {
            const chevronAfter = detailsButton.querySelector('svg');
            expect(chevronAfter).toHaveClass('rotate-180');
        });
    });
});
