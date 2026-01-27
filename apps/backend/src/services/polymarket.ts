// apps/backend/src/services/polymarket.ts
// Polymarket Data API integration service

import { z } from "zod";
import { config } from "../config.js";
import { TradeSchema, type Trade, type ErrorCode } from "@packages/shared";

/**
 * Custom error class for Polymarket API errors
 */
export class PolymarketApiError extends Error {
    constructor(
        message: string,
        public readonly code: ErrorCode,
        public readonly retryAfter?: string
    ) {
        super(message);
        this.name = "PolymarketApiError";
    }
}

/**
 * Fetches trade activity from Polymarket Data API
 *
 * @param proxyAddress - The proxy wallet address (checksummed)
 * @returns Array of trades (may be empty)
 * @throws PolymarketApiError on timeout, rate limit, or API errors
 */
export async function fetchActivity(proxyAddress: string): Promise<Trade[]> {
    const url = new URL("/activity", config.POLYMARKET_API_BASE_URL);
    url.searchParams.set("user", proxyAddress);
    url.searchParams.set("type", "TRADE");
    url.searchParams.set("limit", String(config.REQUEST_LIMIT));

    // Setup timeout with AbortController
    const controller = new AbortController();
    const timeoutId = setTimeout(
        () => controller.abort(),
        config.REQUEST_TIMEOUT_MS
    );

    try {
        const response = await fetch(url.toString(), {
            headers: { Accept: "application/json" },
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        // Handle error responses
        if (!response.ok) {
            if (response.status === 429) {
                const retryAfter = response.headers.get("Retry-After") ?? undefined;
                throw new PolymarketApiError(
                    "Rate limit exceeded, please retry later",
                    "RATE_LIMITED",
                    retryAfter
                );
            }
            if (response.status >= 500) {
                throw new PolymarketApiError(
                    `Polymarket API unavailable (HTTP ${response.status})`,
                    "API_UNAVAILABLE"
                );
            }
            // Handle 4xx (Client Errors) separate from 5xx
            throw new PolymarketApiError(
                `Polymarket API request failed (HTTP ${response.status})`,
                "API_UNAVAILABLE"
            );
        }

        // Parse and validate response
        const data = await response.json();
        const trades = z.array(TradeSchema).parse(data);
        return trades;
    } catch (error) {
        clearTimeout(timeoutId);

        // Log error for debugging (Swallowed Error Details fix)
        console.error("[PolymarketService] Error fetching activity:", error);

        // Re-throw PolymarketApiError as-is
        if (error instanceof PolymarketApiError) {
            throw error;
        }

        // Handle abort (timeout)
        if (error instanceof Error && error.name === "AbortError") {
            throw new PolymarketApiError(
                "Polymarket API request timed out",
                "UPSTREAM_TIMEOUT"
            );
        }

        // Handle network/other errors
        throw new PolymarketApiError(
            error instanceof Error ? error.message : "Unknown network error",
            "API_UNAVAILABLE"
        );
    }
}
