import { describe, it, expect } from 'vitest';
import { TradeSchema, type Trade } from '../trade.schema';

describe('TradeSchema', () => {
    const validTrade: Trade = {
        timestamp: 1769294106,
        title: 'Arkansas-Pine Bluff Golden Lions vs. Southern Jaguars',
        side: 'SELL',
        price: 0.77,
        size: 5,
        transactionHash: '0xea259a33a079ffc18ee75e447c70c280d349858e62beb32b4395bad8ab786849',
        proxyWallet: '0x006cc834cc092684f1b56626e23bedb3835c16ea',
        outcome: 'Southern Jaguars',
        slug: 'cbb-arpb-south-2026-01-24',
        pseudonym: 'Bleak-Lava',
    };

    describe('valid trades', () => {
        it('should validate a complete trade with all fields', () => {
            const result = TradeSchema.safeParse(validTrade);
            expect(result.success).toBe(true);
            if (result.success) {
                expect(result.data).toEqual(validTrade);
            }
        });

        it('should validate a trade without optional fields', () => {
            const minimalTrade = {
                timestamp: 1769294106,
                title: 'Test Market',
                side: 'BUY',
                price: 0.5,
                size: 10,
                transactionHash: '0xabc123',
                proxyWallet: '0xdef456',
            };
            const result = TradeSchema.safeParse(minimalTrade);
            expect(result.success).toBe(true);
        });

        it('should accept BUY side', () => {
            const buyTrade = { ...validTrade, side: 'BUY' };
            const result = TradeSchema.safeParse(buyTrade);
            expect(result.success).toBe(true);
        });

        it('should accept SELL side', () => {
            const result = TradeSchema.safeParse(validTrade);
            expect(result.success).toBe(true);
        });

        it('should accept price at boundaries (0 and 1)', () => {
            const priceZero = { ...validTrade, price: 0 };
            const priceOne = { ...validTrade, price: 1 };

            expect(TradeSchema.safeParse(priceZero).success).toBe(true);
            expect(TradeSchema.safeParse(priceOne).success).toBe(true);
        });
    });

    describe('invalid trades', () => {
        it('should reject missing required fields', () => {
            const incompleteTrade = {
                timestamp: 1769294106,
                title: 'Test Market',
            };
            const result = TradeSchema.safeParse(incompleteTrade);
            expect(result.success).toBe(false);
        });

        it('should reject invalid side values', () => {
            const invalidSide = { ...validTrade, side: 'HOLD' };
            const result = TradeSchema.safeParse(invalidSide);
            expect(result.success).toBe(false);
        });

        it('should reject price below 0', () => {
            const negativePrice = { ...validTrade, price: -0.1 };
            const result = TradeSchema.safeParse(negativePrice);
            expect(result.success).toBe(false);
        });

        it('should reject price above 1', () => {
            const highPrice = { ...validTrade, price: 1.1 };
            const result = TradeSchema.safeParse(highPrice);
            expect(result.success).toBe(false);
        });

        it('should reject non-positive size', () => {
            const zeroSize = { ...validTrade, size: 0 };
            const negativeSize = { ...validTrade, size: -5 };

            expect(TradeSchema.safeParse(zeroSize).success).toBe(false);
            expect(TradeSchema.safeParse(negativeSize).success).toBe(false);
        });

        it('should reject non-string transactionHash', () => {
            const invalidHash = { ...validTrade, transactionHash: 12345 };
            const result = TradeSchema.safeParse(invalidHash);
            expect(result.success).toBe(false);
        });
    });
});
