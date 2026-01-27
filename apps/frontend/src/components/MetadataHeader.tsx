import type { SelectionReason } from '@packages/shared';
import { REASON_LABELS } from '@/lib/messages';

interface MetadataHeaderProps {
    tradeCount: number;
    proxyType: 'safe' | 'magic' | 'direct';
    selectionReason: string;
}

export function MetadataHeader({ tradeCount, selectionReason }: MetadataHeaderProps) {
    return (
        <div className="bg-zinc-900/60 rounded-lg p-4 border border-zinc-800">
            {/* Summary Line (always visible) */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-white">
                        {tradeCount} Trades Found
                    </span>
                    <span className="text-sm text-zinc-400">
                        • {REASON_LABELS[selectionReason as SelectionReason] || selectionReason}
                    </span>
                </div>

                {/* TODO: Re-implement collapsible details if needed, for now just summary */}
            </div>
        </div>
    );
}
