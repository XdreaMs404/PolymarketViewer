import type { SelectionReason, ErrorCode } from '@packages/shared';

/**
 * UI State for the main application flow
 * Source: [ux-design-specification.md#UX-Consistency-Patterns]
 */
export type UiState = 'idle' | 'loading' | 'success' | 'empty' | 'error';

/**
 * Configuration definition for UI States to ensure type safety
 */
type UiStateConfig = {
    idle: { placeholder: string };
    loading: { subtitle: string };
    success: { header: (count: number, proxyType: string) => string };
    empty: {
        message: string;
        detail: (safe: string, magic: string) => string;
        action: string;
    };
    error: {
        message: string;
        retryLabel: string;
    };
};

/**
 * UI State Display Configuration
 * Contains messages, placeholders, and helper functions for each UI state
 */
export const UI_STATES: UiStateConfig = {
    idle: {
        placeholder: 'Enter Ethereum address (0x...)',
    },
    loading: {
        subtitle: 'Deriving proxies... Fetching trades...',
    },
    success: {
        header: (count: number, proxyType: string): string =>
            `${count} trades found for ${proxyType} proxy`,
    },
    empty: {
        message: 'No trading activity found',
        detail: (safe: string, magic: string): string =>
            `Checked Safe: ${safe.slice(0, 8)}...${safe.slice(-6)} | Magic: ${magic.slice(0, 8)}...${magic.slice(-6)}`,
        action: 'Verify on PolygonScan',
    },
    error: {
        message: 'Polymarket API unavailable',
        retryLabel: 'Retry',
    },
} as const;

/**
 * Toast Messages - Non-blocking feedback
 * Source: [ux-design-specification.md#Feedback-Patterns]
 */
export const TOAST_MESSAGES = {
    copySuccess: 'Address copied to clipboard',
    copyFailure: 'Failed to copy address',
    retryTriggered: 'Retrying...',
} as const;

/**
 * Selection Reason Labels - Human-readable mapping
 * Source: [architecture.md#selectedReason-UI-Mapping]
 */
export const REASON_LABELS: Record<SelectionReason, string> = {
    direct_has_trades: 'Direct proxy match (address has trades)',
    safe_has_trades: 'Safe proxy selected (activity found)',
    magic_has_trades: 'Magic proxy selected (activity found)',
    none: 'No activity found on both proxies',
};

/**
 * Error Code to Human-Readable Message Mapping
 * Maps API error codes to user-friendly messages
 * Source: [architecture.md#Error-Handling-Strategy]
 */
export const ERROR_MESSAGES: Record<ErrorCode, string> = {
    INVALID_EOA: 'Invalid Ethereum address format',
    API_UNAVAILABLE: 'Polymarket API unavailable',
    RATE_LIMITED: 'Rate limit exceeded. Please try again later',
    UPSTREAM_TIMEOUT: 'Request timed out. Please retry',
};

