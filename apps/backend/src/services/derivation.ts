/**
 * Proxy Derivation Service
 * 
 * Dérive les adresses des proxy wallets Polymarket (Safe et Magic) à partir d'une EOA.
 * - Safe: Utilise le SDK officiel @polymarket/builder-relayer-client
 * - Magic: Utilise CREATE2 natif avec viem
 */

import { deriveSafe } from "@polymarket/builder-relayer-client/dist/builder/derive.js"; // Note: Deep import required as not exported from root
import { getContractConfig } from "@polymarket/builder-relayer-client/dist/config/index.js"; // Note: Deep import required as not exported from root
import {
    getAddress,
    keccak256,
    getCreate2Address,
    encodePacked,
    type Address,
    type Hex
} from "viem";

/** Polygon Mainnet Chain ID */
const CHAIN_ID = 137;

/** Configuration interface for Magic Proxy settings */
interface MagicProxyConfig {
    factory: Address;
    initCodeHash: Hex;
}

/** 
 * Configuration map for Magic Proxy constants by Chain ID.
 * Currently only Polygon Mainnet is supported.
 */
const MAGIC_PROXY_CONFIG: Record<number, MagicProxyConfig> = {
    [137]: { // Polygon Mainnet
        factory: "0xaB45c5A4B0c941a2F231C04C3f49182e1A254052",
        initCodeHash: "0xd21df8dc65880a8606f09fe0ce3df9b8869287ab0b058be05aa9e8af6330a00b"
    }
};

/**
 * Dérive l'adresse du Safe Wallet Polymarket à partir d'une EOA
 * 
 * @param eoaAddress - L'adresse EOA de l'utilisateur (MetaMask)
 * @returns L'adresse du Safe proxy sur Polygon (checksummed)
 * @throws Error si l'adresse EOA est invalide ou si la dérivation échoue
 * 
 * @example
 * ```typescript
 * const safe = derivePolymarketSafe("0x742d35Cc6634C0532925a3b844Bc9e7595f5c3f2");
 * ```
 */
export function derivePolymarketSafe(eoaAddress: string): string {
    try {
        // Normaliser l'EOA (viem.getAddress() valide et checksum)
        const normalizedEoa = getAddress(eoaAddress);

        // Récupérer la config pour Polygon
        // Note: getContractConfig throws internally if chain NOT supported (e.g. not 137/80001)
        const config = getContractConfig(CHAIN_ID);

        // Dériver l'adresse Safe
        const safeAddress = deriveSafe(normalizedEoa, config.SafeContracts.SafeFactory);

        // S'assurer que l'adresse retournée est checksummed
        return getAddress(safeAddress);
    } catch (error) {
        if (error instanceof Error) {
            throw new Error(`Failed to derive Safe address: ${error.message}`);
        }
        throw new Error('Failed to derive Safe address: Unknown error');
    }
}

/**
 * Dérive l'adresse du Magic Proxy Wallet à partir d'une EOA
 * 
 * Utilise CREATE2 pour calculer l'adresse de façon déterministe.
 * Formule: proxyAddress = keccak256(0xff ++ PROXY_FACTORY ++ salt ++ PROXY_INIT_CODE_HASH)[12:]
 * Où: salt = keccak256(abi.encodePacked(eoaAddress))
 * 
 * @param eoaAddress - L'adresse EOA de l'utilisateur (MagicLink)
 * @returns L'adresse du proxy wallet sur Polygon (checksummed)
 * @throws Error si l'adresse EOA est invalide ou si la configuration manqe pour la chaine
 * 
 * @example
 * ```typescript
 * const magic = derivePolymarketMagic("0x742d35Cc6634C0532925a3b844Bc9e7595f5c3f2");
 * ```
 */
export function derivePolymarketMagic(eoaAddress: string): string {
    try {
        // Validation configuration
        const config = MAGIC_PROXY_CONFIG[CHAIN_ID];
        if (!config) {
            throw new Error(`Magic Proxy derivation not supported for Chain ID ${CHAIN_ID}`);
        }

        // Normaliser l'EOA (viem.getAddress() valide et checksum)
        const normalizedEoa = getAddress(eoaAddress);

        // Le salt est le keccak256 de l'adresse EOA encodée packed
        const salt = keccak256(encodePacked(["address"], [normalizedEoa as Address]));

        // Calculer l'adresse via CREATE2
        const proxyAddress = getCreate2Address({
            bytecodeHash: config.initCodeHash,
            from: config.factory,
            salt: salt,
        });

        // S'assurer que l'adresse retournée est checksummed
        return getAddress(proxyAddress);
    } catch (error) {
        if (error instanceof Error) {
            throw new Error(`Failed to derive Magic Proxy address: ${error.message}`);
        }
        throw new Error('Failed to derive Magic Proxy address: Unknown error');
    }
}
