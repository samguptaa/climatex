import { Asset } from '@/types/asset';

// Extended asset type that includes company ID
export type AssetWithCompany = Asset & { companyId: string };

// In-memory storage for assets organized by company ID
const assetStorage: Record<string, AssetWithCompany[]> = {};

export class AssetStorage {
    // Store assets for a specific company (overwrites existing data)
    static storeAssets(companyId: string, assets: Asset[]): void {
        // Add company ID to each asset
        const assetsWithCompany: AssetWithCompany[] = assets.map(asset => ({
            ...asset,
            companyId
        }));
        assetStorage[companyId] = assetsWithCompany;
    }

    // Get assets for a specific company
    static getAssets(companyId: string): AssetWithCompany[] {
        return assetStorage[companyId] || [];
    }

    // Get all assets from all companies
    static getAllAssets(): AssetWithCompany[] {
        return Object.values(assetStorage).flat();
    }

    // Get assets filtered by company ID (if provided)
    static getAssetsByCompany(companyId?: string): AssetWithCompany[] {
        if (!companyId) {
            return this.getAllAssets();
        }
        return this.getAssets(companyId);
    }

    // Check if a company has assets
    static hasAssets(companyId: string): boolean {
        return assetStorage[companyId] && assetStorage[companyId].length > 0;
    }

    // Get all company IDs that have assets
    static getCompanyIds(): string[] {
        return Object.keys(assetStorage);
    }

    // Get unique column names across all assets
    static getUniqueColumns(): string[] {
        const allAssets = this.getAllAssets();
        const columnSet = new Set<string>();

        allAssets.forEach(asset => {
            Object.keys(asset).forEach(key => {
                if (key !== 'companyId') { // Exclude companyId from column list
                    columnSet.add(key);
                }
            });
        });

        return Array.from(columnSet).sort();
    }

    // Get company statistics
    static getCompanyStats(): Array<{ companyId: string; assetCount: number; columns: string[] }> {
        return Object.entries(assetStorage).map(([companyId, assets]) => {
            const columnSet = new Set<string>();
            assets.forEach(asset => {
                Object.keys(asset).forEach(key => {
                    if (key !== 'companyId') {
                        columnSet.add(key);
                    }
                });
            });

            return {
                companyId,
                assetCount: assets.length,
                columns: Array.from(columnSet).sort()
            };
        });
    }

    // Clear all assets (useful for testing)
    static clearAll(): void {
        Object.keys(assetStorage).forEach(key => delete assetStorage[key]);
    }
} 