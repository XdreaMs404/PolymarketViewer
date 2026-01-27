import { useRef, useEffect, KeyboardEvent } from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { ValidationState } from '@/hooks/useAddressValidation';

interface AddressInputProps {
    value: string;
    onChange: (value: string) => void;
    onSubmit?: (normalizedAddress: string) => void;
    state: ValidationState;
    error: string | null;
    normalizedAddress?: string | null;
    disabled?: boolean;
}

export function AddressInput({
    value,
    onChange,
    onSubmit,
    state,
    error,
    normalizedAddress,
    disabled
}: AddressInputProps) {
    const inputRef = useRef<HTMLInputElement>(null);

    // Autofocus on mount (AC1)
    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    // Conditional border styles based on validation state (AC2, AC3)
    const borderClass = {
        idle: 'border-zinc-700',
        valid: 'border-green-500 focus-visible:border-green-500 focus-visible:ring-green-500/50',
        invalid: 'border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/50',
    }[state];

    // Handle Enter key to submit
    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && state === 'valid' && normalizedAddress && onSubmit) {
            onSubmit(normalizedAddress);
        }
    };

    return (
        <div className="w-full max-w-xl">
            <Input
                ref={inputRef}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Enter Ethereum address (0x...)"
                className={cn(
                    'h-12 text-lg bg-zinc-900 font-mono',
                    borderClass
                )}
                style={{ fontFamily: 'JetBrains Mono, monospace' }}
                aria-invalid={state === 'invalid'}
                aria-describedby={state === 'invalid' ? 'address-error' : undefined}
                disabled={disabled}
            />
            {state === 'invalid' && error && (
                <p
                    id="address-error"
                    className="mt-2 text-sm text-red-400"
                    role="alert"
                >
                    {error}
                </p>
            )}
        </div>
    );
}
