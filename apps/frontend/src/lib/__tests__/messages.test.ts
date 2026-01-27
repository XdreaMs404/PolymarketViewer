import { describe, it, expect } from 'vitest';
import {
    UI_STATES,
    TOAST_MESSAGES,
    REASON_LABELS,
    ERROR_MESSAGES,
    type UiState,
} from '../messages';

describe('UI States', () => {
    it('should define all 5 UI states', () => {
        const states: UiState[] = ['idle', 'loading', 'success', 'empty', 'error'];
        states.forEach((state) => {
            expect(UI_STATES[state]).toBeDefined();
        });
    });

    it('should have placeholder for idle state', () => {
        expect(UI_STATES.idle.placeholder).toBe('Enter Ethereum address (0x...)');
    });



    it('should have subtitle for loading state', () => {
        expect(UI_STATES.loading.subtitle).toBe('Deriving proxies... Fetching trades...');
    });

    it('should format success header correctly', () => {
        const header = UI_STATES.success.header(5, 'safe');
        expect(header).toBe('5 trades found for safe proxy');
    });

    it('should format success header with different values', () => {
        const header = UI_STATES.success.header(100, 'magic');
        expect(header).toBe('100 trades found for magic proxy');
    });

    it('should format success header with zero trades', () => {
        const header = UI_STATES.success.header(0, 'safe');
        expect(header).toBe('0 trades found for safe proxy');
    });

    it('should have message for empty state', () => {
        expect(UI_STATES.empty.message).toBe('No trading activity found');
    });

    it('should have action label for empty state', () => {
        expect(UI_STATES.empty.action).toBe('Verify on PolygonScan');
    });

    it('should format empty detail correctly', () => {
        const safe = '0x742d35Cc6634C0532925a3b844Bc9e7595f5c3f2';
        const magic = '0x1234567890abcdef1234567890abcdef12345678';
        const detail = UI_STATES.empty.detail(safe, magic);

        expect(detail).toContain('Checked Safe:');
        expect(detail).toContain('Magic:');
        // Check truncation format: first 8 chars + "..." + last 6 chars
        expect(detail).toContain('0x742d35...');
        expect(detail).toContain('0x123456...');
    });

    it('should have message for error state', () => {
        expect(UI_STATES.error.message).toBe('Polymarket API unavailable');
    });

    it('should have retry label for error state', () => {
        expect(UI_STATES.error.retryLabel).toBe('Retry');
    });
});

describe('Toast Messages', () => {
    it('should define copy success message', () => {
        expect(TOAST_MESSAGES.copySuccess).toBe('Address copied to clipboard');
    });

    it('should define copy failure message', () => {
        expect(TOAST_MESSAGES.copyFailure).toBe('Failed to copy address');
    });

    it('should define retry triggered message', () => {
        expect(TOAST_MESSAGES.retryTriggered).toBe('Retrying...');
    });

    it('should have all expected toast message keys', () => {
        const expectedKeys = ['copySuccess', 'copyFailure', 'retryTriggered'];
        expectedKeys.forEach((key) => {
            expect(TOAST_MESSAGES).toHaveProperty(key);
        });
    });
});

describe('Selection Reason Labels', () => {
    it('should define label for safe_has_trades', () => {
        expect(REASON_LABELS.safe_has_trades).toBe('Safe proxy selected (activity found)');
    });

    it('should define label for magic_has_trades', () => {
        expect(REASON_LABELS.magic_has_trades).toBe('Magic proxy selected (activity found)');
    });

    it('should define label for none', () => {
        expect(REASON_LABELS.none).toBe('No activity found on both proxies');
    });

    it('should cover all SelectionReason values', () => {
        const reasons = ['safe_has_trades', 'magic_has_trades', 'none'] as const;
        reasons.forEach((reason) => {
            expect(REASON_LABELS[reason]).toBeDefined();
            expect(typeof REASON_LABELS[reason]).toBe('string');
            expect(REASON_LABELS[reason].length).toBeGreaterThan(0);
        });
    });

    it('should have human-readable labels', () => {
        // Labels should contain readable words, not codes
        Object.values(REASON_LABELS).forEach((label) => {
            expect(label).toMatch(/\w+\s+\w+/); // At least 2 words
        });
    });
});

describe('Error Messages', () => {
    it('should define message for INVALID_EOA', () => {
        expect(ERROR_MESSAGES.INVALID_EOA).toBe('Invalid Ethereum address format');
    });

    it('should define message for API_UNAVAILABLE', () => {
        expect(ERROR_MESSAGES.API_UNAVAILABLE).toBe('Polymarket API unavailable');
    });

    it('should define message for RATE_LIMITED', () => {
        expect(ERROR_MESSAGES.RATE_LIMITED).toBe('Rate limit exceeded. Please try again later');
    });

    it('should define message for UPSTREAM_TIMEOUT', () => {
        expect(ERROR_MESSAGES.UPSTREAM_TIMEOUT).toBe('Request timed out. Please retry');
    });

    it('should cover all ErrorCode values', () => {
        const errorCodes = [
            'INVALID_EOA',
            'API_UNAVAILABLE',
            'RATE_LIMITED',
            'UPSTREAM_TIMEOUT',
        ] as const;
        errorCodes.forEach((code) => {
            expect(ERROR_MESSAGES[code]).toBeDefined();
            expect(typeof ERROR_MESSAGES[code]).toBe('string');
            expect(ERROR_MESSAGES[code].length).toBeGreaterThan(0);
        });
    });

    it('should have human-readable messages (no codes in text)', () => {
        Object.entries(ERROR_MESSAGES).forEach(([code, message]) => {
            // Messages should not contain the raw error code
            expect(message).not.toContain(code);
            // Messages should contain readable words
            expect(message).toMatch(/\w+\s+\w+/);
        });
    });

    it('should have actionable messages for retriable errors', () => {
        // RATE_LIMITED and UPSTREAM_TIMEOUT should suggest retry
        expect(ERROR_MESSAGES.RATE_LIMITED).toMatch(/try again|retry/i);
        expect(ERROR_MESSAGES.UPSTREAM_TIMEOUT).toMatch(/retry/i);
    });
});

