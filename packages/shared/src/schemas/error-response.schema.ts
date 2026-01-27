import { z } from 'zod';

/**
 * Error code enumeration for API responses
 * 
 * Codes:
 * - INVALID_EOA: 400 - Invalid address format
 * - API_UNAVAILABLE: 502 - Polymarket API 5xx errors
 * - RATE_LIMITED: 503 - Polymarket 429 rate limit
 * - UPSTREAM_TIMEOUT: 502 - 10s timeout exceeded
 */
export const ErrorCodeSchema = z.enum([
    'INVALID_EOA',
    'API_UNAVAILABLE',
    'RATE_LIMITED',
    'UPSTREAM_TIMEOUT',
]);

/**
 * Standardized error response schema
 * 
 * Contains:
 * - error: Human-readable error message
 * - code: ErrorCode enum value
 * - requestId: Optional UUID for debugging/logging
 */
export const ErrorResponseSchema = z.object({
    error: z.string(),
    code: ErrorCodeSchema,
    requestId: z.string().uuid().optional(),
});

export type ErrorCode = z.infer<typeof ErrorCodeSchema>;
export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;
