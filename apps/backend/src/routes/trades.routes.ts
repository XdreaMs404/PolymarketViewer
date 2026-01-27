// apps/backend/src/routes/trades.routes.ts
// GET /api/trades - Fetches trades for given EOA with parallel proxy fetching

import { Router, Request, Response } from "express";
import { randomUUID } from "crypto";
import { getAddress } from "viem";
import {
    EoaSchema,
    type TradesResponse,
    type ErrorResponse,
    type ErrorCode,
    type SelectionReason,
    type Trade,
} from "@packages/shared";
import { config } from "../config.js";
import { derivePolymarketSafe, derivePolymarketMagic } from "../services/derivation.js";
import { fetchActivity, PolymarketApiError } from "../services/polymarket.js";

const router: Router = Router();

/**
 * GET /trades?eoa=0x...
 * 
 * Fetches trades for the given EOA by:
 * 1. Validating and normalizing the EOA address
 * 2. Deriving Safe and Magic proxy addresses
 * 3. Fetching trades from both in parallel (CRITICAL: Promise.all)
 * 4. Selecting the proxy with trades (Safe priority per FR11)
 */
router.get("/", async (req: Request, res: Response) => {
    const requestId = randomUUID();

    // 1. Validate EOA input
    const eoaParam = req.query.eoa;
    const validationResult = EoaSchema.safeParse(eoaParam);

    if (!validationResult.success) {
        const errorResponse: ErrorResponse = {
            error: "Invalid Ethereum address format",
            code: "INVALID_EOA",
            requestId,
        };
        return res.status(400).json(errorResponse);
    }

    try {
        // 2. Normalize EOA with viem.getAddress() (EIP-55 checksum)
        const normalizedEoa = getAddress(validationResult.data);

        // 3. Derive proxy addresses
        const safeProxy = derivePolymarketSafe(normalizedEoa);
        const magicProxy = derivePolymarketMagic(normalizedEoa);

        // 4. Fetch trades in parallel (CRITICAL: must use Promise.all for performance)
        const [safeTrades, magicTrades] = await Promise.all([
            fetchActivity(safeProxy),
            fetchActivity(magicProxy),
        ]);

        // 5. Apply selection logic (Safe priority per FR11)
        let selectedProxyType: "safe" | "magic" | null = null;
        let selectedProxyAddress: string | null = null;
        let selectedReason: SelectionReason = "none";
        let trades: Trade[] = [];

        if (safeTrades.length > 0) {
            selectedProxyType = "safe";
            selectedProxyAddress = safeProxy;
            selectedReason = "safe_has_trades";
            trades = safeTrades;
        } else if (magicTrades.length > 0) {
            selectedProxyType = "magic";
            selectedProxyAddress = magicProxy;
            selectedReason = "magic_has_trades";
            trades = magicTrades;
        }

        // 6. Build success response
        const response: TradesResponse = {
            eoa: normalizedEoa,
            derived: {
                safe: safeProxy,
                magic: magicProxy,
            },
            selectedProxyType,
            selectedProxyAddress,
            selectedReason,
            trades,
            sourceEndpoint: `${config.POLYMARKET_API_BASE_URL}/activity`,
            requestedLimit: config.REQUEST_LIMIT,
            requestId,
        };

        return res.json(response);

    } catch (error) {
        console.error(`[TradesRoute] Error processing request ${requestId}:`, error);

        // Handle PolymarketApiError
        if (error instanceof PolymarketApiError) {
            const errorResponse: ErrorResponse = {
                error: error.message,
                code: error.code,
                requestId,
            };

            // Map error codes to HTTP status
            let status = 502; // Default for API_UNAVAILABLE, UPSTREAM_TIMEOUT
            if (error.code === "RATE_LIMITED") {
                status = 503;
                if (error.retryAfter) {
                    res.set("Retry-After", error.retryAfter);
                }
            }

            return res.status(status).json(errorResponse);
        }

        // Handle derivation errors or unexpected errors
        const errorResponse: ErrorResponse = {
            error: error instanceof Error ? error.message : "Internal server error",
            code: "API_UNAVAILABLE" as ErrorCode,
            requestId,
        };
        return res.status(500).json(errorResponse);
    }
});

export default router;
