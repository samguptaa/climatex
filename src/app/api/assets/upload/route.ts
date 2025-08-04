import { NextRequest, NextResponse } from 'next/server';
import { Asset } from '@/types/asset';
import { AssetStorage } from '@/lib/storage';

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();

        // Extract form fields
        const companyId = formData.get('companyId') as string;
        const assetFile = formData.get('assetFile') as File;

        // Validate required fields
        if (!companyId) {
            return NextResponse.json(
                { success: false, error: 'Company ID is required' },
                { status: 400 }
            );
        }

        if (!assetFile) {
            return NextResponse.json(
                { success: false, error: 'Asset file is required' },
                { status: 400 }
            );
        }

        // Validate file type
        const fileName = assetFile.name.toLowerCase();

        if (!fileName.endsWith('.json') && !fileName.endsWith('.csv')) {
            return NextResponse.json(
                { success: false, error: 'File must be JSON or CSV format' },
                { status: 400 }
            );
        }

        // Read and parse the file
        const fileContent = await assetFile.text();
        let assets: Asset[] = [];
        let columns: string[] = [];

        try {
            if (fileName.endsWith('.json')) {
                // Parse JSON file
                const jsonData = JSON.parse(fileContent);

                // Handle both array and object with assets property
                if (Array.isArray(jsonData)) {
                    assets = jsonData;
                } else if (jsonData.assets && Array.isArray(jsonData.assets)) {
                    assets = jsonData.assets;
                } else if (typeof jsonData === 'object') {
                    // Handle single object by wrapping it in an array
                    assets = [jsonData];
                } else {
                    throw new Error('Invalid JSON structure - expected array, object, or object with assets property');
                }
            } else if (fileName.endsWith('.csv')) {
                // Parse CSV file
                const Papa = await import('papaparse');
                const result = Papa.default.parse(fileContent, {
                    header: true,
                    skipEmptyLines: true,
                });

                if (result.errors.length > 0) {
                    throw new Error(`CSV parsing errors: ${result.errors.map((e: { message: string }) => e.message).join(', ')}`);
                }

                assets = result.data.map((row: unknown) => {
                    const typedRow = row as Record<string, string>;
                    return typedRow;
                });
            }

            // Basic validation - ensure we have at least one asset
            if (assets.length === 0) {
                return NextResponse.json(
                    { success: false, error: 'No data found in file' },
                    { status: 400 }
                );
            }

            // Filter out empty objects and get column names
            const validAssets = assets.filter(asset =>
                asset && typeof asset === 'object' && Object.keys(asset).length > 0
            );

            if (validAssets.length === 0) {
                return NextResponse.json(
                    { success: false, error: 'No valid data found in file' },
                    { status: 400 }
                );
            }

            // Extract column names from the first valid asset
            if (validAssets.length > 0) {
                columns = Object.keys(validAssets[0]).sort();
            }

            // Store assets in memory
            AssetStorage.storeAssets(companyId, validAssets);

            return NextResponse.json({
                success: true,
                message: `Successfully uploaded ${validAssets.length} records for company ${companyId}`,
                data: {
                    companyId,
                    assetCount: validAssets.length,
                    invalidCount: assets.length - validAssets.length,
                    columns
                }
            });

        } catch (parseError) {
            return NextResponse.json(
                {
                    success: false,
                    error: `File parsing failed: ${parseError instanceof Error ? parseError.message : 'Unknown error'}`
                },
                { status: 400 }
            );
        }

    } catch (error) {
        console.error('Upload error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
} 