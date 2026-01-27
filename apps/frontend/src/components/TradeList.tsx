import type { Trade } from '@packages/shared';
import { TradeRow } from './TradeRow';

export interface TradeListProps {
    trades: Trade[];
}

/**
 * TradeList renders a list of trades sorted by timestamp descending (most recent first).
 * Each trade is rendered using the TradeRow component.
 */
export function TradeList({ trades }: TradeListProps) {
    // Sort by timestamp descending (most recent first)
    const sortedTrades = [...trades].sort((a, b) => b.timestamp - a.timestamp);

    return (
        <ul className="space-y-2">
            {sortedTrades.map((trade, index) => (
                <TradeRow key={`${trade.transactionHash}-${index}`} trade={trade} />
            ))}
        </ul>
    );
}
