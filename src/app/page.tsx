'use client';

import { useState } from 'react';
import UploadForm from '@/components/UploadForm';
import AssetList from '@/components/AssetList';

export default function Home() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleUploadSuccess = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Data Management System
          </h1>
          <p className="text-gray-600">
            Upload and manage any structured data with ease
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <UploadForm onUploadSuccess={handleUploadSuccess} />
          </div>
          <div>
            <AssetList refreshTrigger={refreshTrigger} />
          </div>
        </div>

        <div className="mt-12 bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">
            How to Use
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-700 mb-2">File Format Requirements</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• JSON or CSV files only</li>
                <li>• Any structured data format</li>
                <li>• Automatic column detection</li>
                <li>• Coordinates automatically linked to maps</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-700 mb-2">Example Data</h4>
              <div className="text-sm text-gray-600">
                <p className="mb-2"><strong>JSON:</strong></p>
                <pre className="bg-gray-100 p-2 rounded text-xs overflow-x-auto">
                  {`[
  {
    "name": "John Doe",
    "email": "john@example.com",
    "age": 30,
    "department": "Engineering",
    "salary": 75000
  }
]`}
                </pre>
                <p className="mt-2"><strong>CSV:</strong></p>
                <pre className="bg-gray-100 p-2 rounded text-xs overflow-x-auto">
                  {`product_id,name,category,price,stock
P001,Laptop Pro,Electronics,1299.99,50`}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
