// apps/backend/src/routes/__tests__/trades.routes.test.ts
// Unit tests for trades API route

import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import express, { type Express } from "express";

// Mock services BEFORE importing the router
vi.mock("../../services/derivation.js", () => ({
    derivePolymarketSafe: vi.fn(),
    derivePolymarketMagic: vi.fn(),
}));

vi.mock("../../services/polymarket.js", () => ({
    fetchActivity: vi.fn(),
    PolymarketApiError: class PolymarketApiError extends Error {
        constructor(
            message: string,
            public code: string,
            public retryAfter?: string
        ) {
            super(message);
            this.name = "PolymarketApiError";
        }
    },
}));

// Mock config
vi.mock("../../config.js", () => ({
    config: {
        PORT: 3001,
        POLYMARKET_API_BASE_URL: "https://data-api.polymarket.com",
        REQUEST_LIMIT: 200,
        REQUEST_TIMEOUT_MS: 10000,
    },
}));

// Now import the router
import tradesRouter from "../trades.routes.js";
import { derivePolymarketSafe, derivePolymarketMagic } from "../../services/derivation.js";
import { fetchActivity, PolymarketApiError } from "../../services/polymarket.js";

// Create test app
function createApp(): Express {
    const app = express();
    app.use(express.json());
    app.use("/api/trades", tradesRouter);
    return app;
}

