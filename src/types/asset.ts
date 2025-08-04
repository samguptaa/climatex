// Generic asset type that can hold any data
export type Asset = Record<string, unknown>;

export type AssetUploadRequest = {
    companyId: string;
    assetFile: File;
};

export type AssetResponse = {
    success: boolean;
    data?: Asset[];
    error?: string;
};

export type UploadResponse = {
    success: boolean;
    message?: string;
    error?: string;
    data?: {
        companyId: string;
        assetCount: number;
        invalidCount: number;
        columns?: string[];
    };
}; 