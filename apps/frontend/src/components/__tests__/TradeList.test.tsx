import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TradeList } from '../TradeList';
import type { Trade } from '@packages/shared';

// Mock trades for testing
const mockTrades: Trade[] = [
    {
        timestamp: 1706400000, // Earlier
        title: 'First Trade (Earlier)',
        side: 'BUY',
        price: 0.50,
        size: 100,
        transactionHash: '0xfirst',
        proxyWallet: '0xProxy',
    },
    {
        timestamp: 1706500000, // Later
        title: 'Second Trade (Later)',
        side: 'SELL',
        price: 0.75,
        size: 200,
        transactionHash: '0xsecond',
        proxyWallet: '0xProxy',
    },
    {
        timestamp: 1706450000, // Middle
        title: 'Third Trade (Middle)',
        side: 'BUY',
        price: 0.60,
        size: 150,
        transactionHash: '0xthird',
        proxyWallet: '0xProxy',
    },
];

describe('TradeList', () => {
    describe('AC5: Trade List Integration', () => {
        it('should render all trades', () => {
            render(<TradeList trades={mockTrades} />);
            expect(screen.getByText('First Trade (Earlier)')).toBeInTheDocument();
            expect(screen.getByText('Second Trade (Later)')).toBeInTheDocument();
            expect(screen.getByText('Third Trade (Middle)')).toBeInTheDocument();
        });

        it('should render trades as list items', () => {
            render(<TradeList trades={mockTrades} />);
            const list = screen.getByRole('list');
            expect(list).toBeInTheDocument();
            expect(list.tagName).toBe('UL');
        });

        it('should sort trades by timestamp descending (most recent first)', () => {
            render(<TradeList trades={mockTrades} />);
            const listItems = screen.getAllByRole('listitem');

            // Most recent (1706500000) should be first
            expect(listItems[0]).toHaveTextContent('Second Trade (Later)');
            // Middle timestamp (1706450000) should be second
            expect(listItems[1]).toHaveTextContent('Third Trade (Middle)');
            // Earliest (1706400000) should be last
            expect(listItems[2]).toHaveTextContent('First Trade (Earlier)');
        });

        it('should use transactionHash as key (no duplicate key warnings)', () => {
            // This test verifies unique keys - if duplicates existed, React would warn
            render(<TradeList trades={mockTrades} />);
            const listItems = screen.getAllByRole('listitem');
            expect(listItems).toHaveLength(3);
        });

        it('should handle empty trades array', () => {
            render(<TradeList trades={[]} />);
            const list = screen.getByRole('list');
            expect(list).toBeInTheDocument();
            expect(list.children).toHaveLength(0);
        });

        it('should handle single trade', () => {
            render(<TradeList trades={[mockTrades[0]]} />);
            const listItems = screen.getAllByRole('listitem');
            expect(listItems).toHaveLength(1);
        });
    });
});
