import type { TradesResponse, SelectionReason } from '@packages/shared';
import { AddressBadge } from './AddressBadge';
import { REASON_LABELS } from '@/lib/messages';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Button } from '@/components/ui/button';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

interface MetadataHeaderProps {
    response: TradesResponse;
}

/**
 * MetadataHeader - Display EOA and derived proxy addresses with collapsible details
 * 
 * Features:
 * - Collapsed by default for clean UI
 * - Shows selection reason and selected proxy in summary
 * - Expands to show all addresses (EOA, Safe, Magic)
 * - Uses AddressBadge for consistent address display
 */
export function MetadataHeader({ response }: MetadataHeaderProps) {
    const [isOpen, setIsOpen] = useState(false);

    const { eoa, derived, selectedProxyType, selectedProxyAddress, selectedReason } = response;

    const rows: { label: string; address: string; variant: 'default' | 'selected' }[] = [
        { label: 'EOA', address: eoa, variant: 'default' },
        { label: 'Safe', address: derived.safe, variant: selectedProxyType === 'safe' ? 'selected' : 'default' },
        { label: 'Magic', address: derived.magic, variant: selectedProxyType === 'magic' ? 'selected' : 'default' },
    ];

    return (
        <Collapsible open={isOpen} onOpenChange={setIsOpen}>
            <div className="bg-zinc-900/60 rounded-lg p-4 border border-zinc-800">
                {/* Summary Line (always visible) */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <span className="text-sm text-zinc-400">
                            {REASON_LABELS[selectedReason as SelectionReason]}
                        </span>

                        {selectedProxyAddress && (
                            <AddressBadge
                                address={selectedProxyAddress}
                                variant="selected"
                            />
                        )}
                    </div>

                    <CollapsibleTrigger asChild>
                        <Button variant="ghost" size="sm" className="text-zinc-400">
                            Details
                            <ChevronDown className={`ml-1 h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                        </Button>
                    </CollapsibleTrigger>
                </div>

                {/* Expandable Details */}
                <CollapsibleContent className="mt-4 space-y-3">
                    {rows.map((row) => (
                        <div key={row.label} className="flex items-center gap-2">
                            <span className="w-16 text-xs text-zinc-500 uppercase">{row.label}</span>
                            <AddressBadge
                                address={row.address}
                                variant={row.variant}
                            />
                        </div>
                    ))}
                </CollapsibleContent>
            </div>
        </Collapsible>
    );
}
