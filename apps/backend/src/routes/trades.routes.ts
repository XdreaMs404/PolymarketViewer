// apps/backend/src/routes/trades.routes.ts
// GET /api/trades - Fetches trades for given address (EOA or proxy) with parallel fetching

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
 * Fetches trades for the given address by:
 * 1. Validating and normalizing the address
 * 2. Deriving Safe and Magic proxy addresses (treating input as EOA)
 * 3. ALSO checking if the input address itself is a proxy with trades
 * 4. Fetching trades from all three in parallel (CRITICAL: Promise.all)
 * 5. Priority: Direct > Safe > Magic (Direct means user entered a proxy address directly)
 */
router.get("/", async (req: Request, res: Response) => {
    const requestId = randomUUID();

    // 1. Validate EOA/address input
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
        // 2. Normalize address with viem.getAddress() (EIP-55 checksum)
        const normalizedAddress = getAddress(validationResult.data);

        // 3. Derive proxy addresses (treating input as EOA)
        const safeProxy = derivePolymarketSafe(normalizedAddress);
        const magicProxy = derivePolymarketMagic(normalizedAddress);

        // 4. Fetch trades in parallel from THREE sources:
        // - Direct: The input address itself (in case user entered a proxy address)
        // - Safe: Derived Safe proxy
        // - Magic: Derived Magic proxy
        // Note: If input IS an EOA, directTrades will be empty (EOAs don't have trades)
        // Note: If input IS a proxy, one of safeProxy/magicProxy might equal input
        const [directTrades, safeTrades, magicTrades] = await Promise.all([
            fetchActivity(normalizedAddress),
            // Only fetch from derived proxies if they differ from input
            normalizedAddress.toLowerCase() === safeProxy.toLowerCase()
                ? Promise.resolve([])
                : fetchActivity(safeProxy),
            normalizedAddress.toLowerCase() === magicProxy.toLowerCase()
                ? Promise.resolve([])
                : fetchActivity(magicProxy),
        ]);

        // 5. Apply selection logic
        // Priority: Direct (input = proxy) > Safe > Magic
        let selectedProxyType: "safe" | "magic" | "direct" | null = null;
        let selectedProxyAddress: string | null = null;
        let selectedReason: SelectionReason = "none";
        let trades: Trade[] = [];

        if (directTrades.length > 0) {
            // User entered a proxy address directly (e.g., from leaderboard)
            selectedProxyType = "direct";
            selectedProxyAddress = normalizedAddress;
            selectedReason = "direct_has_trades";
            trades = directTrades;
        } else if (safeTrades.length > 0) {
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
            eoa: normalizedAddress,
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

