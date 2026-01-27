import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { getEoaFromUrl, setEoaInUrl } from '../useSearchParam';

describe('useSearchParam', () => {
    // Store original location to restore after tests
    const originalLocation = window.location;
    let pushStateSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
        // Mock window.location with a URL object
        // We need to delete and reassign because window.location is read-only
        delete (window as unknown as Record<string, unknown>).location;
        (window as unknown as Record<string, unknown>).location = {
            ...originalLocation,
            search: '',
            href: 'http://localhost:5173/',
        };

        // Mock history.pushState
        pushStateSpy = vi.spyOn(window.history, 'pushState').mockImplementation(() => { });
    });

    afterEach(() => {
        // Restore original location
        (window as unknown as Record<string, unknown>).location = originalLocation;
        vi.restoreAllMocks();
    });

    describe('getEoaFromUrl', () => {
        it('should return null when no eoa parameter is present', () => {
            // Arrange: URL without eoa parameter
            (window as unknown as Record<string, unknown>).location = {
                ...originalLocation,
                search: '',
                href: 'http://localhost:5173/',
            };

            // Act & Assert
            expect(getEoaFromUrl()).toBeNull();
        });

        it('should return eoa value when parameter is present', () => {
            // Arrange: URL with valid eoa parameter
            const testEoa = '0x742d35Cc6634C0532925a3b844Bc9e7595f5c3f2';
            (window as unknown as Record<string, unknown>).location = {
                ...originalLocation,
                search: `?eoa=${testEoa}`,
                href: `http://localhost:5173/?eoa=${testEoa}`,
            };

            // Act & Assert
            expect(getEoaFromUrl()).toBe(testEoa);
        });

        it('should return empty string for empty parameter value', () => {
            // Arrange: URL with empty eoa parameter
            (window as unknown as Record<string, unknown>).location = {
                ...originalLocation,
                search: '?eoa=',
                href: 'http://localhost:5173/?eoa=',
            };

            // Act & Assert
            expect(getEoaFromUrl()).toBe('');
        });

        it('should return eoa value when other parameters are also present', () => {
            // Arrange: URL with eoa and other parameters
            const testEoa = '0x123abc456def';
            (window as unknown as Record<string, unknown>).location = {
                ...originalLocation,
                search: `?other=val&eoa=${testEoa}&another=test`,
                href: `http://localhost:5173/?other=val&eoa=${testEoa}&another=test`,
            };

            // Act & Assert
            expect(getEoaFromUrl()).toBe(testEoa);
        });

        it('should handle lowercase eoa parameter', () => {
            // Arrange: lowercase address
            const testEoa = '0xabcdef1234567890abcdef1234567890abcdef12';
            (window as unknown as Record<string, unknown>).location = {
                ...originalLocation,
                search: `?eoa=${testEoa}`,
                href: `http://localhost:5173/?eoa=${testEoa}`,
            };

            // Act & Assert
            expect(getEoaFromUrl()).toBe(testEoa);
        });
    });

    describe('setEoaInUrl', () => {
        it('should set eoa parameter in URL via pushState', () => {
            // Arrange
            const eoa = '0x742d35Cc6634C0532925a3b844Bc9e7595f5c3f2';
            (window as unknown as Record<string, unknown>).location = {
                ...originalLocation,
                search: '',
                href: 'http://localhost:5173/',
            };

            // Act
            setEoaInUrl(eoa);

            // Assert
            expect(pushStateSpy).toHaveBeenCalledTimes(1);
            expect(pushStateSpy).toHaveBeenCalledWith(
                {},
                '',
                expect.stringContaining(`eoa=${eoa}`)
            );
        });

        it('should remove eoa parameter when null is passed', () => {
            // Arrange: Start with eoa in URL
            (window as unknown as Record<string, unknown>).location = {
                ...originalLocation,
                search: '?eoa=0x123',
                href: 'http://localhost:5173/?eoa=0x123',
            };

            // Act
            setEoaInUrl(null);

            // Assert
            expect(pushStateSpy).toHaveBeenCalledTimes(1);
            const calledUrl = pushStateSpy.mock.calls[0][2] as string;
            expect(calledUrl).not.toContain('eoa=');
            expect(calledUrl).toBe('http://localhost:5173/');
        });

        it('should not call pushState if URL is unchanged (same eoa)', () => {
            // Arrange: URL already has the same eoa
            const eoa = '0x742d35Cc6634C0532925a3b844Bc9e7595f5c3f2';
            (window as unknown as Record<string, unknown>).location = {
                ...originalLocation,
                search: `?eoa=${eoa}`,
                href: `http://localhost:5173/?eoa=${eoa}`,
            };

            // Act
            setEoaInUrl(eoa);

            // Assert: pushState should NOT be called because URL is identical
            expect(pushStateSpy).not.toHaveBeenCalled();
        });

        it('should not call pushState when clearing already empty URL', () => {
            // Arrange: URL has no eoa parameter
            (window as unknown as Record<string, unknown>).location = {
                ...originalLocation,
                search: '',
                href: 'http://localhost:5173/',
            };

            // Act
            setEoaInUrl(null);

            // Assert: pushState should NOT be called because URL already has no eoa
            expect(pushStateSpy).not.toHaveBeenCalled();
        });

        it('should preserve other query parameters when setting eoa', () => {
            // Arrange: URL with other parameters
            (window as unknown as Record<string, unknown>).location = {
                ...originalLocation,
                search: '?other=value',
                href: 'http://localhost:5173/?other=value',
            };

            // Act
            const eoa = '0xNewAddress';
            setEoaInUrl(eoa);

            // Assert
            expect(pushStateSpy).toHaveBeenCalledTimes(1);
            const calledUrl = pushStateSpy.mock.calls[0][2] as string;
            expect(calledUrl).toContain('other=value');
            expect(calledUrl).toContain(`eoa=${eoa}`);
        });

        it('should preserve other query parameters when removing eoa', () => {
            // Arrange: URL with eoa and other parameters
            (window as unknown as Record<string, unknown>).location = {
                ...originalLocation,
                search: '?other=value&eoa=0x123',
                href: 'http://localhost:5173/?other=value&eoa=0x123',
            };

            // Act
            setEoaInUrl(null);

            // Assert
            expect(pushStateSpy).toHaveBeenCalledTimes(1);
            const calledUrl = pushStateSpy.mock.calls[0][2] as string;
            expect(calledUrl).toContain('other=value');
            expect(calledUrl).not.toContain('eoa=');
        });

        it('should update existing eoa parameter with new value', () => {
            // Arrange: URL with old eoa
            const oldEoa = '0xOldAddress';
            const newEoa = '0xNewAddress';
            (window as unknown as Record<string, unknown>).location = {
                ...originalLocation,
                search: `?eoa=${oldEoa}`,
                href: `http://localhost:5173/?eoa=${oldEoa}`,
            };

            // Act
            setEoaInUrl(newEoa);

            // Assert
            expect(pushStateSpy).toHaveBeenCalledTimes(1);
            const calledUrl = pushStateSpy.mock.calls[0][2] as string;
            expect(calledUrl).toContain(`eoa=${newEoa}`);
            expect(calledUrl).not.toContain(oldEoa);
        });
    });
});
