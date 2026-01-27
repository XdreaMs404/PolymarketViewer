import { useState } from 'react';
import { AddressInput } from '@/components/AddressInput';
import { useAddressValidation } from '@/hooks/useAddressValidation';

function App() {
    const [inputValue, setInputValue] = useState('');
    const { state, normalized, error } = useAddressValidation(inputValue);

    const handleSubmit = (normalizedAddress: string) => {
        // TODO: Navigate to trades view or trigger API call
        console.log('Submitting address:', normalizedAddress);
    };

    return (
        <main className="dark min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4">
            <div className="w-full max-w-xl text-center">
                <h1 className="text-2xl font-semibold mb-8">
                    Polymarket Trade Viewer
                </h1>
                <AddressInput
                    value={inputValue}
                    onChange={setInputValue}
                    onSubmit={handleSubmit}
                    state={state}
                    error={error}
                    normalizedAddress={normalized}
                />
                {state === 'valid' && normalized && (
                    <p className="mt-4 text-sm text-zinc-400 font-mono">
                        ✓ {normalized}
                    </p>
                )}
            </div>
        </main>
    );
}

export default App;
