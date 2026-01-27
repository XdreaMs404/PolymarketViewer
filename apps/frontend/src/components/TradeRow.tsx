import type { Trade } from '@packages/shared';
import { Badge } from '@/components/ui/badge';
import { ExternalLink } from 'lucide-react';

export interface TradeRowProps {
    trade: Trade;
}

/**
 * Formats a Unix timestamp to a human-readable local date/time string.
 * @param timestamp - Unix timestamp in seconds
 */
function formatTimestamp(timestamp: number): string {
    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(timestamp * 1000));
}

/**
 * TradeRow displays a single trade with all relevant information.
 * - Timestamp formatted to local date/time
 * - BUY (green) / SELL (red) badge
 * - Market title (linked to Polymarket if slug exists)
 * - Price, Size, and calculated USDC amount
 * - PolygonScan transaction link
 */
export function TradeRow({ trade }: TradeRowProps) {
    // Format timestamp to local date/time
    const formattedDate = formatTimestamp(trade.timestamp);

    // Calculate USDC amount (size × price)
    const usdcAmount = (trade.size * trade.price).toFixed(2);

    // External links
    const polygonScanUrl = `https://polygonscan.com/tx/${trade.transactionHash}`;
    const polymarketUrl = trade.slug
        ? `https://polymarket.com/event/${trade.slug}`
        : null;

    // Determine badge colors based on side
    const isBuy = trade.side === 'BUY';
    const badgeClasses = isBuy
        ? 'bg-[#22C55E] hover:bg-[#22C55E]/80 text-white'
        : 'bg-[#EF4444] hover:bg-[#EF4444]/80 text-white';

    // AC4: Fallbacks
    const outcomeText = trade.outcome ?? '—';
    const pseudonymText = trade.pseudonym ?? 'Anonymous';

    return (
        <li className="flex flex-col md:flex-row md:items-center justify-between py-3 px-4 bg-zinc-900/40 rounded-lg hover:bg-zinc-800/50 transition-colors gap-2 md:gap-0">
            {/* Mobile: Stack timestamp + badge on first line */}
            <div className="flex items-center gap-3">
                <span className="text-sm text-zinc-400 font-mono">{formattedDate}</span>
                <Badge className={badgeClasses}>{trade.side}</Badge>
            </div>

            {/* Center: Title (linked if slug exists) + Outcome + Pseudonym */}
            <div className="flex-1 md:mx-4 overflow-hidden">
                <div className="flex items-baseline gap-2 truncate">
                    {polymarketUrl ? (
                        <a
                            href={polymarketUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-white hover:text-blue-400 truncate"
                        >
                            {trade.title}
                        </a>
                    ) : (
                        <span className="text-white truncate">{trade.title}</span>
                    )}
                    <span className="text-sm text-zinc-500 shrink-0">
                        ({outcomeText})
                    </span>
                </div>
                <div className="text-xs text-zinc-600 truncate mt-0.5">
                    by {pseudonymText}
                </div>
            </div>

            {/* Right: Price, Size, USDC, Tx Link */}
            <div className="flex items-center gap-4 text-right">
                <span className="font-mono text-zinc-300">${trade.price.toFixed(2)}</span>
                <span className="font-mono text-zinc-400">{trade.size} shares</span>
                <span className="font-mono text-white">${usdcAmount}</span>
                <a
                    href={polygonScanUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-blue-300"
                    aria-label="View on PolygonScan"
                >
                    <ExternalLink className="h-4 w-4" />
                </a>
            </div>
        </li>
    );
}
