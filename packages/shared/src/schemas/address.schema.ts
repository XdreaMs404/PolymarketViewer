import { z } from 'zod';

/**
 * Zod schema for validating Ethereum EOA addresses
 * Format: 0x + 40 hexadecimal characters (case-insensitive)
 */
export const EoaSchema = z.string()
    .regex(/^0x[a-fA-F0-9]{40}$/, 'Invalid Ethereum address format');

export type Eoa = z.infer<typeof EoaSchema>;
