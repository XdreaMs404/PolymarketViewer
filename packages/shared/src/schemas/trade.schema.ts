import { z } from 'zod';

/**
 * Zod schema for validating Trade objects from Polymarket API
 * 
 * Required fields:
 * - timestamp: Unix timestamp of the trade
 * - title: Market name
 * - side: BUY or SELL
 * - price: Price between 0 and 1
 * - size: Positive number (quantity)
 * - transactionHash: Polygon transaction hash
 * - proxyWallet: Proxy wallet address used
 * 
 * Optional fields (may be absent from API):
 * - outcome: Bet outcome (use "—" fallback in UI)
 * - slug: Market slug for Polymarket link
 * - pseudonym: Username (use "Anonymous" fallback in UI)
 */
export const TradeSchema = z.object({
    timestamp: z.number(),
    title: z.string(),
    side: z.enum(['BUY', 'SELL']),
    price: z.number().min(0).max(1),
    size: z.number().positive(),
    outcome: z.string().optional(),
    slug: z.string().optional(),
    transactionHash: z.string(),
    proxyWallet: z.string(),
    pseudonym: z.string().optional(),
});

export type Trade = z.infer<typeof TradeSchema>;
