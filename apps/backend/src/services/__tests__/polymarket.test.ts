// apps/backend/src/services/__tests__/polymarket.test.ts
// Unit tests for Polymarket API service

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { fetchActivity, PolymarketApiError } from "../polymarket.js";

// Mock global fetch
const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

describe("fetchActivity", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        mockFetch.mockReset();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    const VALID_PROXY = "0x006cc834Cc092684F1B56626E23BEdB3835c16ea";

    describe("AC1: Successful API calls", () => {
        it("should return trades array on success", async () => {
            const mockTrades = [
                {
                    timestamp: 1769294106,
                    title: "Test Market",
                    side: "BUY",
                    price: 0.65,
                    size: 100,
                    transactionHash:
                        "0xea259a33a079ffc18ee75e447c70c280d349858e62beb32b4395bad8ab786849",
                    proxyWallet: VALID_PROXY,
                },
            ];

            mockFetch.mockResolvedValue({
                ok: true,
                json: () => Promise.resolve(mockTrades),
            });

            const result = await fetchActivity(VALID_PROXY);
            expect(result).toHaveLength(1);
            expect(result[0].title).toBe("Test Market");
            expect(result[0].side).toBe("BUY");
        });

        it("should return trades with all required fields validated", async () => {
            const mockTrades = [
                {
                    timestamp: 1769294106,
                    title: "Arkansas-Pine Bluff Golden Lions vs. Southern Jaguars",
                    side: "SELL",
                    price: 0.77,
                    size: 5,
                    transactionHash:
                        "0xea259a33a079ffc18ee75e447c70c280d349858e62beb32b4395bad8ab786849",
                    proxyWallet: VALID_PROXY,
                    slug: "cbb-arpb-south-2026-01-24",
                    outcome: "Southern Jaguars",
                    pseudonym: "Bleak-Lava",
                },
            ];

            mockFetch.mockResolvedValue({
                ok: true,
                json: () => Promise.resolve(mockTrades),
            });

            const result = await fetchActivity(VALID_PROXY);
            expect(result).toHaveLength(1);
            expect(result[0]).toMatchObject({
                timestamp: 1769294106,
                title: "Arkansas-Pine Bluff Golden Lions vs. Southern Jaguars",
                side: "SELL",
                price: 0.77,
                size: 5,
            });
        });
    });

    describe("AC5: Empty results", () => {
        it("should return empty array when no trades", async () => {
            mockFetch.mockResolvedValue({
                ok: true,
                json: () => Promise.resolve([]),
            });

            const result = await fetchActivity(VALID_PROXY);
            expect(result).toEqual([]);
        });

        it("should not throw error for empty results", async () => {
            mockFetch.mockResolvedValue({
                ok: true,
                json: () => Promise.resolve([]),
            });

            await expect(fetchActivity(VALID_PROXY)).resolves.toEqual([]);
        });
    });

    describe("AC2: Timeout handling", () => {
        it("should throw UPSTREAM_TIMEOUT after 10s", async () => {
            // Create a promise that never resolves to simulate a hanging request
            mockFetch.mockImplementation(
                (_url: string, options: { signal: AbortSignal }) => {
                    return new Promise((_, reject) => {
                        options.signal.addEventListener("abort", () => {
                            const error = new Error("The operation was aborted");
                            error.name = "AbortError";
                            reject(error);
                        });
                    });
                }
            );

            const promise = fetchActivity(VALID_PROXY);
            vi.advanceTimersByTime(10001);

            await expect(promise).rejects.toThrow(PolymarketApiError);
            await expect(promise).rejects.toMatchObject({
                code: "UPSTREAM_TIMEOUT",
            });
        });

        it("should include clear timeout message", async () => {
            mockFetch.mockImplementation(
                (_url: string, options: { signal: AbortSignal }) => {
                    return new Promise((_, reject) => {
                        options.signal.addEventListener("abort", () => {
                            const error = new Error("The operation was aborted");
                            error.name = "AbortError";
                            reject(error);
                        });
                    });
                }
            );

            const promise = fetchActivity(VALID_PROXY);
            vi.advanceTimersByTime(10001);

            await expect(promise).rejects.toThrow("Polymarket API request timed out");
        });
    });

    describe("AC3: Rate limit handling", () => {
        it("should throw RATE_LIMITED on 429 with Retry-After", async () => {
            mockFetch.mockResolvedValue({
                ok: false,
                status: 429,
                headers: new Headers({ "Retry-After": "60" }),
            });

            await expect(fetchActivity(VALID_PROXY)).rejects.toMatchObject({
                code: "RATE_LIMITED",
                retryAfter: "60",
            });
        });

        it("should throw RATE_LIMITED on 429 without Retry-After", async () => {
            mockFetch.mockResolvedValue({
                ok: false,
                status: 429,
                headers: new Headers(),
            });

            await expect(fetchActivity(VALID_PROXY)).rejects.toMatchObject({
                code: "RATE_LIMITED",
            });
        });

        it("should include clear rate limit message", async () => {
            mockFetch.mockResolvedValue({
                ok: false,
                status: 429,
                headers: new Headers(),
            });

            await expect(fetchActivity(VALID_PROXY)).rejects.toThrow(
                "Rate limit exceeded, please retry later"
            );
        });
    });

    describe("AC4: API unavailability", () => {
        it("should throw API_UNAVAILABLE on 500 error", async () => {
            mockFetch.mockResolvedValue({
                ok: false,
                status: 500,
                headers: new Headers(),
            });

            await expect(fetchActivity(VALID_PROXY)).rejects.toMatchObject({
                code: "API_UNAVAILABLE",
            });
        });

        it("should throw API_UNAVAILABLE on 502 error", async () => {
            mockFetch.mockResolvedValue({
                ok: false,
                status: 502,
                headers: new Headers(),
            });

            await expect(fetchActivity(VALID_PROXY)).rejects.toMatchObject({
                code: "API_UNAVAILABLE",
            });
        });

        it("should throw API_UNAVAILABLE on 503 error", async () => {
            mockFetch.mockResolvedValue({
                ok: false,
                status: 503,
                headers: new Headers(),
            });

            await expect(fetchActivity(VALID_PROXY)).rejects.toMatchObject({
                code: "API_UNAVAILABLE",
            });
        });

        it("should include HTTP status in error message for 5xx", async () => {
            mockFetch.mockResolvedValue({
                ok: false,
                status: 502,
                headers: new Headers(),
            });

            await expect(fetchActivity(VALID_PROXY)).rejects.toThrow(
                "Polymarket API unavailable (HTTP 502)"
            );
        });

        it("should throw API_UNAVAILABLE on network error", async () => {
            mockFetch.mockRejectedValue(new Error("Network connection failed"));

            await expect(fetchActivity(VALID_PROXY)).rejects.toMatchObject({
                code: "API_UNAVAILABLE",
            });
        });
    });

    describe("URL construction", () => {
        it("should construct URL with user parameter", async () => {
            mockFetch.mockResolvedValue({
                ok: true,
                json: () => Promise.resolve([]),
            });

            await fetchActivity(VALID_PROXY);

            expect(mockFetch).toHaveBeenCalledWith(
                expect.stringContaining(
                    `user=${encodeURIComponent(VALID_PROXY)}`
                ),
                expect.any(Object)
            );
        });

        it("should construct URL with type=TRADE parameter", async () => {
            mockFetch.mockResolvedValue({
                ok: true,
                json: () => Promise.resolve([]),
            });

            await fetchActivity(VALID_PROXY);

            expect(mockFetch).toHaveBeenCalledWith(
                expect.stringContaining("type=TRADE"),
                expect.any(Object)
            );
        });

        it("should construct URL with limit=200 parameter", async () => {
            mockFetch.mockResolvedValue({
                ok: true,
                json: () => Promise.resolve([]),
            });

            await fetchActivity(VALID_PROXY);

            expect(mockFetch).toHaveBeenCalledWith(
                expect.stringContaining("limit=200"),
                expect.any(Object)
            );
        });

        it("should use correct base URL", async () => {
            mockFetch.mockResolvedValue({
                ok: true,
                json: () => Promise.resolve([]),
            });

            await fetchActivity(VALID_PROXY);

            expect(mockFetch).toHaveBeenCalledWith(
                expect.stringContaining("https://data-api.polymarket.com/activity"),
                expect.any(Object)
            );
        });
    });

    describe("Request headers", () => {
        it("should include Accept: application/json header", async () => {
            mockFetch.mockResolvedValue({
                ok: true,
                json: () => Promise.resolve([]),
            });

            await fetchActivity(VALID_PROXY);

            expect(mockFetch).toHaveBeenCalledWith(
                expect.any(String),
                expect.objectContaining({
                    headers: { Accept: "application/json" },
                })
            );
        });
    });

    describe("PolymarketApiError class", () => {
        it("should have correct name property", () => {
            const error = new PolymarketApiError("Test", "API_UNAVAILABLE");
            expect(error.name).toBe("PolymarketApiError");
        });

        it("should store code property", () => {
            const error = new PolymarketApiError("Test", "RATE_LIMITED", "60");
            expect(error.code).toBe("RATE_LIMITED");
        });

        it("should store retryAfter property when provided", () => {
            const error = new PolymarketApiError("Test", "RATE_LIMITED", "120");
            expect(error.retryAfter).toBe("120");
        });

        it("should have undefined retryAfter when not provided", () => {
            const error = new PolymarketApiError("Test", "API_UNAVAILABLE");
            expect(error.retryAfter).toBeUndefined();
        });
    });
});