describe("GET /api/trades", () => {
    const VALID_EOA = "0x742d35Cc6634C0532925a3b844Bc9e7595f5c3f2";
    const MOCK_SAFE = "0x1234567890123456789012345678901234567890";
    const MOCK_MAGIC = "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd";
    const MOCK_TRADE = {
        transactionHash: "0x123abc",
        timestamp: 1706352000, // number, not string
        proxyWallet: MOCK_SAFE, // required field
        title: "Will Trump win 2024?", // required field
        side: "BUY" as const,
        size: 100, // number, not string
        outcome: "Yes",
        price: 0.65, // number, not string
        slug: "will-trump-win-2024",
    };

    let app: Express;

    beforeEach(() => {
        vi.clearAllMocks();
        app = createApp();
    });

    describe("AC1: EOA Validation & Normalization", () => {
        it("should accept valid EOA and return 200 with normalized address", async () => {
            vi.mocked(derivePolymarketSafe).mockReturnValue(MOCK_SAFE);
            vi.mocked(derivePolymarketMagic).mockReturnValue(MOCK_MAGIC);
            vi.mocked(fetchActivity).mockResolvedValue([]);

            const res = await request(app).get(`/api/trades?eoa=${VALID_EOA}`);

            expect(res.status).toBe(200);
            expect(res.body.eoa).toBeDefined();
            // Should be checksummed (EIP-55)
            expect(res.body.eoa).toMatch(/^0x[a-fA-F0-9]{40}$/);
        });

        it("should derive both Safe and Magic proxies", async () => {
            vi.mocked(derivePolymarketSafe).mockReturnValue(MOCK_SAFE);
            vi.mocked(derivePolymarketMagic).mockReturnValue(MOCK_MAGIC);
            vi.mocked(fetchActivity).mockResolvedValue([]);

            const res = await request(app).get(`/api/trades?eoa=${VALID_EOA}`);

            expect(res.body.derived).toEqual({
                safe: MOCK_SAFE,
                magic: MOCK_MAGIC,
            });
        });
    });

    describe("AC2: Parallel Proxy Fetching", () => {
        it("should use Promise.all for parallel fetching (fetchActivity called twice)", async () => {
            vi.mocked(derivePolymarketSafe).mockReturnValue(MOCK_SAFE);
            vi.mocked(derivePolymarketMagic).mockReturnValue(MOCK_MAGIC);
            vi.mocked(fetchActivity).mockResolvedValue([]);

            await request(app).get(`/api/trades?eoa=${VALID_EOA}`);

            // Both proxies should be fetched
            expect(fetchActivity).toHaveBeenCalledTimes(2);
            expect(fetchActivity).toHaveBeenCalledWith(MOCK_SAFE);
            expect(fetchActivity).toHaveBeenCalledWith(MOCK_MAGIC);
        });
    });

    describe("AC3: Safe Priority Selection", () => {
        it("should select Safe when both proxies have trades", async () => {
            vi.mocked(derivePolymarketSafe).mockReturnValue(MOCK_SAFE);
            vi.mocked(derivePolymarketMagic).mockReturnValue(MOCK_MAGIC);
            vi.mocked(fetchActivity)
                .mockResolvedValueOnce([MOCK_TRADE]) // Safe has trades
                .mockResolvedValueOnce([{ ...MOCK_TRADE, proxyWallet: MOCK_MAGIC }]); // Magic has trades

            const res = await request(app).get(`/api/trades?eoa=${VALID_EOA}`);

            expect(res.body.selectedProxyType).toBe("safe");
            expect(res.body.selectedProxyAddress).toBe(MOCK_SAFE);
            expect(res.body.selectedReason).toBe("safe_has_trades");
            expect(res.body.trades).toHaveLength(1);
        });
    });

    describe("AC4: Magic Fallback Selection", () => {
        it("should select Magic when only Magic has trades", async () => {
            vi.mocked(derivePolymarketSafe).mockReturnValue(MOCK_SAFE);
            vi.mocked(derivePolymarketMagic).mockReturnValue(MOCK_MAGIC);
            vi.mocked(fetchActivity)
                .mockResolvedValueOnce([]) // Safe empty
                .mockResolvedValueOnce([{ ...MOCK_TRADE, proxyWallet: MOCK_MAGIC }]); // Magic has trades

            const res = await request(app).get(`/api/trades?eoa=${VALID_EOA}`);

            expect(res.body.selectedProxyType).toBe("magic");
            expect(res.body.selectedProxyAddress).toBe(MOCK_MAGIC);
            expect(res.body.selectedReason).toBe("magic_has_trades");
            expect(res.body.trades).toHaveLength(1);
        });
    });

    describe("AC5: Empty Results Handling", () => {
        it("should return null selection when no proxy has trades", async () => {
            vi.mocked(derivePolymarketSafe).mockReturnValue(MOCK_SAFE);
            vi.mocked(derivePolymarketMagic).mockReturnValue(MOCK_MAGIC);
            vi.mocked(fetchActivity).mockResolvedValue([]);

            const res = await request(app).get(`/api/trades?eoa=${VALID_EOA}`);

            expect(res.body.selectedProxyType).toBeNull();
            expect(res.body.selectedProxyAddress).toBeNull();
            expect(res.body.selectedReason).toBe("none");
            expect(res.body.trades).toHaveLength(0);
            expect(res.body.derived.safe).toBeDefined();
            expect(res.body.derived.magic).toBeDefined();
        });
    });

    describe("AC6: Invalid EOA Rejection", () => {
        it("should return 400 INVALID_EOA for invalid address format", async () => {
            const res = await request(app).get("/api/trades?eoa=invalid");

            expect(res.status).toBe(400);
            expect(res.body.code).toBe("INVALID_EOA");
            expect(res.body.error).toBeDefined();
            expect(res.body.requestId).toBeDefined();
        });

        it("should return 400 when eoa param is missing", async () => {
            const res = await request(app).get("/api/trades");

            expect(res.status).toBe(400);
            expect(res.body.code).toBe("INVALID_EOA");
        });

        it("should return 400 for short address", async () => {
            const res = await request(app).get("/api/trades?eoa=0x123");

            expect(res.status).toBe(400);
            expect(res.body.code).toBe("INVALID_EOA");
        });

        it("should return 400 for address without 0x prefix", async () => {
            const res = await request(app).get("/api/trades?eoa=742d35Cc6634C0532925a3b844Bc9e7595f5c3f2");

            expect(res.status).toBe(400);
            expect(res.body.code).toBe("INVALID_EOA");
        });
    });

    describe("AC7: Upstream Error Propagation", () => {
        it("should return 503 for RATE_LIMITED with Retry-After header", async () => {
            vi.mocked(derivePolymarketSafe).mockReturnValue(MOCK_SAFE);
            vi.mocked(derivePolymarketMagic).mockReturnValue(MOCK_MAGIC);
            vi.mocked(fetchActivity).mockRejectedValue(
                new PolymarketApiError("Rate limited", "RATE_LIMITED", "60")
            );

            const res = await request(app).get(`/api/trades?eoa=${VALID_EOA}`);

            expect(res.status).toBe(503);
            expect(res.body.code).toBe("RATE_LIMITED");
            expect(res.body.requestId).toBeDefined();
            expect(res.headers["retry-after"]).toBe("60");
        });

        it("should return 502 for UPSTREAM_TIMEOUT", async () => {
            vi.mocked(derivePolymarketSafe).mockReturnValue(MOCK_SAFE);
            vi.mocked(derivePolymarketMagic).mockReturnValue(MOCK_MAGIC);
            vi.mocked(fetchActivity).mockRejectedValue(
                new PolymarketApiError("Timeout", "UPSTREAM_TIMEOUT")
            );

            const res = await request(app).get(`/api/trades?eoa=${VALID_EOA}`);

            expect(res.status).toBe(502);
            expect(res.body.code).toBe("UPSTREAM_TIMEOUT");
            expect(res.body.requestId).toBeDefined();
        });

        it("should return 502 for API_UNAVAILABLE", async () => {
            vi.mocked(derivePolymarketSafe).mockReturnValue(MOCK_SAFE);
            vi.mocked(derivePolymarketMagic).mockReturnValue(MOCK_MAGIC);
            vi.mocked(fetchActivity).mockRejectedValue(
                new PolymarketApiError("API unavailable", "API_UNAVAILABLE")
            );

            const res = await request(app).get(`/api/trades?eoa=${VALID_EOA}`);

            expect(res.status).toBe(502);
            expect(res.body.code).toBe("API_UNAVAILABLE");
        });
    });

    describe("AC8: Request ID & Metadata", () => {
        it("should include requestId in success response", async () => {
            vi.mocked(derivePolymarketSafe).mockReturnValue(MOCK_SAFE);
            vi.mocked(derivePolymarketMagic).mockReturnValue(MOCK_MAGIC);
            vi.mocked(fetchActivity).mockResolvedValue([]);

            const res = await request(app).get(`/api/trades?eoa=${VALID_EOA}`);

            expect(res.body.requestId).toBeDefined();
            expect(res.body.requestId).toMatch(
                /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
            );
        });

        it("should include requestId in error response", async () => {
            const res = await request(app).get("/api/trades?eoa=invalid");

            expect(res.body.requestId).toBeDefined();
            expect(res.body.requestId).toMatch(
                /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
            );
        });

        it("should include sourceEndpoint and requestedLimit in success response", async () => {
            vi.mocked(derivePolymarketSafe).mockReturnValue(MOCK_SAFE);
            vi.mocked(derivePolymarketMagic).mockReturnValue(MOCK_MAGIC);
            vi.mocked(fetchActivity).mockResolvedValue([]);

            const res = await request(app).get(`/api/trades?eoa=${VALID_EOA}`);

            expect(res.body.sourceEndpoint).toBe("https://data-api.polymarket.com/activity");
            expect(res.body.requestedLimit).toBe(200);
        });
    });

    describe("Derivation Error Handling", () => {
        it("should return 500 for derivation errors", async () => {
            vi.mocked(derivePolymarketSafe).mockImplementation(() => {
                throw new Error("Derivation failed");
            });

            const res = await request(app).get(`/api/trades?eoa=${VALID_EOA}`);

            expect(res.status).toBe(500);
            expect(res.body.code).toBe("API_UNAVAILABLE");
            expect(res.body.error).toContain("Derivation failed");
            expect(res.body.requestId).toBeDefined();
        });
    });
});
