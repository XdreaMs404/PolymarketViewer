import { useMutation } from '@tanstack/react-query';
import type { TradesResponse, ErrorResponse } from '@packages/shared';

const API_BASE_URL = 'http://localhost:3000'; // In a real app this would be an env var

async function fetchTrades(eoa: string): Promise<TradesResponse> {
    const response = await fetch(`${API_BASE_URL}/api/trades?eoa=${eoa}`);

    if (!response.ok) {
        const errorData = await response.json();
        throw errorData; // expected to be ErrorResponse
    }

    return response.json();
}

/**
 * Hook to search for trades associated with an EOA
 * Uses useMutation as this is an explicit user action (search)
 */
export function useTrades() {
    return useMutation<TradesResponse, ErrorResponse, string>({
        mutationFn: fetchTrades,
    });
}
