// apps/backend/src/config.ts
// Centralized configuration for the backend service

export const config = {
    /** Server port for Express */
    PORT: Number(process.env.PORT) || 3001,

    /** Polymarket Data API base URL */
    POLYMARKET_API_BASE_URL:
        process.env.POLYMARKET_API_BASE_URL || "https://data-api.polymarket.com",

    /** Maximum number of trades to fetch per request */
    REQUEST_LIMIT: 200,

    /** Request timeout in milliseconds (10 seconds) */
    REQUEST_TIMEOUT_MS: 10000,

    /** Frontend URL for CORS */
    FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:5173",
} as const;
