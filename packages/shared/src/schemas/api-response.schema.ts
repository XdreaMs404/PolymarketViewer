import { z } from 'zod';
import { TradeSchema } from './trade.schema';

/**
 * Selection reason enumeration for proxy selection
 * 
 * Values:
 * - direct_has_trades: Input address itself has trades (user entered a proxy address)
 * - safe_has_trades: Safe proxy has trading activity
 * - magic_has_trades: Magic proxy has trading activity (Safe was empty)
 * - none: No proxy has any trades
 */
export const SelectionReasonSchema = z.enum([
    'direct_has_trades',
    'safe_has_trades',
    'magic_has_trades',
    'none',
]);

/**
 * Derived addresses schema for Safe and Magic proxies
 */
export const DerivedAddressesSchema = z.object({
    safe: z.string(),
    magic: z.string(),
});

/**
 * Complete trades API response schema
 * 
 * Contains:
 * - eoa: Checksummed input address (EOA or proxy)
 * - derived: Safe and Magic proxy addresses (derived assuming input is EOA)
 * - selectedProxyType: Which proxy type was selected (or null)
 *   - 'direct': Input address itself has trades
 *   - 'safe': Derived Safe proxy has trades
 *   - 'magic': Derived Magic proxy has trades
 * - selectedProxyAddress: Address of selected proxy (or null)
 * - selectedReason: Why this proxy was selected
 * - trades: Array of Trade objects
 * - sourceEndpoint: API endpoint used
 * - requestedLimit: Limit parameter used
 * - requestId: Optional UUID for debugging
 */
export const TradesResponseSchema = z.object({
    eoa: z.string(),
    derived: DerivedAddressesSchema,
    selectedProxyType: z.enum(['direct', 'safe', 'magic']).nullable(),
    selectedProxyAddress: z.string().nullable(),
    selectedReason: SelectionReasonSchema,
    trades: z.array(TradeSchema),
    sourceEndpoint: z.string(),
    requestedLimit: z.number(),
    requestId: z.string().uuid().optional(),
});

export type SelectionReason = z.infer<typeof SelectionReasonSchema>;
export type DerivedAddresses = z.infer<typeof DerivedAddressesSchema>;
export type TradesResponse = z.infer<typeof TradesResponseSchema>;

