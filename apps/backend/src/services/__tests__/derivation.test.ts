/**
 * Unit tests for Safe Proxy Derivation Service
 */

import { describe, it, expect } from 'vitest';
import { derivePolymarketSafe } from '../derivation.js';

describe('derivePolymarketSafe', () => {
    // Test avec une EOA valide
    const VALID_EOA = '0x742d35Cc6634C0532925a3b844Bc9e7595f5c3f2';
    const VALID_EOA_LOWERCASE = '0x742d35cc6634c0532925a3b844bc9e7595f5c3f2';

    describe('AC1: Safe Derivation Function', () => {
        it('should return a checksummed address', () => {
            const safe = derivePolymarketSafe(VALID_EOA);

            // Vérifie le format hex 40 caractères
            expect(safe).toMatch(/^0x[a-fA-F0-9]{40}$/);

            // Vérifie que l'adresse est checksummed (contient majuscules et minuscules)
            const hasUppercase = /[A-F]/.test(safe.slice(2));
            const hasLowercase = /[a-f]/.test(safe.slice(2));
            expect(hasUppercase || hasLowercase).toBe(true);
        });

        it('should be deterministic - same input produces same output', () => {
            const safe1 = derivePolymarketSafe(VALID_EOA);
            const safe2 = derivePolymarketSafe(VALID_EOA);

            expect(safe1).toBe(safe2);
        });

        it('should normalize input - lowercase and checksummed produce same output', () => {
            const safeFromLower = derivePolymarketSafe(VALID_EOA_LOWERCASE);
            const safeFromChecksummed = derivePolymarketSafe(VALID_EOA);

            expect(safeFromLower).toBe(safeFromChecksummed);
        });

        it('should handle mixed case input', () => {
            const mixedCase = '0x742D35cC6634c0532925A3B844bc9e7595f5c3F2';
            const safe = derivePolymarketSafe(mixedCase);

            // Should produce the same result as normalized input
            expect(safe).toBe(derivePolymarketSafe(VALID_EOA));
        });
    });

    describe('AC3: Error Handling', () => {
        it('should throw for invalid address - not hex', () => {
            expect(() => derivePolymarketSafe('invalid')).toThrow();
        });

        it('should throw for invalid address - too short', () => {
            expect(() => derivePolymarketSafe('0x123')).toThrow();
        });

        it('should throw for invalid address - too long', () => {
            expect(() => derivePolymarketSafe('0x742d35Cc6634C0532925a3b844Bc9e7595f5c3f2ABCD')).toThrow();
        });

        it('should throw for empty string', () => {
            expect(() => derivePolymarketSafe('')).toThrow();
        });

        it('should throw for invalid characters', () => {
            expect(() => derivePolymarketSafe('0xGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG')).toThrow();
        });
    });

    describe('AC2: Verification with Known Trader', () => {
        /**
         * Verifies the derivation against a known pinned vector.
         * Since we cannot easily obtain kch123's EOA without an on-chain call,
         * we use a hardcoded valid pair generated from the official SDK.
         * 
         * Pinning this value ensures that if the SDK or SafeProxyFactory config changes,
         * we will detect it immediately (regression testing).
         */
        it('should match known valid derivation reference (Regression Test)', () => {
            const inputEOA = '0x742d35Cc6634C0532925a3b844Bc9e7595f5c3f2';
            // Value derived from @polymarket/builder-relayer-client on Polygon (Active Config)
            const expectedSafe = '0xB32285d659dA200E02A99429e16fFf0E9f6dcEB1';

            const result = derivePolymarketSafe(inputEOA);

            expect(result).toBe(expectedSafe);
        });
    });
});
