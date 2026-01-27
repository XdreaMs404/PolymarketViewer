import { TradeRowSkeleton } from './TradeRowSkeleton';
import { UI_STATES } from '@/lib/messages';

export interface LoadingStateProps {
    /**
     * Number of skeleton rows to display
     * @default 5
     */
    count?: number;
    /**
     * Whether to show the loading subtitle message
     * @default true
     */
    showSubtitle?: boolean;
}

/**
 * LoadingState - Displays skeleton loading state for trade list
 * Uses TradeRowSkeleton to mimic actual TradeRow dimensions
 * Source: [Story 3.4 - AC#1, AC#4]
 */
export function LoadingState({ count = 5, showSubtitle = true }: LoadingStateProps) {
    return (
        <div className="space-y-4" data-testid="loading-state">
            {showSubtitle && (
                <p className="text-sm text-zinc-400 text-center animate-pulse">
                    {UI_STATES.loading.subtitle}
                </p>
            )}
            <ul className="space-y-3" role="list" aria-label="Loading trades">
                {Array.from({ length: count }).map((_, index) => (
                    <li key={index}>
                        <TradeRowSkeleton />
                    </li>
                ))}
            </ul>
        </div>
    );
}
