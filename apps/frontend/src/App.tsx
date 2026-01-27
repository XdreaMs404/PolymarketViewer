import { useState, useEffect } from 'react';
import { AddressInput } from '@/components/AddressInput';
import { useAddressValidation } from '@/hooks/useAddressValidation';
import { useTrades } from '@/hooks/useTrades';
import { getEoaFromUrl, setEoaInUrl } from '@/hooks/useSearchParam';
import { LoadingState } from '@/components/LoadingState';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { TradeList } from '@/components/TradeList';
import { MetadataHeader } from '@/components/MetadataHeader';
import { AddressBadge } from '@/components/AddressBadge';
import { Separator } from '@/components/ui/separator';
import { isAddress, getAddress } from 'viem';

function App() {
    const [inputValue, setInputValue] = useState('');
    const { state, normalized, error: validationError } = useAddressValidation(inputValue);

    // Mutation hook for fetching trades
    const {
        mutate: searchTrades,
        data,
        isPending,
        isError,
        error: apiError,
        reset
    } = useTrades();

    // AC2: On mount, read EOA from URL and trigger search if valid
    useEffect(() => {
        const urlEoa = getEoaFromUrl();
        if (urlEoa) {
            setInputValue(urlEoa);

            // Only auto-search if valid EOA format
            if (isAddress(urlEoa, { strict: false })) {
                const checksummed = getAddress(urlEoa);
                searchTrades(checksummed);
            }
            // If invalid, the validation hook will show error automatically (AC6)
        }
    }, []); // Empty deps = run once on mount

    // Handle browser back/forward navigation
    useEffect(() => {
        const handlePopState = () => {
            const urlEoa = getEoaFromUrl();
            // Reset current state first
            reset();

            if (urlEoa) {
                setInputValue(urlEoa);
                if (isAddress(urlEoa, { strict: false })) {
                    const checksummed = getAddress(urlEoa);
                    searchTrades(checksummed);
                }
            } else {
                setInputValue('');
            }
        };

        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []); // Only register once

    const handleSubmit = (normalizedAddress: string) => {
        searchTrades(normalizedAddress);
        // AC1: Update URL after successful search initiation
        setEoaInUrl(normalizedAddress);
    };

    const handleRetry = () => {
        if (normalized) {
            searchTrades(normalized);
        }
    };

    const handleInputChange = (val: string) => {
        setInputValue(val);
        if (isError || data) reset(); // Reset view on new input

        // AC4: Clear URL when input is emptied
        if (val === '') {
            setEoaInUrl(null);
        }
    };

    // Render Content Logic based on AC5 mapping
    const renderContent = () => {
        // 1. Loading State
        if (isPending) {
            return <LoadingState />;
        }

        // 2. Error State
        if (isError && apiError) {
            return (
                <ErrorState
                    errorCode={apiError.code}
                    onRetry={handleRetry}
                />
            );
        }

        // 3. Success State (Data received)
        if (data) {
            // 3a. Empty State
            if (data.trades.length === 0) {
                return (
                    <EmptyState
                        safeProxy={data.derived.safe}
                        magicProxy={data.derived.magic}
                    />
                );
            }

            // 3b. Data Display State
            if (data.trades.length > 0) {
                // Ensure we have a valid proxy type and address for the header
                const proxyType = data.selectedProxyType || 'safe';
                const proxyAddress = data.selectedProxyAddress || data.derived.safe;

                return (
                    <div className="space-y-6">
                        {/* Summary Header */}
                        <div className="bg-zinc-900/50 rounded-xl p-6 border border-zinc-800">
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                                <MetadataHeader
                                    tradeCount={data.trades.length}
                                    proxyType={proxyType}
                                    selectionReason={data.selectedReason}
                                />
                                <AddressBadge
                                    address={proxyAddress}
                                    label={proxyType === 'direct' ? 'Proxy Wallet' : proxyType === 'safe' ? 'Safe Proxy' : 'Magic Proxy'}
                                />
                            </div>
                            <Separator className="bg-zinc-800 my-4" />

                            {/* Scrollable Trade List */}
                            <div className="max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                                <TradeList trades={data.trades} />
                            </div>
                        </div>
                    </div>
                );
            }
        }

        // 4. Idle State - nothing to show below input
        return null;
    };

    return (
        <main className="dark min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center py-12 px-4 selection:bg-blue-500/30">
            <div className="w-full max-w-3xl space-y-8">
                {/* Header & Input Section */}
                <div className="text-center space-y-6 mb-12">
                    <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent">
                        Polymarket Trade Viewer
                    </h1>

                    <div className="max-w-xl mx-auto">
                        <AddressInput
                            value={inputValue}
                            onChange={handleInputChange}
                            onSubmit={handleSubmit}
                            state={state}
                            error={validationError}
                            normalizedAddress={normalized}
                            disabled={isPending}
                        />
                        {/* Helper text only in idle/valid state */}
                        {!isPending && !data && !isError && state === 'valid' && normalized && (
                            <p className="mt-3 text-sm text-zinc-500 font-mono animate-in fade-in slide-in-from-top-1">
                                Ready to search: {normalized.slice(0, 6)}...{normalized.slice(-4)}
                            </p>
                        )}
                    </div>
                </div>

                {/* Main Content Area (Loading, Error, Empty, or Results) */}
                <div className="animate-in fade-in zoom-in-95 duration-300">
                    {renderContent()}
                </div>
            </div>
        </main>
    );
}

export default App;

