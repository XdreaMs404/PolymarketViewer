import { Skeleton } from '@/components/ui/skeleton';

/**
 * TradeRowSkeleton - Loading skeleton that mimics TradeRow dimensions
 * Used during loading state to preserve layout stability
 * Source: [Story 3.4 - AC#1, AC#4]
 */
export function TradeRowSkeleton() {
    return (
        <div
            className="flex flex-col md:flex-row md:items-center justify-between py-3 px-4 bg-zinc-900/40 rounded-lg gap-2 md:gap-0"
            aria-hidden="true"
            data-testid="trade-row-skeleton"
        >
            {/* Left section: timestamp + badge (matching TradeRow) */}
            <div className="flex items-center gap-3">
                <Skeleton className="h-4 w-24" /> {/* timestamp */}
                <Skeleton className="h-6 w-12 rounded-full" /> {/* BUY/SELL badge */}
            </div>

            {/* Center: market title + outcome (matching TradeRow) */}
            <div className="flex-1 md:mx-4 overflow-hidden space-y-1">
                <div className="flex items-baseline gap-2">
                    <Skeleton className="h-4 w-64" /> {/* title */}
                    <Skeleton className="h-3 w-16" /> {/* outcome */}
                </div>
                <Skeleton className="h-3 w-24" /> {/* pseudonym */}
            </div>

            {/* Right: price/size/value (matching TradeRow) */}
            <div className="flex items-center gap-4">
                <Skeleton className="h-4 w-14" /> {/* price */}
                <Skeleton className="h-4 w-20" /> {/* size */}
                <Skeleton className="h-4 w-16" /> {/* USDC value */}
                <Skeleton className="h-4 w-4 rounded-sm" /> {/* external link icon */}
            </div>
        </div>
    );
}
