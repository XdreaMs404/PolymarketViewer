import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TradeRow } from '../TradeRow';
import type { Trade } from '@packages/shared';

// Mock trade with all required fields
const mockTrade: Trade = {
    timestamp: 1706400000, // 2024-01-28 00:00:00 UTC
    title: 'Will Bitcoin reach $100k by 2025?',
    side: 'BUY',
    price: 0.65,
    size: 100,
    transactionHash: '0x123abc456def789',
    proxyWallet: '0xProxyWallet123',
    outcome: 'Yes',
    slug: 'bitcoin-100k-2025',
    pseudonym: 'Satoshi',
};

describe('TradeRow', () => {
    describe('AC1: Core Fields Display', () => {
        it('should render trade title', () => {
            render(<TradeRow trade={mockTrade} />);
            expect(screen.getByText(/Bitcoin/)).toBeInTheDocument();
        });

        it('should render formatted timestamp', () => {
            render(<TradeRow trade={mockTrade} />);
            // The timestamp should be formatted as something like "Jan 28, ..."
            expect(screen.getByText(/Jan 28/)).toBeInTheDocument();
        });

        it('should render BUY badge', () => {
            render(<TradeRow trade={mockTrade} />);
            const badge = screen.getByText('BUY');
            expect(badge).toBeInTheDocument();
            expect(badge).toHaveClass('bg-[#22C55E]');
        });

        it('should render SELL badge with red color', () => {
            const sellTrade: Trade = { ...mockTrade, side: 'SELL' };
            render(<TradeRow trade={sellTrade} />);
            const badge = screen.getByText('SELL');
            expect(badge).toBeInTheDocument();
            expect(badge).toHaveClass('bg-[#EF4444]');
        });

        it('should display price formatted to 2 decimals', () => {
            render(<TradeRow trade={mockTrade} />);
            expect(screen.getByText('$0.65')).toBeInTheDocument();
        });

        it('should display size with shares label', () => {
            render(<TradeRow trade={mockTrade} />);
            expect(screen.getByText('100 shares')).toBeInTheDocument();
        });

        it('should calculate and display correct USDC amount', () => {
            // 100 * 0.65 = 65.00
            render(<TradeRow trade={mockTrade} />);
            expect(screen.getByText('$65.00')).toBeInTheDocument();
        });
    });

    describe('AC2: PolygonScan Transaction Link', () => {
        it('should render PolygonScan link with correct href', () => {
            render(<TradeRow trade={mockTrade} />);
            const link = screen.getByRole('link', { name: /PolygonScan/i });
            expect(link).toHaveAttribute('href', 'https://polygonscan.com/tx/0x123abc456def789');
        });

        it('should open PolygonScan link in new tab with secure attributes', () => {
            render(<TradeRow trade={mockTrade} />);
            const link = screen.getByRole('link', { name: /PolygonScan/i });
            expect(link).toHaveAttribute('target', '_blank');
            expect(link).toHaveAttribute('rel', 'noopener noreferrer');
        });
    });

    describe('AC3: Polymarket Market Link', () => {
        it('should render Polymarket link when slug exists', () => {
            render(<TradeRow trade={mockTrade} />);
            const link = screen.getByRole('link', { name: mockTrade.title });
            expect(link).toHaveAttribute('href', 'https://polymarket.com/event/bitcoin-100k-2025');
            expect(link).toHaveAttribute('target', '_blank');
            expect(link).toHaveAttribute('rel', 'noopener noreferrer');
        });

        it('should not render Polymarket link when slug is undefined', () => {
            const tradeWithoutSlug: Trade = { ...mockTrade, slug: undefined };
            render(<TradeRow trade={tradeWithoutSlug} />);
            // Title should be plain text, not a link
            const title = screen.getByText(mockTrade.title);
            expect(title.tagName).toBe('SPAN');
        });
    });

    describe('AC4: Optional Fields Fallback', () => {
        it('should display outcome when provided', () => {
            render(<TradeRow trade={mockTrade} />);
            expect(screen.getByText('(Yes)')).toBeInTheDocument();
        });

        it('should display fallback "—" when outcome is undefined', () => {
            const tradeWithoutOutcome: Trade = { ...mockTrade, outcome: undefined };
            render(<TradeRow trade={tradeWithoutOutcome} />);
            expect(screen.getByText('(—)')).toBeInTheDocument();
        });

        it('should display pseudonym when provided', () => {
            render(<TradeRow trade={mockTrade} />);
            expect(screen.getByText('by Satoshi')).toBeInTheDocument();
        });

        it('should display fallback "Anonymous" when pseudonym is undefined', () => {
            const tradeWithoutPseudonym: Trade = { ...mockTrade, pseudonym: undefined };
            render(<TradeRow trade={tradeWithoutPseudonym} />);
            expect(screen.getByText('by Anonymous')).toBeInTheDocument();
        });

        it('should handle trade without optional fields', () => {
            const minimalTrade: Trade = {
                timestamp: 1706400000,
                title: 'Minimal Trade',
                side: 'SELL',
                price: 0.5,
                size: 50,
                transactionHash: '0xminimal',
                proxyWallet: '0xProxy',
            };
            render(<TradeRow trade={minimalTrade} />);
            expect(screen.getByText('Minimal Trade')).toBeInTheDocument();
        });
    });
});
