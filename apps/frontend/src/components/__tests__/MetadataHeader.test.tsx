import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MetadataHeader } from '../MetadataHeader';

describe('MetadataHeader', () => {
    it('should display trade count', () => {
        render(
            <MetadataHeader
                tradeCount={42}
                proxyType="safe"
                selectionReason="safe_has_trades"
            />
        );
        expect(screen.getByText('42 Trades Found')).toBeInTheDocument();
    });

    it('should display selection reason label for safe proxy', () => {
        render(
            <MetadataHeader
                tradeCount={10}
                proxyType="safe"
                selectionReason="safe_has_trades"
            />
        );
        expect(screen.getByText('• Safe proxy selected (activity found)')).toBeInTheDocument();
    });

    it('should display selection reason label for magic proxy', () => {
        render(
            <MetadataHeader
                tradeCount={5}
                proxyType="magic"
                selectionReason="magic_has_trades"
            />
        );
        expect(screen.getByText('• Magic proxy selected (activity found)')).toBeInTheDocument();
    });

    it('should display "none" reason when no trades found', () => {
        render(
            <MetadataHeader
                tradeCount={0}
                proxyType="safe"
                selectionReason="none"
            />
        );
        expect(screen.getByText('• No activity found on both proxies')).toBeInTheDocument();
    });

    it('should fallback to raw reason if unknown', () => {
        render(
            <MetadataHeader
                tradeCount={3}
                proxyType="safe"
                selectionReason="unknown_reason"
            />
        );
        // Should display the raw reason string if not in REASON_LABELS
        expect(screen.getByText('• unknown_reason')).toBeInTheDocument();
    });
});
