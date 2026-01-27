import { toast } from 'sonner';
import { TOAST_MESSAGES } from './messages';

/**
 * Toast utilities for standardized feedback
 * All toasts are non-blocking and auto-dismiss
 */

/**
 * Display a success toast notification
 * @param message - Success message to display
 */
export const toastSuccess = (message: string): void => {
    toast.success(message, { duration: 3000 });
};

/**
 * Display an error toast notification
 * @param message - Error message to display
 */
export const toastError = (message: string): void => {
    toast.error(message, { duration: 5000 });
};

/**
 * Display an info toast notification
 * @param message - Info message to display
 */
export const toastInfo = (message: string): void => {
    toast.info(message, { duration: 3000 });
};

// Pre-configured toast actions using standardized messages

/**
 * Display copy success toast
 */
export const toastCopySuccess = (): void => toastSuccess(TOAST_MESSAGES.copySuccess);

/**
 * Display copy failure toast
 */
export const toastCopyFailure = (): void => toastError(TOAST_MESSAGES.copyFailure);

/**
 * Display retry triggered toast
 */
export const toastRetrying = (): void => toastInfo(TOAST_MESSAGES.retryTriggered);
