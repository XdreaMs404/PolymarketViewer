import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { EmptyState } from '../EmptyState';

const mockSafe = '0x742d35Cc6634C0532925a3b844Bc9e7595f5c3f2';
const mockMagic = '0x1234567890abcdef1234567890abcdef12345678';

describe('EmptyState', () => {
    it('should render empty state container with testid', () => {
        render(<EmptyState safeProxy={mockSafe} magicProxy={mockMagic} />);
        expect(screen.getByTestId('empty-state')).toBeInTheDocument();
    });

    it('should display "No trading activity found" message', () => {
        render(<EmptyState safeProxy={mockSafe} magicProxy={mockMagic} />);
        expect(screen.getByText('No trading activity found')).toBeInTheDocument();
    });

    it('should display checked proxies detail with truncated addresses', () => {
        render(<EmptyState safeProxy={mockSafe} magicProxy={mockMagic} />);
        // UI_STATES.empty.detail formats as "Checked Safe: 0x742d35Cc...5c3f2 | Magic: 0x123456...345678"
        // The detail paragraph contains both "Checked Safe:" and "| Magic:" in one element
        const detailText = screen.getByText(/Checked Safe:.*\|.*Magic:/i);
        expect(detailText).toBeInTheDocument();
    });

    it('should render Verify Safe link to PolygonScan', () => {
        render(<EmptyState safeProxy={mockSafe} magicProxy={mockMagic} />);
        const safeLink = screen.getByRole('link', { name: /Verify Safe/i });

        expect(safeLink).toHaveAttribute(
            'href',
            `https://polygonscan.com/address/${mockSafe}`
        );
        expect(safeLink).toHaveAttribute('target', '_blank');
        expect(safeLink).toHaveAttribute('rel', 'noopener noreferrer');
    });

    it('should render Verify Magic link to PolygonScan', () => {
        render(<EmptyState safeProxy={mockSafe} magicProxy={mockMagic} />);
        const magicLink = screen.getByRole('link', { name: /Verify Magic/i });

        expect(magicLink).toHaveAttribute(
            'href',
            `https://polygonscan.com/address/${mockMagic}`
        );
        expect(magicLink).toHaveAttribute('target', '_blank');
        expect(magicLink).toHaveAttribute('rel', 'noopener noreferrer');
    });

    it('should render CheckCircle icon (green success indicator)', () => {
        const { container } = render(
            <EmptyState safeProxy={mockSafe} magicProxy={mockMagic} />
        );
        // Lucide icons are rendered as SVGs
        const svgIcons = container.querySelectorAll('svg');
        expect(svgIcons.length).toBeGreaterThanOrEqual(1);
        // The CheckCircle should have green text color
        const checkCircle = container.querySelector('.text-green-500');
        expect(checkCircle).toBeInTheDocument();
    });

    it('should render two external links (Safe and Magic)', () => {
        render(<EmptyState safeProxy={mockSafe} magicProxy={mockMagic} />);
        const links = screen.getAllByRole('link');
        expect(links).toHaveLength(2);
    });
});
