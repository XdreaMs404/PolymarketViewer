/**
 * Safe Proxy Derivation Service
 * 
 * Dérive l'adresse du Safe Wallet Polymarket à partir d'une EOA.
 * Utilise le SDK officiel @polymarket/builder-relayer-client.
 */

import { deriveSafe } from "@polymarket/builder-relayer-client/dist/builder/derive.js";
import { getContractConfig } from "@polymarket/builder-relayer-client/dist/config/index.js";
import { getAddress } from "viem";

/** Polygon Mainnet Chain ID */
const CHAIN_ID = 137;

/**
 * Dérive l'adresse du Safe Wallet Polymarket à partir d'une EOA
 * 
 * @param eoaAddress - L'adresse EOA de l'utilisateur (MetaMask)
 * @returns L'adresse du Safe proxy sur Polygon (checksummed)
 * @throws Error si l'adresse EOA est invalide
 * 
 * @example
 * ```typescript
 * const safe = derivePolymarketSafe("0x742d35Cc6634C0532925a3b844Bc9e7595f5c3f2");
 * ```
 */
export function derivePolymarketSafe(eoaAddress: string): string {
    // Normaliser l'EOA (viem.getAddress() valide et checksum)
    const normalizedEoa = getAddress(eoaAddress);

    // Récupérer la config pour Polygon
    const config = getContractConfig(CHAIN_ID);

    // Dériver l'adresse Safe
    const safeAddress = deriveSafe(normalizedEoa, config.SafeContracts.SafeFactory);

    // S'assurer que l'adresse retournée est checksummed
    return getAddress(safeAddress);
}
