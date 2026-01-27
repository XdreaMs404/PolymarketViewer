import { Copy, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { toastCopySuccess, toastCopyFailure } from '@/lib/toast';

interface AddressBadgeProps {
    address: string;
    label?: string;
    variant?: 'default' | 'selected';
}

/**
 * AddressBadge - Display an Ethereum address with copy and external link actions
 * 
 * Features:
 * - Truncated display with monospace font
 * - Tooltip showing full address on hover
 * - Copy-to-clipboard with toast feedback
 * - External link to PolygonScan
 */
export function AddressBadge({ address, label, variant = 'default' }: AddressBadgeProps) {
    // Truncate address for display: 0x742d...5c3f2
    const truncatedAddress = `${address.slice(0, 6)}...${address.slice(-4)}`;

    // PolygonScan link
    const polygonScanUrl = `https://polygonscan.com/address/${address}`;

    // Copy to clipboard handler
    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(address);
            toastCopySuccess();
        } catch {
            toastCopyFailure();
        }
    };

    const bgColor = variant === 'selected'
        ? 'bg-blue-500/20 border-blue-500/50'
        : 'bg-zinc-800/50 border-zinc-700';

    return (
        <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md border ${bgColor}`}>
            {label && (
                <span className="text-xs text-zinc-400 uppercase tracking-wide">{label}</span>
            )}

            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <span className="font-mono text-sm text-white cursor-default">
                            {truncatedAddress}
                        </span>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p className="font-mono text-xs">{address}</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>

            <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 text-zinc-400 hover:text-white"
                onClick={handleCopy}
                aria-label="Copy address"
            >
                <Copy className="h-3.5 w-3.5" />
            </Button>

            <a
                href={polygonScanUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-zinc-400 hover:text-blue-400"
                aria-label="View on PolygonScan"
            >
                <ExternalLink className="h-3.5 w-3.5" />
            </a>
        </div>
    );
}
