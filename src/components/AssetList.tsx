'use client';

import React, { useState, useEffect } from 'react';
import { AssetWithCompany } from '@/lib/storage';

interface AssetListProps {
    refreshTrigger: number;
}

export default function AssetList({ refreshTrigger }: AssetListProps) {
    const [assets, setAssets] = useState<AssetWithCompany[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filterCompanyId, setFilterCompanyId] = useState('');
    const [availableCompanies, setAvailableCompanies] = useState<string[]>([]);
    const [columns, setColumns] = useState<string[]>([]);


    const fetchAssets = async (companyId?: string) => {
        setLoading(true);
        setError(null);

        try {
            const url = companyId
                ? `/api/assets?companyId=${encodeURIComponent(companyId)}`
                : '/api/assets';

            const response = await fetch(url);
            const result = await response.json();

            if (result.success) {
                setAssets(result.data);

                // Extract unique columns from all assets (excluding companyId if filtering by company)
                if (result.data && result.data.length > 0) {
                    const columnSet = new Set<string>();
                    result.data.forEach((asset: AssetWithCompany) => {
                        Object.keys(asset).forEach(key => {
                            // Show company column only when viewing all companies
                            if (key !== 'companyId' || !companyId) {
                                columnSet.add(key);
                            }
                        });
                    });
                    setColumns(Array.from(columnSet).sort());
                }
            } else {
                setError(result.error || 'Failed to fetch data');
            }
        } catch {
            setError('Failed to fetch data');
        } finally {
            setLoading(false);
        }
    };

    const fetchAvailableCompanies = async () => {
        try {
            const response = await fetch('/api/assets');
            const result = await response.json();

            if (result.success) {
                // Extract unique company IDs from assets
                const companies = new Set<string>();
                result.data.forEach((asset: AssetWithCompany) => {
                    if (asset.companyId) {
                        companies.add(asset.companyId);
                    }
                });
                setAvailableCompanies(Array.from(companies).sort());
            }
        } catch {
            console.error('Failed to fetch available companies');
        }
    };

    useEffect(() => {
        fetchAssets(filterCompanyId);
        fetchAvailableCompanies();
    }, [refreshTrigger, filterCompanyId]);

    const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setFilterCompanyId(e.target.value);
    };

    const clearFilter = () => {
        setFilterCompanyId('');
    };

    const renderCellValue = (value: unknown): string => {
        if (value === null || value === undefined) {
            return '-';
        }
        if (typeof value === 'object') {
            return JSON.stringify(value);
        }
        return String(value);
    };

    const isCoordinateColumn = (columnName: string): boolean => {
        const coordKeywords = ['lat', 'latitude', 'lng', 'longitude', 'lon'];
        return coordKeywords.some(keyword =>
            columnName.toLowerCase().includes(keyword)
        );
    };

    const renderCoordinateLink = (value: unknown, columnName: string, asset: AssetWithCompany): React.ReactElement | string => {
        if (!isCoordinateColumn(columnName) || typeof value !== 'number') {
            return renderCellValue(value);
        }

        // Try to find the other coordinate
        const isLat = columnName.toLowerCase().includes('lat');
        const otherCoordKey = isLat ?
            Object.keys(asset).find(key => key.toLowerCase().includes('lng') || key.toLowerCase().includes('longitude') || key.toLowerCase().includes('lon')) :
            Object.keys(asset).find(key => key.toLowerCase().includes('lat') || key.toLowerCase().includes('latitude'));

        if (otherCoordKey && typeof asset[otherCoordKey] === 'number') {
            const lat = isLat ? value : asset[otherCoordKey];
            const lng = isLat ? asset[otherCoordKey] : value;

            return (
                <a
                    href={`https://www.google.com/maps?q=${lat},${lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800 underline"
                >
                    {renderCellValue(value)}
                </a>
            );
        }

        return renderCellValue(value);
    };

    const getDisplayColumns = () => {
        if (filterCompanyId) {
            // When filtering by company, don't show the company column
            return columns.filter(col => col !== 'companyId');
        }
        return columns;
    };

    if (loading) {
        return (
            <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <span className="ml-2 text-gray-600">Loading data...</span>
                </div>
            </div>
        );
    }

    const displayColumns = getDisplayColumns();

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Data Records</h2>
                <div className="flex items-center space-x-2">
                    <select
                        value={filterCompanyId}
                        onChange={handleFilterChange}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                    >
                        <option value="">All Companies</option>
                        {availableCompanies.map(companyId => (
                            <option key={companyId} value={companyId}>
                                {companyId}
                            </option>
                        ))}
                    </select>
                    {filterCompanyId && (
                        <button
                            onClick={clearFilter}
                            className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800"
                        >
                            Clear
                        </button>
                    )}
                </div>
            </div>

            {error && (
                <div className="bg-red-50 text-red-700 p-3 rounded-md border border-red-200 mb-4">
                    {error}
                </div>
            )}

            {assets.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                    {filterCompanyId
                        ? `No data found for company "${filterCompanyId}"`
                        : 'No data found. Upload some files to get started.'
                    }
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                {displayColumns.map(column => (
                                    <th key={column} className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                                        {column}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {assets.map((asset, index) => (
                                <tr key={index} className="hover:bg-gray-50">
                                    {displayColumns.map(column => (
                                        <td key={column} className="px-6 py-4 whitespace-nowrap text-sm text-black">
                                            {renderCoordinateLink(asset[column], column, asset)}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <div className="mt-4 text-sm text-gray-500">
                Showing {assets.length} record{assets.length !== 1 ? 's' : ''}
                {filterCompanyId && ` for company "${filterCompanyId}"`}
                {displayColumns.length > 0 && ` with ${displayColumns.length} column${displayColumns.length !== 1 ? 's' : ''}`}
                {availableCompanies.length > 0 && ` from ${availableCompanies.length} compan${availableCompanies.length !== 1 ? 'ies' : 'y'}`}
            </div>
        </div>
    );
} 