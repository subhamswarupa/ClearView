import React, { useState, useRef, useMemo } from 'react';
import { 
  UploadCloud, 
  FileSpreadsheet, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Trash2, 
  Download, 
  Eye, 
  Database,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  Plus,
  X,
  FileCheck,
  Check,
  AlertCircle,
  Layers,
  ChevronDown,
  ChevronRight,
  Sparkles,
  Search,
  Filter
} from 'lucide-react';
import { 
  UploadedDataFile, 
  BusinessDataCategory, 
  ColumnMappingItem, 
  ValidationReport 
} from '../../types';
import { Button } from '../common/Button';
import { 
  parseExcelWorkbook, 
  extractSheetData, 
  detectCategoryFromHeaders, 
  getSuggestedColumnMappings, 
  validateRows, 
  transformRowsToEntities,
  CATEGORY_FIELD_DEFINITIONS 
} from '../../utils/excelParser';
import * as XLSX from 'xlsx';

interface DataManagementViewProps {
  files: UploadedDataFile[];
  onImportData: (category: BusinessDataCategory, entities: any[], fileMeta: UploadedDataFile) => void;
  onDeleteFile: (fileId: string) => void;
}

export const DataManagementView: React.FC<DataManagementViewProps> = ({ 
  files, 
  onImportData, 
  onDeleteFile 
}) => {
  // Upload and parsing pipeline states
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [workbook, setWorkbook] = useState<XLSX.WorkBook | null>(null);
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [selectedSheet, setSelectedSheet] = useState<string>('');
  
  // Data in selected sheet
  const [sheetHeaders, setSheetHeaders] = useState<string[]>([]);
  const [sheetRows, setSheetRows] = useState<Record<string, any>[]>([]);
  
  // Mapping and category state
  const [category, setCategory] = useState<BusinessDataCategory>('Materials');
  const [columnMappings, setColumnMappings] = useState<ColumnMappingItem[]>([]);
  
  // Validation state
  const [validationReport, setValidationReport] = useState<ValidationReport | null>(null);
  const [excludeInvalidRows, setExcludeInvalidRows] = useState<boolean>(true);
  
  // Staging wizard step: 'idle' | 'mapping' | 'validation' | 'ready' | 'success'
  const [wizardStep, setWizardStep] = useState<'idle' | 'mapping' | 'validation' | 'ready' | 'success'>('idle');
  const [importSummary, setImportSummary] = useState<{ count: number; category: string } | null>(null);

  // Modal inspection states for uploaded datasets table
  const [inspectingDataset, setInspectingDataset] = useState<UploadedDataFile | null>(null);
  const [inspectingReport, setInspectingReport] = useState<UploadedDataFile | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Drag and drop state
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Summary Metrics calculated from actual application data
  const totalRecordsImported = useMemo(() => {
    return files.reduce((acc, f) => acc + (f.rowCount || 0), 0);
  }, [files]);

  const totalDatasetsUploaded = files.length;

  const recordsRequiringAttention = useMemo(() => {
    return files.reduce((acc, f) => {
      const issuesCount = f.validationReport?.issues?.length || 0;
      return acc + issuesCount;
    }, 0);
  }, [files]);

  const lastSuccessfulImport = useMemo(() => {
    if (files.length === 0) return 'No imports yet';
    return files[0].uploadedAt || 'Recently';
  }, [files]);

  // Handle file selection (via browse or drop)
  const handleFileChosen = async (file: File) => {
    // Validate format
    const name = file.name.toLowerCase();
    if (!name.endsWith('.xlsx') && !name.endsWith('.xls') && !name.endsWith('.csv')) {
      setParseError('Unsupported file format. Please upload an Excel (.xlsx, .xls) or CSV (.csv) file.');
      return;
    }

    // Validate size (max 30MB)
    if (file.size > 30 * 1024 * 1024) {
      setParseError('File size exceeds the 30MB safety limit.');
      return;
    }

    setSelectedFile(file);
    setParseError(null);
    setIsParsing(true);
    setWizardStep('mapping');

    try {
      const { workbook: wb, sheetNames: names } = await parseExcelWorkbook(file);
      setWorkbook(wb);
      setSheetNames(names);
      const initialSheet = names[0];
      setSelectedSheet(initialSheet);

      // Extract sheet data
      const data = extractSheetData(wb, initialSheet);
      setSheetHeaders(data.headers);
      setSheetRows(data.rows);

      // Auto-detect category
      const detectedCat = detectCategoryFromHeaders(data.headers);
      setCategory(detectedCat);

      // Generate suggested mappings
      const mappings = getSuggestedColumnMappings(detectedCat, data.headers, data.rows[0]);
      setColumnMappings(mappings);

      // Auto-run initial validation
      const report = validateRows(detectedCat, data.rows, mappings);
      setValidationReport(report);
      setIsParsing(false);
    } catch (err) {
      setIsParsing(false);
      setParseError((err as Error).message || 'Failed to read Excel workbook.');
      setWizardStep('idle');
    }
  };

  // Change worksheet within workbook
  const handleSheetChange = (sheet: string) => {
    if (!workbook) return;
    setSelectedSheet(sheet);
    const data = extractSheetData(workbook, sheet);
    setSheetHeaders(data.headers);
    setSheetRows(data.rows);

    const detectedCat = detectCategoryFromHeaders(data.headers);
    setCategory(detectedCat);
    const mappings = getSuggestedColumnMappings(detectedCat, data.headers, data.rows[0]);
    setColumnMappings(mappings);

    const report = validateRows(detectedCat, data.rows, mappings);
    setValidationReport(report);
  };

  // Change business category
  const handleCategoryChange = (newCat: BusinessDataCategory) => {
    setCategory(newCat);
    const mappings = getSuggestedColumnMappings(newCat, sheetHeaders, sheetRows[0]);
    setColumnMappings(mappings);
    const report = validateRows(newCat, sheetRows, mappings);
    setValidationReport(report);
  };

  // Change single column mapping
  const handleColumnMappingChange = (excelCol: string, targetKey: string) => {
    const updated = columnMappings.map(m => {
      if (m.excelColumn === excelCol) {
        return { ...m, mappedField: targetKey };
      }
      return m;
    });
    setColumnMappings(updated);
    const report = validateRows(category, sheetRows, updated);
    setValidationReport(report);
  };

  // Confirm import and commit data to application state & localStorage
  const handleConfirmImport = () => {
    if (!selectedFile || !validationReport) return;

    // Filter valid rows if excludeInvalidRows is checked
    let rowsToImport = sheetRows;
    if (excludeInvalidRows && validationReport.invalidRows > 0) {
      const invalidRowIndices = new Set(
        validationReport.issues
          .filter(i => i.type === 'error')
          .map(i => i.row - 2) // convert back to 0-based index
      );
      rowsToImport = sheetRows.filter((_, idx) => !invalidRowIndices.has(idx));
    }

    // Transform into domain entities
    const entities = transformRowsToEntities(category, rowsToImport, columnMappings);

    // Create file record
    const newFileMeta: UploadedDataFile = {
      id: `file_${Date.now()}`,
      filename: selectedFile.name,
      category,
      rowCount: entities.length,
      fileSize: `${(selectedFile.size / 1024).toFixed(1)} KB`,
      uploadedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short' }),
      status: validationReport.issues.length > 0 ? 'Needs Review' : 'Verified & Committed',
      validationReport,
      rawData: rowsToImport.slice(0, 50),
      headers: sheetHeaders
    };

    onImportData(category, entities, newFileMeta);
    setImportSummary({ count: entities.length, category });
    setWizardStep('success');
  };

  // Reset the upload wizard
  const handleResetUpload = () => {
    setSelectedFile(null);
    setWorkbook(null);
    setSheetNames([]);
    setSelectedSheet('');
    setSheetHeaders([]);
    setSheetRows([]);
    setColumnMappings([]);
    setValidationReport(null);
    setParseError(null);
    setWizardStep('idle');
    setImportSummary(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Sample Excel Generator for 1-click testing
  const handleGenerateSampleFile = (sampleCat: BusinessDataCategory) => {
    let sampleData: any[] = [];
    let filename = '';

    if (sampleCat === 'Suppliers') {
      filename = 'sample_suppliers_network.xlsx';
      sampleData = [
        { 'Supplier Name': 'Godavari Polymers Ltd', 'Supplier Code': 'SUP-GOD-01', 'Location': 'Visakhapatnam Corridor', 'Lead Time (Days)': 4, 'Reliability Score (%)': 96, 'Materials Supplied': 'HDPE 500, Polypropylene', 'Contact Email': 'orders@godavaripoly.in', 'Payment Terms': 'Net 30' },
        { 'Supplier Name': 'Barbil Resins & Additives', 'Supplier Code': 'SUP-BAR-02', 'Location': 'Keonjhar Industrial Zone', 'Lead Time (Days)': 3, 'Reliability Score (%)': 92, 'Materials Supplied': 'Masterbatch, Stabilizers', 'Contact Email': 'sales@barbilresins.com', 'Payment Terms': 'Net 15' },
        { 'Supplier Name': 'Eastern PetroChem Corp', 'Supplier Code': 'SUP-EPC-03', 'Location': 'Haldia Terminal Hub', 'Lead Time (Days)': 6, 'Reliability Score (%)': 94, 'Materials Supplied': 'LDPE Granules, Virgin PP', 'Contact Email': 'logistics@easternpetro.in', 'Payment Terms': 'Net 45' }
      ];
    } else if (sampleCat === 'Materials' || sampleCat === 'Inventory') {
      filename = 'sample_materials_inventory.xlsx';
      sampleData = [
        { 'Material Code': 'RM-HDPE-600', 'Material Name': 'HDPE Blow-Moulding Grade 600', 'Category': 'High-Density Polymer', 'Usable Quantity': 12.5, 'Safety Stock Buffer': 2.0, 'Daily Consumption Rate': 0.65, 'Days of Cover': 19, 'Unit': 'Tonnes', 'Assigned Line': 'Extrusion Line 2' },
        { 'Material Code': 'RM-PP-700', 'Material Name': 'PP Impact Copolymer 700', 'Category': 'Polypropylene', 'Usable Quantity': 31.0, 'Safety Stock Buffer': 5.0, 'Daily Consumption Rate': 1.10, 'Days of Cover': 28, 'Unit': 'Tonnes', 'Assigned Line': 'Injection Line 1' },
        { 'Material Code': 'RM-MB-WHT', 'Material Name': 'Titanium White Masterbatch', 'Category': 'Color Concentrates', 'Usable Quantity': 8.2, 'Safety Stock Buffer': 1.5, 'Daily Consumption Rate': 0.25, 'Days of Cover': 33, 'Unit': 'Tonnes', 'Assigned Line': 'Extrusion Line 2 & 3' }
      ];
    } else if (sampleCat === 'Customer Orders') {
      filename = 'sample_customer_orders.xlsx';
      sampleData = [
        { 'Order ID': 'PO#5012', 'Customer Name': 'Godrej Consumer Products', 'Product Description': 'HDPE Heavy Wall Cans', 'Order Quantity': '22,000 units', 'Commercial Value (₹)': '₹16,80,000', 'Committed Due Date': '12 days', 'Fulfillment Status': 'On Schedule' },
        { 'Order ID': 'PO#5015', 'Customer Name': 'ITC Agro Packaging Div', 'Product Description': 'Polypropylene Liner Rolls', 'Order Quantity': '15,000 m', 'Commercial Value (₹)': '₹11,40,000', 'Committed Due Date': '16 days', 'Fulfillment Status': 'On Schedule' }
      ];
    } else {
      filename = 'sample_warehouse_locations.xlsx';
      sampleData = [
        { 'Warehouse Name': 'Silo 5 - South Reserve Tank', 'Zone': 'Zone D', 'Address': 'Bhubaneswar Logistics Hub', 'Total Capacity (Tonnes)': 75, 'Utilized Stock (Tonnes)': 52, 'Status': 'Optimal' },
        { 'Warehouse Name': 'Bay 6 - Specialty Chemical Storage', 'Zone': 'Zone E', 'Address': 'Cuttack Clean Storage Complex', 'Total Capacity (Tonnes)': 30, 'Utilized Stock (Tonnes)': 26, 'Status': 'Near-Capacity' }
      ];
    }

    const ws = XLSX.utils.json_to_sheet(sampleData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Data');
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const file = new File([blob], filename, { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    handleFileChosen(file);
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#110300] tracking-tight">Data Management</h2>
          <p className="text-xs sm:text-sm text-[#685C54] mt-0.5">
            Upload, validate and manage your business data in one place.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-[#1E5E3A] bg-[#1E5E3A]/15 border border-[#1E5E3A]/30 px-3 py-1 rounded-full flex items-center gap-1.5 font-semibold">
            <span className="w-2 h-2 rounded-full bg-[#1E5E3A] animate-pulse" />
            Client-Side Parsing & Validation Engine Active
          </span>
        </div>
      </div>

      {/* 2. Four Summary Metrics (Using Actual Application Data) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-[#ECE2D2] border border-[#DFD5C6] rounded-xl p-4 shadow-md">
          <div className="flex items-center justify-between text-xs text-[#685C54]">
            <span>Total Records Imported</span>
            <Database className="w-4 h-4 text-[#611609]" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-[#110300] font-mono mt-1 tabular-nums">
            {totalRecordsImported.toLocaleString()}
          </div>
          <span className="text-[10px] text-[#1E5E3A] mt-1 block">Active across all modules</span>
        </div>

        <div className="bg-[#ECE2D2] border border-[#DFD5C6] rounded-xl p-4 shadow-md">
          <div className="flex items-center justify-between text-xs text-[#685C54]">
            <span>Total Datasets Uploaded</span>
            <FileSpreadsheet className="w-4 h-4 text-[#611609]" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-[#110300] font-mono mt-1 tabular-nums">
            {totalDatasetsUploaded}
          </div>
          <span className="text-[10px] text-[#685C54] mt-1 block">Indexed in local memory</span>
        </div>

        <div className="bg-[#ECE2D2] border border-[#DFD5C6] rounded-xl p-4 shadow-md">
          <div className="flex items-center justify-between text-xs text-[#685C54]">
            <span>Records Requiring Attention</span>
            <AlertTriangle className="w-4 h-4 text-[#A4580C]" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-[#A4580C] font-mono mt-1 tabular-nums">
            {recordsRequiringAttention}
          </div>
          <span className="text-[10px] text-[#685C54] mt-1 block">Flagged validation warnings</span>
        </div>

        <div className="bg-[#ECE2D2] border border-[#DFD5C6] rounded-xl p-4 shadow-md">
          <div className="flex items-center justify-between text-xs text-[#685C54]">
            <span>Last Successful Import</span>
            <Clock className="w-4 h-4 text-[#1E5E3A]" />
          </div>
          <div className="text-base sm:text-lg font-bold text-[#110300] font-mono mt-2 truncate">
            {lastSuccessfulImport}
          </div>
          <span className="text-[10px] text-[#1E5E3A] mt-1 block">Verified & normalized</span>
        </div>
      </div>

      {/* 3. Drag-and-Drop Upload Section */}
      <div className="bg-[#ECE2D2] border border-[#DFD5C6] rounded-card p-5 sm:p-6 shadow-xl space-y-4">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#DFD5C6]">
          <div>
            <h3 className="text-base font-bold text-[#110300]">Upload Your Business Data</h3>
            <p className="text-xs text-[#685C54]">
              Drag and drop your Excel file here or browse your computer. Supports .xlsx, .xls, .csv.
            </p>
          </div>

          {/* Quick Sample File Injector for 1-click testing */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-[#685C54] text-[11px] hidden sm:inline">Try sample file:</span>
            <button
              onClick={() => handleGenerateSampleFile('Suppliers')}
              className="px-2 py-1 bg-[#FFFFFF] hover:bg-[#DFD5C6] text-[#611609] border border-[#DFD5C6] rounded text-[11px] font-mono transition-colors"
              title="Test with Suppliers spreadsheet"
            >
              + Suppliers.xlsx
            </button>
            <button
              onClick={() => handleGenerateSampleFile('Materials')}
              className="px-2 py-1 bg-[#FFFFFF] hover:bg-[#DFD5C6] text-[#611609] border border-[#DFD5C6] rounded text-[11px] font-mono transition-colors"
              title="Test with Materials spreadsheet"
            >
              + Materials.xlsx
            </button>
            <button
              onClick={() => handleGenerateSampleFile('Customer Orders')}
              className="px-2 py-1 bg-[#FFFFFF] hover:bg-[#DFD5C6] text-[#611609] border border-[#DFD5C6] rounded text-[11px] font-mono transition-colors"
              title="Test with Orders spreadsheet"
            >
              + Orders.xlsx
            </button>
          </div>
        </div>

        {/* Hidden File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleFileChosen(e.target.files[0]);
            }
          }}
        />

        {/* Drop Zone Box */}
        {wizardStep === 'idle' && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragOver(false);
              if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                handleFileChosen(e.dataTransfer.files[0]);
              }
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-8 sm:p-10 text-center cursor-pointer transition-all ${
              isDragOver
                ? 'border-[#611609] bg-[#611609]/15 scale-[1.01]'
                : 'border-[#DFD5C6] hover:border-[#611609]/60 bg-[#FFFFFF]/30 hover:bg-[#FFFFFF]/70'
            }`}
          >
            <div className="w-14 h-14 rounded-full bg-[#FFFFFF] border border-[#DFD5C6] flex items-center justify-center mx-auto text-[#611609] mb-3 shadow-inner">
              <UploadCloud className="w-7 h-7" />
            </div>

            <h4 className="text-base font-semibold text-[#110300]">
              Drag and drop your Excel file here or browse your computer.
            </h4>
            <p className="text-xs text-[#685C54] mt-1 max-w-md mx-auto">
              Reads worksheets, column headers, units, and values automatically. Works with any spreadsheet structure.
            </p>

            <div className="mt-4">
              <Button
                variant="secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="text-xs py-2 px-4 shadow-sm"
              >
                Browse Files
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 mt-4 text-[11px] text-[#685C54]">
              <span className="bg-[#ECE2D2] px-2 py-0.5 rounded border border-[#DFD5C6]">.XLSX</span>
              <span className="bg-[#ECE2D2] px-2 py-0.5 rounded border border-[#DFD5C6]">.XLS</span>
              <span className="bg-[#ECE2D2] px-2 py-0.5 rounded border border-[#DFD5C6]">.CSV</span>
              <span>· Up to 30MB</span>
            </div>
          </div>
        )}

        {/* Error message */}
        {parseError && (
          <div className="p-3 bg-[#8F1D14]/15 border border-[#8F1D14]/40 rounded-xl text-xs text-[#8F1D14] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{parseError}</span>
            </div>
            <button 
              onClick={() => setParseError(null)}
              className="text-[#8F1D14] hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Success message banner */}
        {wizardStep === 'success' && importSummary && (
          <div className="p-4 bg-[#1E5E3A]/15 border border-[#1E5E3A]/40 rounded-xl text-xs text-[#1E5E3A] flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fadeIn">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <div>
                <span className="font-bold text-sm block text-[#110300]">
                  Successfully imported {importSummary.count} records into {importSummary.category}!
                </span>
                <span className="text-[#685C54]">
                  Data has been connected to ClearView modules, operations, and dashboard risk models.
                </span>
              </div>
            </div>

            <Button
              variant="secondary"
              onClick={handleResetUpload}
              className="text-xs py-1.5 px-3 shrink-0"
            >
              Upload Another Dataset
            </Button>
          </div>
        )}

        {/* Active Selected File Card (When a file is loaded) */}
        {selectedFile && wizardStep !== 'idle' && wizardStep !== 'success' && (
          <div className="space-y-4">
            
            {/* File Info Strip */}
            <div className="p-3.5 bg-[#FFFFFF] border border-[#DFD5C6] rounded-xl flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#611609]/20 border border-[#611609]/40 flex items-center justify-center text-[#611609]">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-[#110300] flex items-center gap-2">
                    <span>{selectedFile.name}</span>
                    <span className="text-[10px] bg-[#ECE2D2] text-[#611609] px-1.5 py-0.2 rounded font-mono">
                      {(selectedFile.size / 1024).toFixed(1)} KB
                    </span>
                  </div>
                  <span className="text-[11px] text-[#685C54]">
                    {sheetNames.length} sheet{sheetNames.length > 1 ? 's' : ''} detected · {sheetRows.length} data rows found
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs py-1.5 px-3"
                >
                  Replace File
                </Button>
                <button
                  onClick={handleResetUpload}
                  className="p-1.5 text-[#685C54] hover:text-[#8F1D14] hover:bg-[#ECE2D2] rounded transition-colors"
                  title="Remove selected file"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Step 1 & 2: Worksheet Selection (if multiple sheets exist) */}
            {sheetNames.length > 1 && (
              <div className="p-3 bg-[#FFFFFF]/60 border border-[#DFD5C6] rounded-xl text-xs space-y-2">
                <span className="text-[11px] font-semibold text-[#685C54] block">
                  Select Worksheet to Ingest:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {sheetNames.map(sheet => (
                    <button
                      key={sheet}
                      onClick={() => handleSheetChange(sheet)}
                      className={`px-3 py-1 rounded text-xs font-mono transition-colors ${
                        selectedSheet === sheet
                          ? 'bg-[#611609] text-white font-bold'
                          : 'bg-[#ECE2D2] text-[#685C54] hover:text-[#110300] border border-[#DFD5C6]'
                      }`}
                    >
                      {sheet}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Target Category Selector */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-[#FFFFFF]/40 border border-[#DFD5C6] rounded-xl text-xs">
              <div>
                <label className="font-semibold text-[#110300] block mb-1">
                  Identified Data Category:
                </label>
                <p className="text-[11px] text-[#685C54] mb-2">
                  ClearView auto-detected this module based on headers. You can adjust the destination target.
                </p>
                <select
                  value={category}
                  onChange={(e) => handleCategoryChange(e.target.value as BusinessDataCategory)}
                  className="w-full bg-[#ECE2D2] border border-[#DFD5C6] rounded-lg px-3 py-2 text-xs text-[#110300] focus-ring"
                >
                  <option value="Suppliers">Suppliers (Connects to Supply Chain)</option>
                  <option value="Materials">Materials (Connects to Materials & Inventory)</option>
                  <option value="Inventory">Inventory (Stock Balances & Runways)</option>
                  <option value="Warehouse">Warehouse (Facilities, Silos & Bays)</option>
                  <option value="Production">Production (Lines, Schedules & Machine Load)</option>
                  <option value="Customer Orders">Customer Orders (Orders & Revenue at Risk)</option>
                  <option value="Purchase Orders">Purchase Orders (Inbound Supplier Orders)</option>
                  <option value="Financial Data">Financial Data (Procurement Spend & Valuation)</option>
                </select>
              </div>

              <div>
                <span className="font-semibold text-[#110300] block mb-1">
                  Downstream Connection:
                </span>
                <div className="p-2.5 bg-[#ECE2D2] border border-[#DFD5C6] rounded-lg text-[11px] text-[#685C54] space-y-1">
                  <div className="flex items-center gap-1.5 text-[#611609] font-medium">
                    <ArrowRight className="w-3.5 h-3.5" />
                    <span>Modules Updated on Import:</span>
                  </div>
                  {category === 'Suppliers' && <p>Supply Chain table, Vendor Lead Times, and Reliability Index.</p>}
                  {category === 'Materials' && <p>Materials Inventory, Days of Cover calculations, and Stockout Warnings.</p>}
                  {category === 'Warehouse' && <p>Warehouse Capacity, Silo Utilization, and Stock Allocation.</p>}
                  {category === 'Production' && <p>Production Lines, Daily Run Rates, and Factory Bottlenecks.</p>}
                  {category === 'Customer Orders' && <p>Dashboard Revenue at Risk, Order Due Dates, and Delivery Schedules.</p>}
                  {category === 'Purchase Orders' && <p>Operations Inbound Logistics, Port Shipments, and PO Lead Times.</p>}
                  {category === 'Financial Data' && <p>Reports & Finance, Working Capital, and Cash Reserve Floor.</p>}
                </div>
              </div>
            </div>

            {/* Step 4: Column Mapping Interface */}
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#DFD5C6]">
                <div>
                  <h4 className="text-xs font-bold text-[#110300] uppercase tracking-wider font-mono">
                    Column Mapping & Field Association
                  </h4>
                  <span className="text-[11px] text-[#685C54]">
                    Verify that Excel columns map to the correct canonical fields.
                  </span>
                </div>
                <span className="text-[11px] text-[#1E5E3A] font-medium flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  Auto-mapped
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#DFD5C6] text-[#685C54]">
                      <th className="py-2 font-medium">Excel Column Header</th>
                      <th className="py-2 font-medium">Sample Value in Sheet</th>
                      <th className="py-2 font-medium">Map to ClearView Field</th>
                      <th className="py-2 font-medium text-right">Mapping Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFD5C6]/60 font-mono">
                    {columnMappings.map((mapping, idx) => {
                      const defs = CATEGORY_FIELD_DEFINITIONS[category] || [];
                      const isMapped = Boolean(mapping.mappedField);
                      const isRequired = defs.find(d => d.key === mapping.mappedField)?.required;

                      return (
                        <tr key={idx} className="hover:bg-[#FFFFFF]/40 transition-colors">
                          <td className="py-2.5 font-bold text-[#110300]">{mapping.excelColumn}</td>
                          <td className="py-2.5 text-[#685C54] truncate max-w-[160px]">
                            {mapping.sampleValue !== undefined && mapping.sampleValue !== null && String(mapping.sampleValue).trim() !== ''
                              ? String(mapping.sampleValue)
                              : <span className="italic text-[#556987]">Empty in row 1</span>}
                          </td>
                          <td className="py-2.5">
                            <select
                              value={mapping.mappedField}
                              onChange={(e) => handleColumnMappingChange(mapping.excelColumn, e.target.value)}
                              className={`bg-[#ECE2D2] border rounded px-2.5 py-1 text-xs font-sans ${
                                isMapped 
                                  ? 'border-[#611609] text-[#611609]' 
                                  : 'border-[#DFD5C6] text-[#685C54]'
                              }`}
                            >
                              <option value="">-- Ignore this column --</option>
                              {defs.map(d => (
                                <option key={d.key} value={d.key}>
                                  {d.label} {d.required ? '(Mandatory)' : ''}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-2.5 text-right font-sans">
                            {isMapped ? (
                              <span className="inline-flex items-center gap-1 text-[10px] text-[#1E5E3A] bg-[#1E5E3A]/10 border border-[#1E5E3A]/30 px-2 py-0.5 rounded-full font-medium">
                                <Check className="w-3 h-3" />
                                {isRequired ? 'Mandatory Field' : 'Mapped'}
                              </span>
                            ) : (
                              <span className="text-[10px] text-[#685C54] bg-[#ECE2D2] px-2 py-0.5 rounded border border-[#DFD5C6]">
                                Ignored
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Step 5: Data Validation Summary */}
            {validationReport && (
              <div className="p-4 bg-[#FFFFFF] border border-[#DFD5C6] rounded-xl space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#DFD5C6]">
                  <h4 className="text-xs font-bold text-[#110300] uppercase tracking-wider font-mono flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#1E5E3A]" />
                    Data Validation Summary
                  </h4>
                  <span className="text-xs text-[#685C54]">
                    {validationReport.totalRows} records evaluated
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
                  <div className="p-2.5 bg-[#ECE2D2] rounded-lg border border-[#1E5E3A]/40 text-[#1E5E3A]">
                    <span className="text-[10px] text-[#685C54] block font-sans">Valid Records</span>
                    <span className="text-lg font-bold">{validationReport.validRows}</span>
                  </div>

                  <div className="p-2.5 bg-[#ECE2D2] rounded-lg border border-[#8F1D14]/40 text-[#8F1D14]">
                    <span className="text-[10px] text-[#685C54] block font-sans">Invalid Records</span>
                    <span className="text-lg font-bold">{validationReport.invalidRows}</span>
                  </div>

                  <div className="p-2.5 bg-[#ECE2D2] rounded-lg border border-[#A4580C]/40 text-[#A4580C]">
                    <span className="text-[10px] text-[#685C54] block font-sans">Duplicate Records</span>
                    <span className="text-lg font-bold">{validationReport.duplicateRows}</span>
                  </div>

                  <div className="p-2.5 bg-[#ECE2D2] rounded-lg border border-[#611609]/40 text-[#611609]">
                    <span className="text-[10px] text-[#685C54] block font-sans">Warnings</span>
                    <span className="text-lg font-bold">{validationReport.warnings}</span>
                  </div>
                </div>

                {/* Validation Issues Drilldown (if any errors exist) */}
                {validationReport.issues.length > 0 && (
                  <div className="mt-2 space-y-1.5 max-h-36 overflow-y-auto pr-1">
                    {validationReport.issues.map((issue, idx) => (
                      <div 
                        key={idx}
                        className={`p-2 rounded border text-[11px] flex items-center justify-between gap-2 ${
                          issue.type === 'error'
                            ? 'bg-[#8F1D14]/10 border-[#8F1D14]/30 text-[#8F1D14]'
                            : issue.type === 'duplicate'
                            ? 'bg-[#A4580C]/10 border-[#A4580C]/30 text-[#A4580C]'
                            : 'bg-[#611609]/10 border-[#611609]/30 text-[#611609]'
                        }`}
                      >
                        <span className="font-mono">Row {issue.row}: [{issue.field}] {issue.message}</span>
                        <span className="uppercase text-[9px] font-bold tracking-wider">{issue.type}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Exclude Invalid Rows Toggle */}
                {validationReport.invalidRows > 0 && (
                  <div className="flex items-center gap-2 pt-2 border-t border-[#DFD5C6] text-xs">
                    <input
                      type="checkbox"
                      id="excludeInvalid"
                      checked={excludeInvalidRows}
                      onChange={(e) => setExcludeInvalidRows(e.target.checked)}
                      className="rounded bg-[#ECE2D2] border-[#DFD5C6] text-[#611609] focus-ring"
                    />
                    <label htmlFor="excludeInvalid" className="text-[#110300] cursor-pointer">
                      Exclude {validationReport.invalidRows} invalid row{validationReport.invalidRows > 1 ? 's' : ''} and proceed with importing {validationReport.validRows} valid records.
                    </label>
                  </div>
                )}
              </div>
            )}

            {/* Step 6: Import Confirmation Bar */}
            <div className="p-4 bg-[#FFFFFF] border border-[#DFD5C6] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-sm font-bold text-[#110300] block">
                  Your data is ready to import.
                </span>
                <span className="text-xs text-[#685C54]">
                  Target: {category} · Records ready: {excludeInvalidRows ? validationReport?.validRows : sheetRows.length}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  onClick={handleResetUpload}
                  className="text-xs py-2 px-3"
                >
                  Cancel
                </Button>

                <Button
                  variant="primary"
                  onClick={handleConfirmImport}
                  className="text-xs py-2 px-4 bg-[#1E5E3A] hover:bg-[#1E5E3A] text-white font-bold"
                  disabled={validationReport ? validationReport.validRows === 0 && excludeInvalidRows : false}
                >
                  Confirm Import →
                </Button>
              </div>
            </div>

          </div>
        )}

      </div>

      {/* 4. Dataset Management ("Uploaded Datasets" Table) */}
      <div className="bg-[#ECE2D2] border border-[#DFD5C6] rounded-card p-5 shadow-xl space-y-4">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#DFD5C6]">
          <div>
            <h3 className="text-base font-bold text-[#110300]">Uploaded Datasets</h3>
            <span className="text-xs text-[#685C54]">
              History of all spreadsheet imports active in your ClearView session
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-[#1E5E3A] font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {files.length} Datasets Active
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#DFD5C6] text-[#685C54]">
                <th className="py-2.5 font-medium">Dataset Name</th>
                <th className="py-2.5 font-medium">Data Category</th>
                <th className="py-2.5 font-medium">Records</th>
                <th className="py-2.5 font-medium">Upload Date</th>
                <th className="py-2.5 font-medium">Status</th>
                <th className="py-2.5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DFD5C6]/60">
              {files.map((file) => (
                <tr key={file.id} className="hover:bg-[#FFFFFF]/50 transition-colors">
                  <td className="py-3 font-medium text-[#110300] flex items-center gap-2">
                    <FileSpreadsheet className="w-4 h-4 text-[#611609] shrink-0" />
                    <span>{file.filename}</span>
                  </td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 rounded bg-[#FFFFFF] border border-[#DFD5C6] text-[#685C54] font-mono text-[11px]">
                      {file.category}
                    </span>
                  </td>
                  <td className="py-3 font-mono text-[#110300]">{file.rowCount} rows</td>
                  <td className="py-3 text-[#685C54] font-mono text-[11px]">{file.uploadedAt}</td>
                  <td className="py-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                      file.status === 'Needs Review'
                        ? 'bg-[#A4580C]/15 text-[#A4580C] border-[#A4580C]/30'
                        : 'bg-[#1E5E3A]/15 text-[#1E5E3A] border-[#1E5E3A]/30'
                    }`}>
                      <CheckCircle2 className="w-3 h-3" />
                      {file.status}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setInspectingDataset(file)}
                        className="text-[11px] text-[#611609] hover:underline font-medium"
                      >
                        View Data
                      </button>

                      {file.validationReport && (
                        <button
                          onClick={() => setInspectingReport(file)}
                          className="text-[11px] text-[#611609] hover:underline font-medium"
                        >
                          Report
                        </button>
                      )}

                      <button
                        onClick={() => setDeleteConfirmId(file.id)}
                        className="text-[#685C54] hover:text-[#8F1D14] transition-colors p-1"
                        title="Delete dataset"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: View Dataset Raw Records */}
      {inspectingDataset && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#ECE2D2] border border-[#DFD5C6] rounded-xl max-w-3xl w-full max-h-[80vh] flex flex-col shadow-2xl">
            <div className="p-4 border-b border-[#DFD5C6] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#110300] flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-[#611609]" />
                  Dataset Preview: {inspectingDataset.filename}
                </h3>
                <span className="text-[11px] text-[#685C54]">
                  Category: {inspectingDataset.category} · {inspectingDataset.rowCount} rows
                </span>
              </div>
              <button 
                onClick={() => setInspectingDataset(null)}
                className="text-[#685C54] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto flex-1 text-xs">
              {inspectingDataset.rawData && inspectingDataset.rawData.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono">
                    <thead>
                      <tr className="border-b border-[#DFD5C6] text-[#685C54]">
                        {Object.keys(inspectingDataset.rawData[0]).map((h, i) => (
                          <th key={i} className="py-2 px-2 font-medium">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DFD5C6]/60">
                      {inspectingDataset.rawData.map((row, idx) => (
                        <tr key={idx} className="hover:bg-[#FFFFFF]/50">
                          {Object.values(row).map((val: any, colIdx) => (
                            <td key={colIdx} className="py-2 px-2 text-[#110300]">
                              {val !== undefined && val !== null ? String(val) : ''}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-[#685C54] text-center py-8">No sample records cached for this dataset.</p>
              )}
            </div>

            <div className="p-3 border-t border-[#DFD5C6] flex justify-end">
              <Button
                variant="secondary"
                onClick={() => setInspectingDataset(null)}
                className="text-xs py-1.5 px-3"
              >
                Close Preview
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: View Validation Report */}
      {inspectingReport && inspectingReport.validationReport && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#ECE2D2] border border-[#DFD5C6] rounded-xl max-w-2xl w-full max-h-[80vh] flex flex-col shadow-2xl">
            <div className="p-4 border-b border-[#DFD5C6] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#110300] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#1E5E3A]" />
                  Validation Report: {inspectingReport.filename}
                </h3>
                <span className="text-[11px] text-[#685C54]">
                  Generated during Excel upload & normalization
                </span>
              </div>
              <button 
                onClick={() => setInspectingReport(null)}
                className="text-[#685C54] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto flex-1 space-y-4 text-xs">
              <div className="grid grid-cols-4 gap-2 font-mono text-center">
                <div className="p-2 bg-[#FFFFFF] rounded border border-[#1E5E3A]/40 text-[#1E5E3A]">
                  <span className="text-[10px] text-[#685C54] block">Valid</span>
                  <span className="font-bold text-sm">{inspectingReport.validationReport.validRows}</span>
                </div>
                <div className="p-2 bg-[#FFFFFF] rounded border border-[#8F1D14]/40 text-[#8F1D14]">
                  <span className="text-[10px] text-[#685C54] block">Invalid</span>
                  <span className="font-bold text-sm">{inspectingReport.validationReport.invalidRows}</span>
                </div>
                <div className="p-2 bg-[#FFFFFF] rounded border border-[#A4580C]/40 text-[#A4580C]">
                  <span className="text-[10px] text-[#685C54] block">Duplicates</span>
                  <span className="font-bold text-sm">{inspectingReport.validationReport.duplicateRows}</span>
                </div>
                <div className="p-2 bg-[#FFFFFF] rounded border border-[#611609]/40 text-[#611609]">
                  <span className="text-[10px] text-[#685C54] block">Warnings</span>
                  <span className="font-bold text-sm">{inspectingReport.validationReport.warnings}</span>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-[#110300] mb-2">Detailed Log Entries</h4>
                {inspectingReport.validationReport.issues.length === 0 ? (
                  <p className="text-[#1E5E3A] text-center py-4 font-mono">✓ 100% clean dataset. No anomalies found.</p>
                ) : (
                  <div className="space-y-1.5 font-mono">
                    {inspectingReport.validationReport.issues.map((issue, idx) => (
                      <div key={idx} className="p-2 rounded bg-[#FFFFFF] border border-[#DFD5C6] text-[11px] flex justify-between">
                        <span>Row {issue.row}: [{issue.field}] {issue.message}</span>
                        <span className="text-[#A4580C]">{issue.type}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="p-3 border-t border-[#DFD5C6] flex justify-end">
              <Button
                variant="secondary"
                onClick={() => setInspectingReport(null)}
                className="text-xs py-1.5 px-3"
              >
                Close Report
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE DIALOG */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#ECE2D2] border border-[#8F1D14]/60 rounded-xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center gap-2.5 text-[#8F1D14]">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h3 className="font-bold text-sm text-[#110300]">Confirm Dataset Deletion</h3>
            </div>
            <p className="text-xs text-[#685C54]">
              Are you sure you want to remove this dataset from local workspace memory? Connected downstream records will be retained unless purged.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="secondary"
                onClick={() => setDeleteConfirmId(null)}
                className="text-xs py-1.5 px-3"
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  onDeleteFile(deleteConfirmId);
                  setDeleteConfirmId(null);
                }}
                className="text-xs py-1.5 px-3 bg-[#8F1D14] hover:bg-[#8F1D14] text-white"
              >
                Delete Dataset
              </Button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
