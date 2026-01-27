import { describe, it, expect } from 'vitest';
import {
    SelectionReasonSchema,
    DerivedAddressesSchema,
    TradesResponseSchema,
    type TradesResponse,
} from '../api-response.schema';

describe('SelectionReasonSchema', () => {
    it('should accept safe_has_trades', () => {
        const result = SelectionReasonSchema.safeParse('safe_has_trades');
        expect(result.success).toBe(true);
    });

    it('should accept magic_has_trades', () => {
        const result = SelectionReasonSchema.safeParse('magic_has_trades');
        expect(result.success).toBe(true);
    });

    it('should accept none', () => {
        const result = SelectionReasonSchema.safeParse('none');
        expect(result.success).toBe(true);
    });

    it('should reject unknown selection reasons', () => {
        const result = SelectionReasonSchema.safeParse('unknown_reason');
        expect(result.success).toBe(false);
    });
});

describe('DerivedAddressesSchema', () => {
    it('should validate derived addresses', () => {
        const derived = {
            safe: '0x1234567890abcdef1234567890abcdef12345678',
            magic: '0xabcdef1234567890abcdef1234567890abcdef12',
        };
        const result = DerivedAddressesSchema.safeParse(derived);
        expect(result.success).toBe(true);
    });

    it('should reject missing safe address', () => {
        const noSafe = { magic: '0xabc' };
        const result = DerivedAddressesSchema.safeParse(noSafe);
        expect(result.success).toBe(false);
    });

    it('should reject missing magic address', () => {
        const noMagic = { safe: '0xabc' };
        const result = DerivedAddressesSchema.safeParse(noMagic);
        expect(result.success).toBe(false);
    });
});

describe('TradesResponseSchema', () => {
    const validTradesResponse: TradesResponse = {
        eoa: '0x1234567890abcdef1234567890abcdef12345678',
        derived: {
            safe: '0xSafeAddress1234567890abcdef12345678901234',
            magic: '0xMagicAddress234567890abcdef123456789012345',
        },
        selectedProxyType: 'safe',
        selectedProxyAddress: '0xSafeAddress1234567890abcdef12345678901234',
        selectedReason: 'safe_has_trades',
        trades: [
            {
                timestamp: 1769294106,
                title: 'Test Market',
                side: 'BUY',
                price: 0.65,
                size: 10,
                transactionHash: '0xhash123',
                proxyWallet: '0xproxy456',
            },
        ],
        sourceEndpoint: 'https://data-api.polymarket.com/activity',
        requestedLimit: 200,
        requestId: '550e8400-e29b-41d4-a716-446655440000',
    };

    describe('valid responses', () => {
        it('should validate complete trades response with trades', () => {
            const result = TradesResponseSchema.safeParse(validTradesResponse);
            expect(result.success).toBe(true);
            if (result.success) {
                expect(result.data.trades.length).toBe(1);
            }
        });

        it('should validate response with empty trades array', () => {
            const emptyTrades = {
                ...validTradesResponse,
                selectedProxyType: null,
                selectedProxyAddress: null,
                selectedReason: 'none',
                trades: [],
            };
            const result = TradesResponseSchema.safeParse(emptyTrades);
            expect(result.success).toBe(true);
            if (result.success) {
                expect(result.data.trades.length).toBe(0);
            }
        });

        it('should validate response without optional requestId', () => {
            const { requestId, ...withoutRequestId } = validTradesResponse;
            const result = TradesResponseSchema.safeParse(withoutRequestId);
            expect(result.success).toBe(true);
        });

        it('should accept null selectedProxyType and selectedProxyAddress', () => {
            const noSelection = {
                ...validTradesResponse,
                selectedProxyType: null,
                selectedProxyAddress: null,
                selectedReason: 'none',
            };
            const result = TradesResponseSchema.safeParse(noSelection);
            expect(result.success).toBe(true);
        });

        it('should validate magic proxy selection', () => {
            const magicSelection = {
                ...validTradesResponse,
                selectedProxyType: 'magic',
                selectedProxyAddress: '0xMagicAddress234567890abcdef123456789012345',
                selectedReason: 'magic_has_trades',
            };
            const result = TradesResponseSchema.safeParse(magicSelection);
            expect(result.success).toBe(true);
        });
    });

    describe('invalid responses', () => {
        it('should reject missing eoa', () => {
            const { eoa, ...noEoa } = validTradesResponse;
            const result = TradesResponseSchema.safeParse(noEoa);
            expect(result.success).toBe(false);
        });

        it('should reject missing derived addresses', () => {
            const { derived, ...noDerived } = validTradesResponse;
            const result = TradesResponseSchema.safeParse(noDerived);
            expect(result.success).toBe(false);
        });

        it('should reject invalid selectedProxyType', () => {
            const invalidProxy = {
                ...validTradesResponse,
                selectedProxyType: 'unknown',
            };
            const result = TradesResponseSchema.safeParse(invalidProxy);
            expect(result.success).toBe(false);
        });

        it('should reject invalid selectedReason', () => {
            const invalidReason = {
                ...validTradesResponse,
                selectedReason: 'invalid_reason',
            };
            const result = TradesResponseSchema.safeParse(invalidReason);
            expect(result.success).toBe(false);
        });

        it('should reject missing trades array', () => {
            const { trades, ...noTrades } = validTradesResponse;
            const result = TradesResponseSchema.safeParse(noTrades);
            expect(result.success).toBe(false);
        });

        it('should reject invalid trade in array', () => {
            const invalidTrade = {
                ...validTradesResponse,
                trades: [{ invalid: 'trade' }],
            };
            const result = TradesResponseSchema.safeParse(invalidTrade);
            expect(result.success).toBe(false);
        });

        it('should reject missing sourceEndpoint', () => {
            const { sourceEndpoint, ...noEndpoint } = validTradesResponse;
            const result = TradesResponseSchema.safeParse(noEndpoint);
            expect(result.success).toBe(false);
        });

        it('should reject missing requestedLimit', () => {
            const { requestedLimit, ...noLimit } = validTradesResponse;
            const result = TradesResponseSchema.safeParse(noLimit);
            expect(result.success).toBe(false);
        });

        it('should reject invalid requestId format', () => {
            const invalidRequestId = {
                ...validTradesResponse,
                requestId: 'not-a-uuid',
            };
            const result = TradesResponseSchema.safeParse(invalidRequestId);
            expect(result.success).toBe(false);
        });
    });
});
