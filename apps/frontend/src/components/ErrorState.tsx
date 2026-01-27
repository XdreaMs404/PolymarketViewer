import type { ErrorCode } from '@packages/shared';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ERROR_MESSAGES, UI_STATES } from '@/lib/messages';
import { toastRetrying } from '@/lib/toast';

export interface ErrorStateProps {
    /**
     * Error code from the API response
     */
    errorCode: ErrorCode;
    /**
     * Callback function to retry the failed request
     */
    onRetry: () => void;
}

/**
 * ErrorState - Displays error feedback with retry action
 * Maps error codes to human-readable messages and provides
 * a retry mechanism
 * Source: [Story 3.4 - AC#3]
 */
export function ErrorState({ errorCode, onRetry }: ErrorStateProps) {
    const handleRetry = () => {
        toastRetrying();
        onRetry();
    };

    return (
        <div
            className="flex flex-col items-center justify-center py-12 text-center"
            data-testid="error-state"
            role="alert"
        >
            {/* Error indicator - red AlertTriangle */}
            <AlertTriangle
                className="h-12 w-12 text-red-500 mb-4"
                aria-hidden="true"
            />

            {/* Error title */}
            <h3 className="text-lg font-medium text-white mb-2">Error</h3>

            {/* Error message mapped from error code */}
            <p className="text-sm text-zinc-400 mb-6">{ERROR_MESSAGES[errorCode]}</p>

            {/* Retry button */}
            <Button
                variant="default"
                onClick={handleRetry}
                className="inline-flex items-center gap-2"
            >
                <RefreshCw className="h-4 w-4" />
                {UI_STATES.error.retryLabel}
            </Button>
        </div>
    );
}
