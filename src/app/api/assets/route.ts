import { NextRequest, NextResponse } from 'next/server';
import { AssetStorage } from '@/lib/storage';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const companyId = searchParams.get('companyId');

        // Get assets filtered by company ID if provided
        const assets = AssetStorage.getAssetsByCompany(companyId || undefined);

        return NextResponse.json({
            success: true,
            data: assets,
            count: assets.length,
            companyId: companyId || 'all'
        });

    } catch (error) {
        console.error('Get assets error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
} 