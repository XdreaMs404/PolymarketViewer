import { useState, useEffect } from 'react';
import { isAddress, getAddress } from 'viem';

export type ValidationState = 'idle' | 'valid' | 'invalid';

export interface UseAddressValidationResult {
    state: ValidationState;
    normalized: string | null;
    error: string | null;
}

export function useAddressValidation(input: string): UseAddressValidationResult {
    const [state, setState] = useState<ValidationState>('idle');
    const [normalized, setNormalized] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // Reset to idle if input is empty
        if (!input || input.length === 0) {
            setState('idle');
            setNormalized(null);
            setError(null);
            return;
        }

        // Quick regex check: must be 0x + 40 hex characters
        const regex = /^0x[a-fA-F0-9]{40}$/;
        if (!regex.test(input)) {
            setState('invalid');
            setError('Invalid Ethereum address format');
            setNormalized(null);
            return;
        }

        // Use viem for full validation and checksum normalization
        // IMPORTANT: Use strict: false to accept addresses regardless of checksum case
        // getAddress will then normalize to proper EIP-55 checksum
        try {
            if (isAddress(input, { strict: false })) {
                const checksummed = getAddress(input);
                setState('valid');
                setNormalized(checksummed);
                setError(null);
            } else {
                setState('invalid');
                setError('Invalid Ethereum address format');
                setNormalized(null);
            }
        } catch {
            setState('invalid');
            setError('Invalid Ethereum address format');
            setNormalized(null);
        }
    }, [input]);

    return { state, normalized, error };
}

