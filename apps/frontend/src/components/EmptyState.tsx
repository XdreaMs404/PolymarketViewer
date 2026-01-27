import { CheckCircle, ExternalLink } from 'lucide-react';
import { UI_STATES } from '@/lib/messages';
import { Button } from '@/components/ui/button';

export interface EmptyStateProps {
    /**
     * Safe proxy address that was checked
     */
    safeProxy: string;
    /**
     * Magic proxy address that was checked
     */
    magicProxy: string;
}

/**
 * EmptyState - Displays positive feedback when no trades are found
 * Shows verification that both proxies were checked and provides
 * links to verify on PolygonScan
 * Source: [Story 3.4 - AC#2]
 */
export function EmptyState({ safeProxy, magicProxy }: EmptyStateProps) {
    const polygonScanSafe = `https://polygonscan.com/address/${safeProxy}`;
    const polygonScanMagic = `https://polygonscan.com/address/${magicProxy}`;

    return (
        <div
            className="flex flex-col items-center justify-center py-12 text-center"
            data-testid="empty-state"
        >
            {/* Success indicator - green CheckCircle */}
            <CheckCircle
                className="h-12 w-12 text-green-500 mb-4"
                aria-hidden="true"
            />

            {/* Main message */}
            <h3 className="text-lg font-medium text-white mb-2">
                {UI_STATES.empty.message}
            </h3>

            {/* Detail: which proxies were checked */}
            <p className="text-sm text-zinc-400 mb-6">
                {UI_STATES.empty.detail(safeProxy, magicProxy)}
            </p>

            {/* Verification links */}
            <div className="flex gap-4">
                <Button variant="outline" size="sm" asChild>
                    <a
                        href={polygonScanSafe}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2"
                    >
                        Verify Safe
                        <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                </Button>

                <Button variant="outline" size="sm" asChild>
                    <a
                        href={polygonScanMagic}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2"
                    >
                        Verify Magic
                        <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                </Button>
            </div>
        </div>
    );
}
