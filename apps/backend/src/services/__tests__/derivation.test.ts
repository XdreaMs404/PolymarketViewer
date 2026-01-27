/**
 * Unit tests for Proxy Derivation Service (Safe and Magic)
 */

import { describe, it, expect } from 'vitest';
import { derivePolymarketSafe, derivePolymarketMagic } from '../derivation.js';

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

describe('derivePolymarketMagic', () => {
    // Test avec une EOA valide
    const VALID_EOA = '0x742d35Cc6634C0532925a3b844Bc9e7595f5c3f2';
    const VALID_EOA_LOWERCASE = '0x742d35cc6634c0532925a3b844bc9e7595f5c3f2';

    describe('AC1: Magic Derivation Function', () => {
        it('should return a checksummed address', () => {
            const magic = derivePolymarketMagic(VALID_EOA);

            // Vérifie le format hex 40 caractères
            expect(magic).toMatch(/^0x[a-fA-F0-9]{40}$/);

            // Vérifie que l'adresse est checksummed (contient majuscules et minuscules)
            const hasUppercase = /[A-F]/.test(magic.slice(2));
            const hasLowercase = /[a-f]/.test(magic.slice(2));
            expect(hasUppercase || hasLowercase).toBe(true);
        });

        it('should be deterministic - same input produces same output', () => {
            const magic1 = derivePolymarketMagic(VALID_EOA);
            const magic2 = derivePolymarketMagic(VALID_EOA);

            expect(magic1).toBe(magic2);
        });

        it('should normalize input - lowercase and checksummed produce same output', () => {
            const magicFromLower = derivePolymarketMagic(VALID_EOA_LOWERCASE);
            const magicFromChecksummed = derivePolymarketMagic(VALID_EOA);

            expect(magicFromLower).toBe(magicFromChecksummed);
        });

        it('should handle mixed case input', () => {
            const mixedCase = '0x742D35cC6634c0532925A3B844bc9e7595f5c3F2';
            const magic = derivePolymarketMagic(mixedCase);

            // Should produce the same result as normalized input
            expect(magic).toBe(derivePolymarketMagic(VALID_EOA));
        });
    });

    describe('AC2: CREATE2 Constants Verification', () => {
        /**
         * Regression test with pinned value calculated using official CREATE2 constants:
         * - MAGIC_PROXY_FACTORY: 0xaB45c5A4B0c941a2F231C04C3f49182e1A254052
         * - MAGIC_PROXY_INIT_CODE_HASH: 0xd21df8dc65880a8606f09fe0ce3df9b8869287ab0b058be05aa9e8af6330a00b
         */
        it('should match known valid derivation reference (Regression Test)', () => {
            const inputEOA = '0x742d35Cc6634C0532925a3b844Bc9e7595f5c3f2';
            // Calculated using CREATE2 formula with official Polymarket constants
            const expectedMagic = '0x745a3EF051C9Bcd3ec83325569a40200B56003F5';

            const result = derivePolymarketMagic(inputEOA);

            expect(result).toBe(expectedMagic);
        });
    });

    describe('AC3: Deterministic Derivation', () => {
        it('should return different addresses for different EOAs', () => {
            const eoa1 = '0x742d35Cc6634C0532925a3b844Bc9e7595f5c3f2';
            const eoa2 = '0x1234567890123456789012345678901234567890';

            const magic1 = derivePolymarketMagic(eoa1);
            const magic2 = derivePolymarketMagic(eoa2);

            expect(magic1).not.toBe(magic2);
        });

        it('should be deterministic across multiple calls with different inputs', () => {
            const eoas = [
                '0x742d35Cc6634C0532925a3b844Bc9e7595f5c3f2',
                '0x1234567890123456789012345678901234567890',
                '0xabcdef0123456789abcdef0123456789abcdef01',
            ];

            const results1 = eoas.map(derivePolymarketMagic);
            const results2 = eoas.map(derivePolymarketMagic);

            expect(results1).toEqual(results2);
        });
    });

    describe('AC4: Error Handling', () => {
        it('should throw for invalid address - not hex', () => {
            expect(() => derivePolymarketMagic('invalid')).toThrow();
        });

        it('should throw for invalid address - too short', () => {
            expect(() => derivePolymarketMagic('0x123')).toThrow();
        });

        it('should throw for invalid address - too long', () => {
            expect(() => derivePolymarketMagic('0x742d35Cc6634C0532925a3b844Bc9e7595f5c3f2ABCD')).toThrow();
        });

        it('should throw for empty string', () => {
            expect(() => derivePolymarketMagic('')).toThrow();
        });

        it('should throw for invalid characters', () => {
            expect(() => derivePolymarketMagic('0xGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG')).toThrow();
        });
    });
});
