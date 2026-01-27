/**
 * Custom hook for URL search parameter sync
 * Uses native browser APIs (no React Router dependency)
 * 
 * @module hooks/useSearchParam
 */

/**
 * Get EOA from URL query parameter
 * @returns The EOA address from URL, null if not present, or empty string if parameter exists but is empty
 */
export function getEoaFromUrl(): string | null {
    const params = new URLSearchParams(window.location.search);
    return params.get('eoa');
}

/**
 * Set EOA in URL query parameter
 * Uses pushState to avoid page reload (SPA navigation)
 * Only updates if URL would actually change (avoids duplicate history entries)
 * 
 * @param eoa - The EOA address to set in URL, or null to remove the parameter
 */
export function setEoaInUrl(eoa: string | null): void {
    const url = new URL(window.location.href);

    if (eoa) {
        url.searchParams.set('eoa', eoa);
    } else {
        url.searchParams.delete('eoa');
    }

    // Avoid duplicate history entries
    if (url.href !== window.location.href) {
        window.history.pushState({}, '', url.href);
    }
}
