'use client';

import React, { useState, useEffect } from 'react';

interface UploadFormProps {
    onUploadSuccess: () => void;
}

interface FileUpload {
    id: string;
    companyId: string;
    file: File | null;
    status: 'pending' | 'uploading' | 'success' | 'error';
    message?: string;
}

export default function UploadForm({ onUploadSuccess }: UploadFormProps) {
    const [fileUploads, setFileUploads] = useState<FileUpload[]>([]);
    const [isUploading, setIsUploading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    // Add initial file upload on component mount
    useEffect(() => {
        if (fileUploads.length === 0) {
            addFileUpload();
        }
    }, [fileUploads.length]);

    const addFileUpload = () => {
        const newUpload: FileUpload = {
            id: Date.now().toString(),
            companyId: '',
            file: null,
            status: 'pending'
        };
        setFileUploads([...fileUploads, newUpload]);
    };

    const removeFileUpload = (id: string) => {
        setFileUploads(fileUploads.filter(upload => upload.id !== id));
    };

    const updateCompanyId = (id: string, companyId: string) => {
        setFileUploads(fileUploads.map(upload =>
            upload.id === id ? { ...upload, companyId } : upload
        ));
    };

    const updateFile = (id: string, file: File | null) => {
        setFileUploads(fileUploads.map(upload =>
            upload.id === id ? { ...upload, file, status: 'pending' } : upload
        ));
    };

    const handleFileChange = (id: string, selectedFile: File | null) => {
        if (selectedFile) {
            const fileName = selectedFile.name.toLowerCase();
            if (fileName.endsWith('.json') || fileName.endsWith('.csv')) {
                updateFile(id, selectedFile);
                setMessage(null);
            } else {
                setMessage({ type: 'error', text: 'Please select a JSON or CSV file' });
                updateFile(id, null);
            }
        } else {
            updateFile(id, null);
        }
    };

    const uploadSingleFile = async (upload: FileUpload): Promise<boolean> => {
        if (!upload.companyId.trim() || !upload.file) {
            return false;
        }

        try {
            const formData = new FormData();
            formData.append('companyId', upload.companyId.trim());
            formData.append('assetFile', upload.file);

            const response = await fetch('/api/assets/upload', {
                method: 'POST',
                body: formData,
            });

            const result = await response.json();

            if (result.success) {
                setFileUploads(prev => prev.map(u =>
                    u.id === upload.id
                        ? { ...u, status: 'success', message: result.message }
                        : u
                ));
                return true;
            } else {
                setFileUploads(prev => prev.map(u =>
                    u.id === upload.id
                        ? { ...u, status: 'error', message: result.error }
                        : u
                ));
                return false;
            }
        } catch {
            setFileUploads(prev => prev.map(u =>
                u.id === upload.id
                    ? { ...u, status: 'error', message: 'Upload failed' }
                    : u
            ));
            return false;
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const validUploads = fileUploads.filter(upload =>
            upload.companyId.trim() && upload.file
        );

        if (validUploads.length === 0) {
            setMessage({ type: 'error', text: 'Please add at least one file with a company ID' });
            return;
        }

        setIsUploading(true);
        setMessage(null);

        // Reset all uploads to pending status
        setFileUploads(prev => prev.map(upload => ({ ...upload, status: 'pending' })));

        let successCount = 0;
        let errorCount = 0;

        // Upload files sequentially
        for (const upload of validUploads) {
            setFileUploads(prev => prev.map(u =>
                u.id === upload.id ? { ...u, status: 'uploading' } : u
            ));

            const success = await uploadSingleFile(upload);
            if (success) {
                successCount++;
            } else {
                errorCount++;
            }
        }

        // Show summary message
        if (successCount > 0) {
            setMessage({
                type: 'success',
                text: `Successfully uploaded ${successCount} file${successCount !== 1 ? 's' : ''}${errorCount > 0 ? `, ${errorCount} failed` : ''}`
            });
            onUploadSuccess();
        } else {
            setMessage({ type: 'error', text: 'All uploads failed' });
        }

        setIsUploading(false);
    };

    const clearAll = () => {
        setFileUploads([]);
        setMessage(null);
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Upload Data</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-4">
                    {fileUploads.map((upload) => (
                        <div key={upload.id} className="border border-gray-200 rounded-lg p-4 space-y-3">
                            <div className="flex justify-between items-center">
                                <h3 className="font-medium text-gray-700">File Upload #{upload.id.slice(-4)}</h3>
                                <button
                                    type="button"
                                    onClick={() => removeFileUpload(upload.id)}
                                    className="text-red-600 hover:text-red-800 text-sm"
                                >
                                    Remove
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Company ID *
                                    </label>
                                    <input
                                        type="text"
                                        value={upload.companyId}
                                        onChange={(e) => updateCompanyId(upload.id, e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black placeholder-gray-500"
                                        placeholder="Enter company ID"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Data File (JSON or CSV) *
                                    </label>
                                    <input
                                        type="file"
                                        onChange={(e) => handleFileChange(upload.id, e.target.files?.[0] || null)}
                                        accept=".json,.csv"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Status indicator */}
                            {upload.status !== 'pending' && (
                                <div className={`p-2 rounded-md text-sm ${upload.status === 'success'
                                    ? 'bg-green-50 text-green-700 border border-green-200'
                                    : upload.status === 'error'
                                        ? 'bg-red-50 text-red-700 border border-red-200'
                                        : 'bg-blue-50 text-blue-700 border border-blue-200'
                                    }`}>
                                    {upload.status === 'uploading' && 'Uploading...'}
                                    {upload.status === 'success' && upload.message}
                                    {upload.status === 'error' && upload.message}
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                <div className="flex space-x-3">
                    <button
                        type="button"
                        onClick={addFileUpload}
                        className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
                    >
                        Add Another File
                    </button>
                    {fileUploads.length > 0 && (
                        <button
                            type="button"
                            onClick={clearAll}
                            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
                        >
                            Clear All
                        </button>
                    )}
                </div>

                {message && (
                    <div className={`p-3 rounded-md ${message.type === 'success'
                        ? 'bg-green-50 text-green-700 border border-green-200'
                        : 'bg-red-50 text-red-700 border border-red-200'
                        }`}>
                        {message.text}
                    </div>
                )}

                <div className="text-xs text-gray-500">
                    Supported formats: JSON, CSV. Upload any structured data - the system will automatically detect columns.
                </div>

                <button
                    type="submit"
                    disabled={isUploading || fileUploads.length === 0}
                    className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    {isUploading ? 'Uploading...' : 'Upload All Files'}
                </button>
            </form>
        </div>
    );
} 