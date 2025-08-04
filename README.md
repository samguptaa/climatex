# Data Management System

A fullstack TypeScript application for uploading and managing any structured data with file upload capabilities and data display.

## Features

- **Multiple File Upload**: Support for uploading multiple JSON and CSV files simultaneously
- **Company-based Organization**: Each file can be associated with a different company ID
- **Generic Data Management**: Store and retrieve any structured data organized by company ID
- **Automatic Column Detection**: Dynamically detects and displays all data columns
- **Smart Coordinate Detection**: Automatically identifies and links coordinate data to maps
- **Modern UI**: Clean, responsive interface built with React and Tailwind CSS
- **Real-time Updates**: Automatic refresh of data list after successful uploads
- **Advanced Filtering**: Filter data by company ID with dynamic column display
- **Flexible Data Types**: Supports any JSON or CSV structure

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, TypeScript
- **File Processing**: PapaParse for CSV parsing, native JSON parsing
- **Storage**: In-memory storage (can be easily replaced with database)

## Quick Start

### Prerequisites

- Node.js 18+ (recommended: Node.js 20+)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd climatex
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

### Uploading Data

1. **Prepare your data files**:
   - **JSON format**: Array of objects with any properties
   - **CSV format**: Header row with any column names

2. **Upload process**:
   - Add multiple files using "Add Another File" button
   - For each file, enter a Company ID (required)
   - Select your JSON or CSV file
   - Click "Upload All Files" to process all uploads
   - View individual success/error messages for each file

### Viewing Data

- Data is automatically displayed in a table format with all detected columns
- Use the company filter dropdown to view data for specific companies
- Coordinate columns (latitude/longitude) are automatically linked to Google Maps
- Record count and column count are displayed at the bottom of the table

### Sample Data

The repository includes sample files for testing:
- `sample-users.json` - JSON format with user data
- `sample-products.csv` - CSV format with product data
Retrieve all data or filter by company.

## Data Validation

The system validates:
- **File format**: Only JSON and CSV files accepted
- **Data structure**: Any valid JSON object or CSV with headers
- **Content validation**: Non-empty objects with at least one property
- **Coordinate detection**: Automatically identifies latitude/longitude columns for map linking

## Design Decisions

### Architecture
- **Next.js App Router**: Modern React framework with built-in API routes
- **TypeScript**: Type safety throughout the application
- **Component-based**: Reusable React components for maintainability

### Storage
- **In-memory storage**: Simple implementation for demonstration
- **Company-based organization**: Assets stored by company ID
- **Overwrite strategy**: New uploads replace existing company data

### File Processing
- **Flexible parsing**: Supports array, object, and object-with-assets JSON structures
- **Generic CSV handling**: Accepts any CSV structure with headers
- **Automatic column detection**: Dynamically identifies all data columns
- **Smart coordinate linking**: Automatically detects and links coordinate data to maps
- **Error handling**: Detailed error messages for parsing failures

### UI/UX
- **Responsive design**: Works on desktop and mobile devices
- **Real-time feedback**: Loading states and success/error messages
- **Accessibility**: Proper labels, focus states, and semantic HTML
- **Modern styling**: Clean interface with Tailwind CSS

### Error Handling
- **Client-side validation**: File type and form validation
- **Server-side validation**: Comprehensive data validation
- **User-friendly messages**: Clear error descriptions
- **Graceful degradation**: Handles network errors and invalid data

## File Format Examples

### JSON Format
```json
[
  {
    "name": "John Doe",
    "email": "john@example.com",
    "age": 30,
    "department": "Engineering",
    "salary": 75000
  }
]
```

### CSV Format
```csv
product_id,name,category,price,stock
P001,Laptop Pro,Electronics,1299.99,50
```

## Future Enhancements

- **Database integration**: Replace in-memory storage with PostgreSQL/MongoDB
- **Authentication**: User authentication and authorization
- **File validation**: More sophisticated file format validation
- **Bulk operations**: Support for multiple file uploads
- **Export functionality**: Download assets in various formats
- **Advanced filtering**: Search and sort capabilities
- **Map visualization**: Integrated map view of assets
