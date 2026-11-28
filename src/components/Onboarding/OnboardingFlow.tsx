import React, { useState, useRef, useEffect } from 'react';
import { 
  Building2, 
  UploadCloud, 
  FileSpreadsheet, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  AlertTriangle, 
  Trash2, 
  Edit3, 
  RotateCw, 
  FileCheck, 
  Layers, 
  Check, 
  X, 
  AlertCircle,
  HelpCircle,
  Database,
  Plus,
  Truck,
  Boxes,
  Factory,
  Package,
  ShoppingBag
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { 
  parseExcelWorkbook, 
  extractSheetData, 
  CATEGORY_FIELD_DEFINITIONS
} from '../../utils/excelParser';
import { BusinessDataCategory } from '../../types';
import { BusinessDigitalTwinGraph } from './BusinessDigitalTwinGraph';
import { onboardingApi } from '../../services/onboardingApi';
import { ApiError } from '../../services/apiClient';
import { setActiveWorkspaceId } from '../../services/workspaceApi';
import { UnifiedLandingPage } from '../Landing/UnifiedLandingPage';

export interface BusinessProfileData {
  // Page 2
  businessName: string;
  businessType: string;
  manufacturingCategory: string;
  manufacturingSubtype: string;
  businessLocation: string;
  website?: string;
  // Page 3
  productsManufactured: string;
  numFacilities: number;
  businessSize: string;
  numProductionLines: number;
  numSuppliers: number;
  majorRawMaterials: string;
  manufacturingProcess?: string;
  // Page 4: Imported datasets summary
  uploadedDatasets: UploadedDatasetItem[];
}

export interface UploadedDatasetItem {
  id: string;
  datasetType: DatasetTypeOption;
  fileName: string;
  fileSize: string;
  totalRecords: number;
  validRecords: number;
  invalidRecords: number;
  status: 'Imported & Stored' | 'Pending Ingestion' | 'Pending Mapping' | 'Has Issues';
  uploadedAt: string;
  mappedRows: any[];
  headers: string[];
}

export type PrimaryDatasetType =
  | 'Supplier Data'
  | 'Raw Materials and Inventory'
  | 'Product Data'
  | 'Production Data'
  | 'Customer Orders';

export type DatasetTypeOption = 
  | PrimaryDatasetType
  | 'Supplier Information'
  | 'Raw Materials & Inventory'
  | 'Warehouse & Storage Information'
  | 'Products Information'
  | 'Sales & Customer Orders'
  | 'Production Schedule';

export const DATASET_REQUIREMENTS: Record<PrimaryDatasetType, {
  label: string;
  category: BusinessDataCategory;
  icon: React.FC<{ className?: string }>;
  requiredFields: { key: string; label: string; required: boolean; desc: string }[];
  exampleFormat: string;
}> = {
  'Supplier Data': {
    label: 'Supplier Data',
    category: 'Suppliers',
    icon: Truck,
    requiredFields: [
      { key: 'name', label: 'Supplier Name', required: true, desc: 'Official vendor name' },
      { key: 'id', label: 'Supplier ID', required: true, desc: 'Vendor code (e.g. SUP-01)' },
      { key: 'location', label: 'Location / State', required: false, desc: 'Dispatch city or port hub' },
      { key: 'leadTimeDays', label: 'Lead Time (Days)', required: false, desc: 'Transit days' },
      { key: 'reliabilityScore', label: 'Reliability (%)', required: false, desc: 'Historical fulfillment %' }
    ],
    exampleFormat: 'Supplier ID | Supplier Name | Location | Lead Time Days | Reliability Score'
  },
  'Raw Materials and Inventory': {
    label: 'Raw Materials and Inventory',
    category: 'Materials',
    icon: Boxes,
    requiredFields: [
      { key: 'code', label: 'Material Code', required: true, desc: 'Unique SKU / resin code' },
      { key: 'name', label: 'Material Name', required: true, desc: 'Polymer or chemical name' },
      { key: 'usableStock', label: 'Usable Stock (Tonnes)', required: true, desc: 'Physical on-hand volume' },
      { key: 'safetyStock', label: 'Safety Stock Floor', required: false, desc: 'Mandatory minimum reserve' },
      { key: 'unit', label: 'Unit', required: false, desc: 'Tonnes, Bags, Drums' }
    ],
    exampleFormat: 'Material Code | Material Name | Usable Stock | Safety Stock | Unit'
  },
  'Product Data': {
    label: 'Product Data',
    category: 'Production',
    icon: Package,
    requiredFields: [
      { key: 'id', label: 'Product ID / SKU', required: true, desc: 'Catalog reference' },
      { key: 'name', label: 'Product Name', required: true, desc: 'Finished good title' },
      { key: 'category', label: 'Category', required: false, desc: 'Conduit, Pipe, Container' },
      { key: 'unitPrice', label: 'Standard Price (₹)', required: false, desc: 'Benchmark unit price' }
    ],
    exampleFormat: 'Product ID | Product Name | Category | Standard Price'
  },
  'Production Data': {
    label: 'Production Data',
    category: 'Production',
    icon: Factory,
    requiredFields: [
      { key: 'name', label: 'Production Line / Machine', required: true, desc: 'Line identifier' },
      { key: 'product', label: 'Assigned Product', required: true, desc: 'Product manufactured' },
      { key: 'capacityUtilization', label: 'Rated Capacity', required: false, desc: 'Daily throughput' },
      { key: 'status', label: 'Line Status', required: false, desc: 'Running, Maintenance' }
    ],
    exampleFormat: 'Production Line | Assigned Product | Rated Capacity | Line Status'
  },
  'Customer Orders': {
    label: 'Customer Orders',
    category: 'Customer Orders',
    icon: ShoppingBag,
    requiredFields: [
      { key: 'orderId', label: 'Order ID', required: true, desc: 'Purchase contract reference' },
      { key: 'customer', label: 'Customer / Client Name', required: true, desc: 'Buyer company' },
      { key: 'product', label: 'Product', required: true, desc: 'Ordered SKU' },
      { key: 'quantity', label: 'Order Quantity', required: true, desc: 'Units or meters' },
      { key: 'dueDate', label: 'Delivery Due Date', required: false, desc: 'Target completion date' },
      { key: 'status', label: 'Fulfillment Status', required: false, desc: 'On Schedule, At Risk' }
    ],
    exampleFormat: 'Order ID | Customer Name | Product | Order Quantity | Delivery Date | Status'
  }
};

interface OnboardingFlowProps {
  onComplete: (profile: BusinessProfileData) => void;
  onExitToHome?: () => void;
}

// Legacy demo strings to automatically purge from localStorage
const LEGACY_SAMPLE_PATTERNS = [
  'kalinga',
  'rigid polymer',
  'high-density polyethylene & corrugated',
  'hdpe conduit 90mm',
  'cuttack industrial estate',
  'kalingapolymers.in'
];

function sanitizeInitialString(key: string): string {
  try {
    const val = localStorage.getItem(key);
    if (!val) return '';
    const lower = val.toLowerCase();
    for (const pat of LEGACY_SAMPLE_PATTERNS) {
      if (lower.includes(pat)) {
        localStorage.removeItem(key);
        return '';
      }
    }
    return val;
  } catch {
    return '';
  }
}

function sanitizeInitialNumber(key: string): number | '' {
  try {
    const name = localStorage.getItem('clearview_onboarding_name') || '';
    if (name.toLowerCase().includes('kalinga')) {
      localStorage.removeItem(key);
      return '';
    }
    const val = localStorage.getItem(key);
    if (!val) return '';
    const num = Number(val);
    return isNaN(num) ? '' : num;
  } catch {
    return '';
  }
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ onComplete, onExitToHome }) => {
  // Navigation: 1 (Welcome), 2 (Business), 3 (Operations), 4 (Data), 5 (Review)
  const [currentPage, setCurrentPage] = useState<number>(() => {
    const saved = localStorage.getItem('clearview_onboarding_page');
    return saved ? Math.min(5, Math.max(1, Number(saved))) : 1;
  });

  // PAGE 2 STATE — BUSINESS INFORMATION (Always starts completely blank for new users)
  const [businessName, setBusinessName] = useState(() => sanitizeInitialString('clearview_onboarding_name'));
  const [businessType, setBusinessType] = useState(() => sanitizeInitialString('clearview_onboarding_type'));
  const [manufacturingCategory, setManufacturingCategory] = useState(() => sanitizeInitialString('clearview_onboarding_category'));
  const [manufacturingSubtype, setManufacturingSubtype] = useState(() => sanitizeInitialString('clearview_onboarding_subtype'));
  const [businessLocation, setBusinessLocation] = useState(() => sanitizeInitialString('clearview_onboarding_location'));
  const [website, setWebsite] = useState(() => sanitizeInitialString('clearview_onboarding_website'));
  const [page2Error, setPage2Error] = useState<string | null>(null);

  // PAGE 3 STATE — OPERATIONS (Always starts completely blank for new users)
  const [productsManufactured, setProductsManufactured] = useState(() => sanitizeInitialString('clearview_onboarding_products'));
  const [numFacilities, setNumFacilities] = useState<number | ''>(() => sanitizeInitialNumber('clearview_onboarding_facilities'));
  const [businessSize, setBusinessSize] = useState<string>(() => sanitizeInitialString('clearview_onboarding_size'));
  const [numProductionLines, setNumProductionLines] = useState<number | ''>(() => sanitizeInitialNumber('clearview_onboarding_lines'));
  const [numSuppliers, setNumSuppliers] = useState<number | ''>(() => sanitizeInitialNumber('clearview_onboarding_suppliers'));
  const [majorRawMaterials, setMajorRawMaterials] = useState(() => sanitizeInitialString('clearview_onboarding_materials'));
  const [manufacturingProcess, setManufacturingProcess] = useState(() => sanitizeInitialString('clearview_onboarding_process'));
  const [page3Error, setPage3Error] = useState<string | null>(null);

  // Auto-clean legacy demo data from localStorage on first mount
  useEffect(() => {
    try {
      const v3Clean = localStorage.getItem('clearview_v3_blank_enforced');
      if (!v3Clean) {
        const keys = [
          'clearview_onboarding_name',
          'clearview_onboarding_type',
          'clearview_onboarding_category',
          'clearview_onboarding_subtype',
          'clearview_onboarding_location',
          'clearview_onboarding_website',
          'clearview_onboarding_products',
          'clearview_onboarding_facilities',
          'clearview_onboarding_size',
          'clearview_onboarding_lines',
          'clearview_onboarding_suppliers',
          'clearview_onboarding_materials',
          'clearview_onboarding_process',
          'clearview_onboarding_datasets'
        ];
        const currentName = localStorage.getItem('clearview_onboarding_name') || '';
        if (currentName.toLowerCase().includes('kalinga') || !currentName) {
          keys.forEach(k => localStorage.removeItem(k));
          setBusinessName('');
          setBusinessType('');
          setManufacturingCategory('');
          setManufacturingSubtype('');
          setBusinessLocation('');
          setWebsite('');
          setProductsManufactured('');
          setNumFacilities('');
          setBusinessSize('');
          setNumProductionLines('');
          setNumSuppliers('');
          setMajorRawMaterials('');
          setManufacturingProcess('');
          setUploadedDatasets([]);
        }
        localStorage.setItem('clearview_v3_blank_enforced', 'true');
      }
    } catch { /* ignore */ }
  }, []);

  // Reset form handler for the user
  const handleResetForm = () => {
    const keys = [
      'clearview_onboarding_name',
      'clearview_onboarding_type',
      'clearview_onboarding_category',
      'clearview_onboarding_subtype',
      'clearview_onboarding_location',
      'clearview_onboarding_website',
      'clearview_onboarding_products',
      'clearview_onboarding_facilities',
      'clearview_onboarding_size',
      'clearview_onboarding_lines',
      'clearview_onboarding_suppliers',
      'clearview_onboarding_materials',
      'clearview_onboarding_process',
      'clearview_onboarding_datasets',
      'clearview_onboarding_page'
    ];
    keys.forEach(k => localStorage.removeItem(k));
    setBusinessName('');
    setBusinessType('');
    setManufacturingCategory('');
    setManufacturingSubtype('');
    setBusinessLocation('');
    setWebsite('');
    setProductsManufactured('');
    setNumFacilities('');
    setBusinessSize('');
    setNumProductionLines('');
    setNumSuppliers('');
    setMajorRawMaterials('');
    setManufacturingProcess('');
    setUploadedDatasets([]);
    setCurrentPage(2);
  };

  // PAGE 4 STATE — DATA UPLOAD
  const [uploadedDatasets, setUploadedDatasets] = useState<UploadedDatasetItem[]>(() => {
    const saved = localStorage.getItem('clearview_onboarding_datasets');
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    // Nothing is preloaded: the upload step stages files locally and does not
    // write to PostgreSQL, so pre-filled "Imported & Stored" rows would lie.
    return [];
  });

  // Workspace persistence state (Step 5)
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Current In-Progress Upload inside the unified container
  const [selectedDatasetType, setSelectedDatasetType] = useState<DatasetTypeOption>('Warehouse & Storage Information');
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [sheetHeaders, setSheetHeaders] = useState<string[]>([]);
  const [sheetRows, setSheetRows] = useState<Record<string, any>[]>([]);
  const [columnMappings, setColumnMappings] = useState<{ excelColumn: string; mappedField: string }[]>([]);
  const [validationIssues, setValidationIssues] = useState<string[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync state to localStorage
  useEffect(() => {
    localStorage.setItem('clearview_onboarding_page', String(currentPage));
  }, [currentPage]);

  useEffect(() => {
    localStorage.setItem('clearview_onboarding_name', businessName);
    localStorage.setItem('clearview_onboarding_type', businessType);
    localStorage.setItem('clearview_onboarding_category', manufacturingCategory);
    localStorage.setItem('clearview_onboarding_subtype', manufacturingSubtype);
    localStorage.setItem('clearview_onboarding_location', businessLocation);
    localStorage.setItem('clearview_onboarding_website', website);
  }, [businessName, businessType, manufacturingCategory, manufacturingSubtype, businessLocation, website]);

  useEffect(() => {
    localStorage.setItem('clearview_onboarding_products', productsManufactured);
    localStorage.setItem('clearview_onboarding_facilities', String(numFacilities));
    localStorage.setItem('clearview_onboarding_size', businessSize);
    localStorage.setItem('clearview_onboarding_lines', String(numProductionLines));
    localStorage.setItem('clearview_onboarding_suppliers', String(numSuppliers));
    localStorage.setItem('clearview_onboarding_materials', majorRawMaterials);
    localStorage.setItem('clearview_onboarding_process', manufacturingProcess);
  }, [productsManufactured, numFacilities, businessSize, numProductionLines, numSuppliers, majorRawMaterials, manufacturingProcess]);

  useEffect(() => {
    localStorage.setItem('clearview_onboarding_datasets', JSON.stringify(uploadedDatasets));
  }, [uploadedDatasets]);

  // Handle file reading & parsing for Page 4
  const handleFileChosen = async (file: File) => {
    setUploadError(null);
    setCurrentFile(file);
    setIsParsing(true);

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      if (!firstSheetName) {
        throw new Error('Workbook contains no sheets.');
      }

      const worksheet = workbook.Sheets[firstSheetName];
      const rawData = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, { header: 1 });

      if (rawData.length < 2) {
        throw new Error('File does not contain sufficient rows or header columns.');
      }

      const headers = (rawData[0] as any[]).map(h => String(h || '').trim()).filter(Boolean);
      const rows = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet);

      setSheetHeaders(headers);
      setSheetRows(rows);

      // Automatic column heuristic matching
      const targetReq = DATASET_REQUIREMENTS[selectedDatasetType];
      const initialMappings: { excelColumn: string; mappedField: string }[] = [];

      headers.forEach(h => {
        const lowerH = h.toLowerCase().replace(/[^a-z0-9]/g, '');
        let matched = '';

        for (const reqField of targetReq.requiredFields) {
          const lowerKey = reqField.key.toLowerCase();
          const lowerLabel = reqField.label.toLowerCase().replace(/[^a-z0-9]/g, '');
          if (lowerH === lowerKey || lowerH.includes(lowerLabel) || lowerLabel.includes(lowerH)) {
            matched = reqField.key;
            break;
          }
        }
        initialMappings.push({ excelColumn: h, mappedField: matched });
      });

      setColumnMappings(initialMappings);

      // Check required fields
      const missingMandatory: string[] = [];
      targetReq.requiredFields.filter(f => f.required).forEach(reqField => {
        const isMapped = initialMappings.some(m => m.mappedField === reqField.key);
        if (!isMapped) {
          missingMandatory.push(`Mandatory column "${reqField.label}" is not mapped yet.`);
        }
      });
      setValidationIssues(missingMandatory);
      setIsParsing(false);
    } catch (err) {
      setIsParsing(false);
      setUploadError((err as Error).message || 'Failed to parse file.');
    }
  };

  const handleMappingChange = (excelCol: string, targetKey: string) => {
    setColumnMappings(prev => {
      const updated = prev.map(m => m.excelColumn === excelCol ? { ...m, mappedField: targetKey } : m);
      const targetReq = DATASET_REQUIREMENTS[selectedDatasetType];
      const issues: string[] = [];
      targetReq.requiredFields.filter(f => f.required).forEach(reqField => {
        const isMapped = updated.some(m => m.mappedField === reqField.key);
        if (!isMapped) {
          issues.push(`Mandatory column "${reqField.label}" is not mapped yet.`);
        }
      });
      setValidationIssues(issues);
      return updated;
    });
  };

  const handleConfirmDatasetImport = () => {
    if (!currentFile || sheetRows.length === 0) return;

    const mapObj: Record<string, string> = {};
    columnMappings.forEach(m => {
      if (m.mappedField && m.excelColumn) mapObj[m.mappedField] = m.excelColumn;
    });

    const mappedRows = sheetRows.map((r) => {
      const rowItem: Record<string, any> = {};
      Object.entries(mapObj).forEach(([targetKey, excelHeader]) => {
        rowItem[targetKey] = r[excelHeader];
      });
      return rowItem;
    });

    const newDataset: UploadedDatasetItem = {
      id: `ds_${Date.now()}`,
      datasetType: selectedDatasetType,
      fileName: currentFile.name,
      fileSize: `${(currentFile.size / 1024).toFixed(1)} KB`,
      totalRecords: sheetRows.length,
      validRecords: sheetRows.length - (validationIssues.length > 0 ? 1 : 0),
      invalidRecords: validationIssues.length > 0 ? 1 : 0,
      status: 'Pending Ingestion',
      uploadedAt: 'Just now',
      mappedRows,
      headers: sheetHeaders
    };

    setUploadedDatasets(prev => [newDataset, ...prev]);
    resetCurrentUpload();
  };

  const resetCurrentUpload = () => {
    setCurrentFile(null);
    setSheetHeaders([]);
    setSheetRows([]);
    setColumnMappings([]);
    setValidationIssues([]);
    setUploadError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Sample template generator
  const handleGenerateSample = () => {
    let sampleData: Record<string, any>[] = [];
    if (selectedDatasetType === 'Supplier Data') {
      sampleData = [
        { 'Supplier ID': 'SUP-01', 'Supplier Name': 'Apex Industrial Polymers', 'Location': 'Cuttack Hub, Odisha', 'Lead Time Days': 4, 'Reliability Score': 96 },
        { 'Supplier ID': 'SUP-02', 'Supplier Name': 'Paradip Chemical Terminal', 'Location': 'Paradip Port, Odisha', 'Lead Time Days': 7, 'Reliability Score': 91 },
        { 'Supplier ID': 'SUP-03', 'Supplier Name': 'Eastern Resins Ltd', 'Location': 'Haldia, WB', 'Lead Time Days': 5, 'Reliability Score': 94 }
      ];
    } else if (selectedDatasetType === 'Raw Materials and Inventory') {
      sampleData = [
        { 'Material Code': 'RM-HDPE-500', 'Material Name': 'HDPE 500 Virgin Polymer Resins', 'Usable Stock': 38.5, 'Safety Stock': 10.0, 'Unit': 'Tonnes' },
        { 'Material Code': 'RM-PP-200', 'Material Name': 'PP Copolymer High Flow', 'Usable Stock': 19.5, 'Safety Stock': 5.0, 'Unit': 'Tonnes' },
        { 'Material Code': 'RM-MB-BLK', 'Material Name': 'Black Carbon Masterbatch', 'Usable Stock': 6.5, 'Safety Stock': 2.0, 'Unit': 'Tonnes' }
      ];
    } else if (selectedDatasetType === 'Product Data') {
      sampleData = [
        { 'Product ID': 'PRD-COND-90', 'Product Name': 'HDPE Corrugated Conduit 90mm', 'Category': 'Industrial Conduit', 'Standard Price': 1420 },
        { 'Product ID': 'PRD-PIPE-50', 'Product Name': 'Rigid Pressure Pipe 50mm', 'Category': 'Pressure Pipes', 'Standard Price': 890 }
      ];
    } else if (selectedDatasetType === 'Production Data') {
      sampleData = [
        { 'Production Line': 'Extrusion Line 1', 'Assigned Product': 'HDPE Conduit 90mm', 'Rated Capacity': '1,400 kg/day', 'Line Status': 'Running' },
        { 'Production Line': 'Extrusion Line 2', 'Assigned Product': 'Rigid Pressure Pipe', 'Rated Capacity': '1,100 kg/day', 'Line Status': 'Running' }
      ];
    } else {
      sampleData = [
        { 'Order ID': 'ORD-8901', 'Customer Name': 'Tata Industrial Infrastructure', 'Product': 'HDPE Conduit 90mm', 'Order Quantity': '12,000 m', 'Delivery Date': '2026-12-15', 'Status': 'On Schedule' },
        { 'Order ID': 'ORD-8902', 'Customer Name': 'JSW Utilities Corp', 'Product': 'Rigid Pressure Pipe', 'Order Quantity': '6,500 m', 'Delivery Date': '2026-12-20', 'Status': 'On Schedule' }
      ];
    }

    const ws = XLSX.utils.json_to_sheet(sampleData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Data');
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const file = new File([blob], `${selectedDatasetType.toLowerCase().replace(/[^a-z0-9]/g, '_')}_template.xlsx`, { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    handleFileChosen(file);
  };

  // Page 2 Continue validation
  const handlePage2Continue = () => {
    if (!businessName.trim()) {
      setPage2Error('Business Name is required.');
      return;
    }
    if (!businessType.trim()) {
      setPage2Error('Please select a Business Type.');
      return;
    }
    if (!manufacturingCategory.trim()) {
      setPage2Error('Manufacturing Category is required.');
      return;
    }
    if (!manufacturingSubtype.trim()) {
      setPage2Error('Manufacturing Subtype is required.');
      return;
    }
    if (!businessLocation.trim()) {
      setPage2Error('Business Location is required.');
      return;
    }
    setPage2Error(null);
    setCurrentPage(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Final Action: Create My Workspace (persists to PostgreSQL through the API)
  const handleFinalCreateWorkspace = async () => {
    if (isSubmitting) return;

    const finalProfile: BusinessProfileData = {
      businessName: businessName.trim(),
      businessType,
      manufacturingCategory,
      manufacturingSubtype,
      businessLocation,
      website,
      productsManufactured,
      numFacilities,
      businessSize,
      numProductionLines,
      numSuppliers,
      majorRawMaterials,
      manufacturingProcess,
      uploadedDatasets
    };

    if (!finalProfile.businessName) {
      setSubmitError('Business Name is required before creating a workspace.');
      setCurrentPage(2);
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const { data } = await onboardingApi.create({
        workspace: {
          name: finalProfile.businessName,
          industry: manufacturingCategory.trim() || businessType.trim() || 'Manufacturing'
        },
        business_profile: {
          business_name: finalProfile.businessName,
          business_type: businessType.trim() || 'Manufacturing',
          manufacturing_sector: manufacturingCategory.trim() || undefined,
          manufacturing_category: manufacturingCategory.trim() || undefined,
          manufacturing_subtype: manufacturingSubtype.trim() || undefined,
          company_size: businessSize,
          business_location: businessLocation.trim() || undefined,
          website: website.trim() || undefined,
          products_manufactured: productsManufactured.trim() || undefined,
          manufacturing_facilities: numFacilities,
          production_lines: numProductionLines,
          number_of_suppliers: numSuppliers,
          major_raw_materials: majorRawMaterials.trim() || undefined,
          manufacturing_process: manufacturingProcess.trim() || undefined
        }
      });

      // PostgreSQL confirmed the write; keep only the identifier locally.
      setActiveWorkspaceId(data.workspace.id);
      onComplete(finalProfile);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : 'Could not reach the ClearView backend. Please check that the API is running and try again.';
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const stepsList = [
    { num: 1, title: 'Welcome' },
    { num: 2, title: 'Business' },
    { num: 3, title: 'Operations' },
    { num: 4, title: 'Data' },
    { num: 5, title: 'Review' }
  ];

  // ── SECTION 1: FULL MERGED SINGLE LANDING PAGE (WELCOME, OPERATIONAL REALITY, ARCHITECTURE & WORKFLOW) ──
  if (currentPage === 1) {
    return (
      <UnifiedLandingPage 
        onStartOnboarding={() => {
          setCurrentPage(2);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#111827] font-sans selection:bg-[#111827] selection:text-white flex flex-col justify-between">
      
      {/* ── Top Header: Clean, Minimal Navigation ── */}
      <header className="border-b border-[#E5E7EB] bg-white/95 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          
          {/* Logo & Branding */}
          <div className="flex items-center gap-2.5">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="1" y="1" width="22" height="22" rx="4" stroke="#111827" strokeWidth="2" />
              <path d="M7 12L10.5 8.5L14 12L10.5 15.5L7 12Z" fill="#111827" stroke="#111827" strokeWidth="1.2" />
              <path d="M13 12L16.5 8.5L20 12L16.5 15.5L13 12Z" fill="#111827" fillOpacity="0.25" stroke="#111827" strokeWidth="1" />
            </svg>
            <span className="font-bold text-lg tracking-tight text-[#111827]">ClearView</span>
            <span className="text-xs font-semibold text-[#6B7280] hidden sm:inline ml-1 font-mono">
              Manufacturing Intelligence
            </span>
          </div>

          {/* Right Navigation */}
          <div className="flex items-center gap-4 text-xs font-medium text-[#4B5563]">
            {currentPage > 1 && (
              <span className="text-[#9CA3AF] hidden sm:inline font-mono">
                Step {currentPage} of 5
              </span>
            )}
            <button 
              type="button"
              onClick={handleResetForm}
              className="text-[#6B7280] hover:text-red-600 transition-colors cursor-pointer flex items-center gap-1.5 px-2.5 py-1 rounded border border-[#E5E7EB] hover:border-red-300 hover:bg-red-50/50"
              title="Clear all fields and start with a fresh blank registration form"
            >
              <RotateCw className="w-3 h-3" />
              <span>Reset Form</span>
            </button>
            <button 
              type="button"
              onClick={() => {
                if (onExitToHome) onExitToHome();
                else setCurrentPage(1);
              }}
              className="text-[#111827] hover:underline cursor-pointer"
            >
              Homepage
            </button>
          </div>

        </div>
      </header>

      {/* ── Main Content Container ── */}
      <main className="max-w-3xl w-full mx-auto px-6 py-8 sm:py-12 flex-1">
        
        {/* ── 5-Step Progress Indicator (Consistent across all 5 pages) ── */}
        <div className="mb-10 max-w-xl mx-auto">
          <div className="flex items-center justify-between gap-2 mb-3">
            {stepsList.map(({ num, title }) => {
              const isPast = num < currentPage;
              const isCurrent = num === currentPage;

              return (
                <div key={num} className="flex-1 flex flex-col items-center">
                  <button 
                    type="button"
                    onClick={() => {
                      if (num < currentPage) {
                        setCurrentPage(num);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    disabled={num > currentPage}
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      isPast 
                        ? 'bg-[#111827] text-white cursor-pointer hover:bg-[#374151]' 
                        : isCurrent
                        ? 'bg-[#111827] text-white ring-4 ring-[#E5E7EB]'
                        : 'bg-[#F3F4F6] text-[#9CA3AF] border border-[#E5E7EB] cursor-not-allowed'
                    }`}
                  >
                    {isPast ? <Check className="w-4 h-4" /> : num}
                  </button>
                  <span className={`text-[11px] font-medium mt-1.5 hidden sm:block text-center ${
                    isCurrent ? 'text-[#111827] font-semibold' : 'text-[#9CA3AF]'
                  }`}>
                    {title}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Progress bar line */}
          <div className="w-full bg-[#E5E7EB] h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-[#111827] h-full transition-all duration-300"
              style={{ width: `${(currentPage / 5) * 100}%` }}
            />
          </div>
        </div>

        {/* ========================================================
            PAGE 2 — BUSINESS INFORMATION PAGE
        ======================================================== */}
        {currentPage === 2 && (
          <div className="space-y-6 max-w-xl mx-auto">
            
            <div className="text-center sm:text-left">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
                Tell us about your business.
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5563] mt-1.5">
                Provide basic company details so ClearView can identify matching industry benchmarks.
              </p>
            </div>

            {page2Error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{page2Error}</span>
              </div>
            )}

            {/* Structured Clean White Card */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 space-y-5 shadow-sm">
              
              {/* 1. Business Name */}
              <div>
                <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider mb-1.5">
                  Business Name *
                </label>
                <input 
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. ABC Manufacturing Pvt. Ltd."
                  className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#111827] transition-all"
                />
              </div>

              {/* 2. Business Type */}
              <div>
                <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider mb-1.5">
                  Business Type *
                </label>
                <select
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827] transition-all cursor-pointer"
                >
                  <option value="" disabled className="text-[#9CA3AF]">
                    Select your business type
                  </option>
                  <option value="Discrete Manufacturing & Polymer Extrusion">Discrete Manufacturing & Polymer Extrusion</option>
                  <option value="Process & Chemical Manufacturing">Process & Chemical Manufacturing</option>
                  <option value="Automotive & Metal Parts Fabrication">Automotive & Metal Parts Fabrication</option>
                  <option value="Consumer Goods & Food Packaging">Consumer Goods & Food Packaging</option>
                  <option value="Electronics & Assembly Operations">Electronics & Assembly Operations</option>
                  <option value="General Industrial Manufacturing">General Industrial Manufacturing</option>
                </select>
              </div>

              {/* 3. Manufacturing Category */}
              <div>
                <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider mb-1.5">
                  Manufacturing Category *
                </label>
                <input 
                  type="text"
                  value={manufacturingCategory}
                  onChange={(e) => setManufacturingCategory(e.target.value)}
                  placeholder="e.g. Plastic Pipes & Industrial Products"
                  className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#111827] transition-all"
                />
              </div>

              {/* 4. Manufacturing Subtype */}
              <div>
                <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider mb-1.5">
                  Manufacturing Subtype *
                </label>
                <input 
                  type="text"
                  value={manufacturingSubtype}
                  onChange={(e) => setManufacturingSubtype(e.target.value)}
                  placeholder="e.g. HDPE Pipe Extrusion"
                  className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#111827] transition-all"
                />
              </div>

              {/* 5. Business Location */}
              <div>
                <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider mb-1.5">
                  Business Location *
                </label>
                <input 
                  type="text"
                  value={businessLocation}
                  onChange={(e) => setBusinessLocation(e.target.value)}
                  placeholder="e.g. Cuttack Industrial Estate, Odisha, India"
                  className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#111827] transition-all"
                />
              </div>

              {/* 6. Website (optional) */}
              <div>
                <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">
                  Website (Optional)
                </label>
                <input 
                  type="text"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="e.g. https://www.example.com"
                  className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#111827] transition-all"
                />
              </div>

            </div>

            {/* Back & Continue Buttons */}
            <div className="pt-6 border-t border-[#E5E7EB] flex items-center justify-between">
              <button
                type="button"
                onClick={() => setCurrentPage(1)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#D1D5DB] text-xs font-semibold text-[#374151] hover:bg-[#F9FAFB] transition-all cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>

              <button
                type="button"
                onClick={handlePage2Continue}
                className="inline-flex items-center gap-2 px-7 py-2.5 rounded-lg bg-[#111827] text-white text-xs sm:text-sm font-semibold hover:bg-[#1F2937] shadow-sm transition-all cursor-pointer"
              >
                Continue
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        )}

        {/* ========================================================
            PAGE 3 — OPERATIONS PAGE
        ======================================================== */}
        {currentPage === 3 && (
          <div className="space-y-6 max-w-xl mx-auto">
            
            <div className="text-center sm:text-left">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
                Tell us about your operations.
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5563] mt-1.5">
                Help us understand your manufacturing facilities, suppliers, lines and product portfolio.
              </p>
            </div>

            {page3Error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{page3Error}</span>
              </div>
            )}

            {/* Structured Clean White Card */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 space-y-5 shadow-sm">
              
              {/* 1. Products Manufactured (Full Width) */}
              <div>
                <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider mb-1.5">
                  Products Manufactured *
                </label>
                <textarea 
                  rows={2}
                  value={productsManufactured}
                  onChange={(e) => setProductsManufactured(e.target.value)}
                  placeholder="e.g. HDPE Pipes, PVC Conduits, Industrial Containers"
                  className="w-full p-3.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#111827]"
                />
              </div>

              {/* 2 & 3. Facilities and Business Size (2-Column Row) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider mb-1.5">
                    Manufacturing Facilities
                  </label>
                  <input 
                    type="number"
                    min="1"
                    max="100"
                    value={numFacilities === '' ? '' : numFacilities}
                    onChange={(e) => setNumFacilities(e.target.value === '' ? '' : Math.max(1, Number(e.target.value)))}
                    placeholder="Enter number of manufacturing facilities"
                    className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#111827]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider mb-1.5">
                    Business Size
                  </label>
                  <select
                    value={businessSize}
                    onChange={(e) => setBusinessSize(e.target.value)}
                    className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827] cursor-pointer"
                  >
                    <option value="" disabled className="text-[#9CA3AF]">
                      Select business size
                    </option>
                    <option value="Small">Small (1–50 employees)</option>
                    <option value="Medium">Medium (51–250 employees)</option>
                    <option value="Large">Large (250+ employees)</option>
                  </select>
                </div>
              </div>

              {/* 4 & 5. Production Lines and Number of Suppliers (2-Column Row) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider mb-1.5">
                    Production Lines
                  </label>
                  <input 
                    type="number"
                    min="1"
                    max="200"
                    value={numProductionLines === '' ? '' : numProductionLines}
                    onChange={(e) => setNumProductionLines(e.target.value === '' ? '' : Math.max(1, Number(e.target.value)))}
                    placeholder="Enter number of production lines"
                    className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#111827]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider mb-1.5">
                    Number of Suppliers
                  </label>
                  <input 
                    type="number"
                    min="1"
                    max="500"
                    value={numSuppliers === '' ? '' : numSuppliers}
                    onChange={(e) => setNumSuppliers(e.target.value === '' ? '' : Math.max(1, Number(e.target.value)))}
                    placeholder="Enter number of suppliers"
                    className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#111827]"
                  />
                </div>
              </div>

              {/* 6. Major Raw Materials (Full Width) */}
              <div>
                <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider mb-1.5">
                  Major Raw Materials *
                </label>
                <textarea 
                  rows={2}
                  value={majorRawMaterials}
                  onChange={(e) => setMajorRawMaterials(e.target.value)}
                  placeholder="e.g. HDPE Resin, PP Granules, LDPE Granules"
                  className="w-full p-3.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#111827]"
                />
              </div>

              {/* 7. Manufacturing Process (Full Width, Optional) */}
              <div>
                <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">
                  Manufacturing Process (Optional)
                </label>
                <textarea 
                  rows={2}
                  value={manufacturingProcess}
                  onChange={(e) => setManufacturingProcess(e.target.value)}
                  placeholder="Describe your manufacturing process"
                  className="w-full p-3.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#111827]"
                />
              </div>

            </div>

            {/* Back & Continue Buttons */}
            <div className="pt-6 border-t border-[#E5E7EB] flex items-center justify-between">
              <button
                type="button"
                onClick={() => setCurrentPage(2)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#D1D5DB] text-xs font-semibold text-[#374151] hover:bg-[#F9FAFB] transition-all cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>

              <button
                type="button"
                onClick={handlePage3Continue}
                className="inline-flex items-center gap-2 px-7 py-2.5 rounded-lg bg-[#111827] text-white text-xs sm:text-sm font-semibold hover:bg-[#1F2937] shadow-sm transition-all cursor-pointer"
              >
                Continue
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        )}

        {/* ========================================================
            PAGE 4 — DATA UPLOAD PAGE
        ======================================================== */}
        {currentPage === 4 && (
          <div className="space-y-6 max-w-3xl mx-auto">
            
            <div className="text-center sm:text-left">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
                Connect your operational data.
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5563] mt-1.5">
                Upload your business data in Excel or CSV format. ClearView will automatically parse and map it to your Digital Twin.
              </p>
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-[11px] text-amber-800">
                <strong>Pending integration:</strong> uploaded files are staged in this browser for review only.
                Excel/CSV ingestion is a separate ClearView module and nothing from these files is written
                to the database in this phase.
              </div>
            </div>

            {/* Main Data Upload Container */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
              
              {/* Category Selector Tabs for the 5 Separate Streams */}
              <div>
                <label className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-2.5">
                  Select Data Stream to Upload:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {(Object.keys(DATASET_REQUIREMENTS) as PrimaryDatasetType[]).map((type) => {
                    const req = DATASET_REQUIREMENTS[type];
                    const Icon = req.icon;
                    const isSelected = selectedDatasetType === type;
                    const countForType = uploadedDatasets.filter(d => d.datasetType === type).length;

                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => {
                          setSelectedDatasetType(type);
                          resetCurrentUpload();
                        }}
                        className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                          isSelected
                            ? 'bg-[#111827] text-white border-[#111827] shadow-sm'
                            : 'bg-white text-[#374151] border-[#E5E7EB] hover:border-[#9CA3AF] hover:bg-[#F9FAFB]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <Icon className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-[#6B7280]'}`} />
                          {countForType > 0 && (
                            <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                              isSelected ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-800'
                            }`}>
                              {countForType}
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-bold leading-snug">{req.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Requirement Hint Box */}
              <div className="p-3.5 bg-[#F9FAFB] rounded-xl border border-[#E5E7EB] text-xs text-[#4B5563] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="font-semibold text-[#111827]">Required Columns for {selectedDatasetType}: </span>
                  <span className="font-mono text-[11px] text-[#6B7280] block sm:inline mt-0.5">
                    {DATASET_REQUIREMENTS[selectedDatasetType].exampleFormat}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleGenerateSample}
                  className="shrink-0 text-xs text-blue-600 hover:text-blue-800 font-semibold underline cursor-pointer"
                >
                  Load Sample Template
                </button>
              </div>

              {/* Dropzone Upload Area */}
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragOver(false);
                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    handleFileChosen(e.dataTransfer.files[0]);
                  }
                }}
                className={`p-8 border-2 border-dashed rounded-xl text-center transition-all cursor-pointer ${
                  isDragOver 
                    ? 'border-[#111827] bg-[#F3F4F6]' 
                    : 'border-[#D1D5DB] hover:border-[#111827] bg-[#FAFAFA]'
                }`}
                onClick={() => fileInputRef.current?.click()}
              >
                <input 
                  type="file"
                  ref={fileInputRef}
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleFileChosen(e.target.files[0]);
                    }
                  }}
                  accept=".xlsx,.xls,.csv"
                  className="hidden"
                />

                <div className="w-12 h-12 rounded-full bg-white border border-[#E5E7EB] mx-auto flex items-center justify-center text-[#111827] mb-3 shadow-sm">
                  {isParsing ? <RotateCw className="w-5 h-5 animate-spin" /> : <UploadCloud className="w-6 h-6" />}
                </div>

                <div className="text-sm font-bold text-[#111827]">
                  {currentFile ? currentFile.name : `Click to upload ${selectedDatasetType} file`}
                </div>
                <p className="text-xs text-[#6B7280] mt-1">
                  Drag and drop Excel (.xlsx, .xls) or CSV (.csv) here
                </p>
              </div>

              {uploadError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{uploadError}</span>
                </div>
              )}

              {/* Parsing & Column Mapping Review */}
              {currentFile && sheetRows.length > 0 && (
                <div className="p-4 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
                    <div>
                      <span className="font-bold text-xs text-[#111827] block">
                        File Parsed: {sheetRows.length} rows detected
                      </span>
                      <span className="text-[11px] text-[#6B7280]">
                        Verify column mapping below before confirming import.
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleConfirmDatasetImport}
                      className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-sm flex items-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Import {sheetRows.length} Records
                    </button>
                  </div>

                  {/* Mapping table */}
                  <div className="space-y-2">
                    <div className="text-[11px] font-semibold text-[#374151] uppercase tracking-wider">
                      Column Mappings:
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {columnMappings.map((m, idx) => (
                        <div key={idx} className="p-2 bg-white rounded border border-[#E5E7EB] flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] text-[#111827] truncate">{m.excelColumn}</span>
                          <span className="text-[#9CA3AF]">→</span>
                          <select
                            value={m.mappedField}
                            onChange={(e) => handleMappingChange(m.excelColumn, e.target.value)}
                            className="text-xs bg-[#F9FAFB] border border-[#D1D5DB] rounded px-2 py-1 text-[#111827]"
                          >
                            <option value="">(Unmapped)</option>
                            {DATASET_REQUIREMENTS[selectedDatasetType].requiredFields.map(f => (
                              <option key={f.key} value={f.key}>
                                {f.label} {f.required ? '*' : ''}
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Validation Alerts */}
                  {validationIssues.length > 0 && (
                    <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-lg text-xs space-y-1">
                      <div className="font-bold flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Column mapping notice:
                      </div>
                      <ul className="list-disc list-inside">
                        {validationIssues.map((v, i) => (
                          <li key={i}>{v}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Preview Table of first 3 records */}
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-[#111827] block">Preview Data (First 3 Rows):</span>
                    <div className="overflow-x-auto border border-[#E5E7EB] rounded-lg">
                      <table className="w-full text-left font-mono text-[11px]">
                        <thead className="bg-[#F3F4F6] text-[#4B5563]">
                          <tr>
                            {sheetHeaders.slice(0, 5).map((h, i) => (
                              <th key={i} className="py-1 px-2.5 font-semibold">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E7EB] bg-white">
                          {sheetRows.slice(0, 3).map((r, ri) => (
                            <tr key={ri}>
                              {sheetHeaders.slice(0, 5).map((h, ci) => (
                                <td key={ci} className="py-1 px-2.5">{String(r[h] ?? '')}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Import Button */}
                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={handleConfirmDatasetImport}
                      className="px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-sm flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Add Dataset to Review
                    </button>
                  </div>

                </div>
              )}

              {/* Status of All 5 Data Streams */}
              <div className="space-y-3 pt-4 border-t border-[#E5E7EB]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#111827] uppercase tracking-wider">
                    Connected Datasets ({uploadedDatasets.length}):
                  </span>
                  <span className="text-[11px] text-[#6B7280]">
                    Staged for review — not written to PostgreSQL in this phase
                  </span>
                </div>

                {uploadedDatasets.length === 0 ? (
                  <div className="p-4 bg-[#F9FAFB] border border-dashed border-[#D1D5DB] rounded-xl text-center text-xs text-[#6B7280]">
                    No datasets connected yet. Select a category above to upload your Excel or CSV files.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {uploadedDatasets.map((ds) => (
                      <div 
                        key={ds.id} 
                        className="p-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-white border border-[#D1D5DB] flex items-center justify-center text-teal-700 font-bold">
                            <FileCheck className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="font-bold text-[#111827] block">{ds.datasetType}</span>
                            <span className="text-[11px] text-[#6B7280] font-mono">
                              {ds.fileName} · {ds.totalRecords} records ({ds.fileSize})
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            {ds.status}
                          </span>
                          <button
                            type="button"
                            onClick={() => setUploadedDatasets(uploadedDatasets.filter(d => d.id !== ds.id))}
                            className="text-[#9CA3AF] hover:text-red-600 p-1 cursor-pointer"
                            title="Remove dataset"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Requirement 4.7: Upload Summary Strip at bottom of unified container */}
              <div className="pt-4 border-t border-[#E5E7EB] grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs font-mono">
                <div className="p-2.5 bg-[#F9FAFB] rounded-lg border border-[#E5E7EB]">
                  <span className="text-[10px] text-[#6B7280] block font-sans">Total Datasets</span>
                  <span className="font-bold text-sm text-[#111827]">{totalDatasetsCount}</span>
                </div>
                <div className="p-2.5 bg-[#F9FAFB] rounded-lg border border-[#E5E7EB]">
                  <span className="text-[10px] text-[#6B7280] block font-sans">Total Records</span>
                  <span className="font-bold text-sm text-[#111827]">{totalRecordsCount}</span>
                </div>
                <div className="p-2.5 bg-[#F9FAFB] rounded-lg border border-[#E5E7EB]">
                  <span className="text-[10px] text-[#6B7280] block font-sans">Staged Records</span>
                  <span className="font-bold text-sm text-emerald-700">{totalSuccessfulRecords}</span>
                </div>
                <div className="p-2.5 bg-[#F9FAFB] rounded-lg border border-[#E5E7EB]">
                  <span className="text-[10px] text-[#6B7280] block font-sans">Records with Alerts</span>
                  <span className={`font-bold text-sm ${totalRecordsWithIssues > 0 ? 'text-amber-600' : 'text-[#6B7280]'}`}>
                    {totalRecordsWithIssues}
                  </span>
                </div>
              </div>

            </div>

            {/* Back & Continue Buttons */}
            <div className="pt-6 border-t border-[#E5E7EB] flex items-center justify-between">
              <button
                type="button"
                onClick={() => setCurrentPage(3)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#D1D5DB] text-xs font-semibold text-[#374151] hover:bg-[#F9FAFB] transition-all cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentPage(5);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-xs font-medium text-[#6B7280] hover:text-[#111827] px-3 py-2 cursor-pointer"
                >
                  Skip for Now
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCurrentPage(5);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-7 py-2.5 rounded-lg bg-[#111827] text-white text-xs sm:text-sm font-semibold hover:bg-[#1F2937] shadow-sm transition-all cursor-pointer"
                >
                  Continue to Review
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

          </div>
        )}

        {/* ========================================================
            PAGE 5 — REVIEW & INTERACTIVE DIGITAL TWIN
        ======================================================== */}
        {currentPage === 5 && (
          <div className="space-y-6 max-w-3xl mx-auto">
            
            <div className="text-center sm:text-left">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
                Review your business profile.
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5563] mt-1.5">
                Review your business details and interactive digital twin before launching your workspace.
              </p>
            </div>

            {/* SECTION 1 — BUSINESS INFORMATION */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
                <h3 className="text-xs font-bold text-[#111827] uppercase tracking-wider">
                  1 · Business Information
                </h3>
                <button 
                  type="button"
                  onClick={() => {
                    setCurrentPage(2);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-xs font-semibold text-teal-700 hover:text-teal-900 flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3 h-3" />
                  Edit
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-[#6B7280] block font-medium">Business Name</span>
                  <span className="font-semibold text-[#111827] text-sm">
                    {businessName || <span className="text-[#9CA3AF] font-normal italic">Not configured</span>}
                  </span>
                </div>

                <div>
                  <span className="text-[#6B7280] block font-medium">Business Type</span>
                  <span className="font-semibold text-[#111827]">
                    {businessType || <span className="text-[#9CA3AF] font-normal italic">Not configured</span>}
                  </span>
                </div>

                <div>
                  <span className="text-[#6B7280] block font-medium">Manufacturing Category</span>
                  <span className="font-semibold text-[#111827]">
                    {manufacturingCategory || <span className="text-[#9CA3AF] font-normal italic">Not configured</span>}
                  </span>
                </div>

                <div>
                  <span className="text-[#6B7280] block font-medium">Manufacturing Subtype</span>
                  <span className="font-semibold text-[#111827]">
                    {manufacturingSubtype || <span className="text-[#9CA3AF] font-normal italic">Not configured</span>}
                  </span>
                </div>

                <div>
                  <span className="text-[#6B7280] block font-medium">Business Location</span>
                  <span className="font-semibold text-[#111827]">
                    {businessLocation || <span className="text-[#9CA3AF] font-normal italic">Not configured</span>}
                  </span>
                </div>

                <div>
                  <span className="text-[#6B7280] block font-medium">Website</span>
                  <span className="font-semibold text-[#111827]">
                    {website || <span className="text-[#9CA3AF] font-normal italic">Not specified</span>}
                  </span>
                </div>
              </div>
            </div>

            {/* SECTION 2 — BUSINESS OPERATIONS */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
                <h3 className="text-xs font-bold text-[#111827] uppercase tracking-wider">
                  2 · Operations
                </h3>
                <button 
                  type="button"
                  onClick={() => {
                    setCurrentPage(3);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-xs font-semibold text-teal-700 hover:text-teal-900 flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3 h-3" />
                  Edit
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-[#6B7280] block font-medium">Products Manufactured</span>
                  <span className="font-semibold text-[#111827]">
                    {productsManufactured || <span className="text-[#9CA3AF] font-normal italic">Not configured</span>}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                  <div className="p-2.5 bg-[#F9FAFB] rounded-lg border border-[#E5E7EB]">
                    <span className="text-[#6B7280] text-[10px] block font-medium">Facilities</span>
                    <span className="font-bold text-sm text-[#111827]">
                      {numFacilities !== '' ? numFacilities : <span className="text-xs text-[#9CA3AF] font-normal">None</span>}
                    </span>
                  </div>
                  <div className="p-2.5 bg-[#F9FAFB] rounded-lg border border-[#E5E7EB]">
                    <span className="text-[#6B7280] text-[10px] block font-medium">Size</span>
                    <span className="font-bold text-sm text-[#111827]">
                      {businessSize || <span className="text-xs text-[#9CA3AF] font-normal">None</span>}
                    </span>
                  </div>
                  <div className="p-2.5 bg-[#F9FAFB] rounded-lg border border-[#E5E7EB]">
                    <span className="text-[#6B7280] text-[10px] block font-medium">Production Lines</span>
                    <span className="font-bold text-sm text-[#111827]">
                      {numProductionLines !== '' ? numProductionLines : <span className="text-xs text-[#9CA3AF] font-normal">None</span>}
                    </span>
                  </div>
                  <div className="p-2.5 bg-[#F9FAFB] rounded-lg border border-[#E5E7EB]">
                    <span className="text-[#6B7280] text-[10px] block font-medium">Suppliers</span>
                    <span className="font-bold text-sm text-[#111827]">
                      {numSuppliers !== '' ? numSuppliers : <span className="text-xs text-[#9CA3AF] font-normal">None</span>}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-[#6B7280] block font-medium">Major Raw Materials</span>
                  <span className="font-semibold text-[#111827]">
                    {majorRawMaterials || <span className="text-[#9CA3AF] font-normal italic">Not configured</span>}
                  </span>
                </div>

                {manufacturingProcess && (
                  <div>
                    <span className="text-[#6B7280] block font-medium">Manufacturing Process</span>
                    <span className="text-[#4B5563]">{manufacturingProcess}</span>
                  </div>
                )}
              </div>
            </div>

            {/* SECTION 3 — UPLOADED DATA */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
                <h3 className="text-xs font-bold text-[#111827] uppercase tracking-wider">
                  3 · Uploaded Data ({uploadedDatasets.length})
                </h3>
                <button 
                  type="button"
                  onClick={() => {
                    setCurrentPage(4);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-xs font-semibold text-teal-700 hover:text-teal-900 flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3 h-3" />
                  Edit
                </button>
              </div>

              {uploadedDatasets.length === 0 ? (
                <div className="p-3.5 bg-[#F9FAFB] rounded-xl text-xs text-[#6B7280] border border-dashed border-[#D1D5DB]">
                  No operational datasets uploaded yet. You can import Excel/CSV files anytime inside the workspace.
                </div>
              ) : (
                <div className="space-y-2">
                  {uploadedDatasets.map((ds) => (
                    <div key={ds.id} className="p-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-[#111827] block">{ds.datasetType}</span>
                        <span className="text-[11px] text-[#6B7280] font-mono">
                          {ds.fileName} · {ds.totalRecords} records ({ds.validRecords} verified)
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        {ds.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* SECTION 4 — PROFESSIONAL MANUFACTURING DIGITAL TWIN */}
            <BusinessDigitalTwinGraph 
              supplierCount={typeof numSuppliers === 'number' && numSuppliers > 0 ? numSuppliers : undefined}
              materialCount={majorRawMaterials ? majorRawMaterials.split(/[,;\n]/).filter(Boolean).length : undefined}
              productCount={productsManufactured ? productsManufactured.split(/[,;\n]/).filter(Boolean).length : undefined}
              orderCount={uploadedDatasets.find(d => d.datasetType === 'Customer Orders' || d.datasetType === 'Sales & Customer Orders')?.mappedRows?.length}
              productionLineCount={typeof numProductionLines === 'number' && numProductionLines > 0 ? numProductionLines : undefined}
              businessName={businessName}
              majorRawMaterials={majorRawMaterials}
              productsManufactured={productsManufactured}
              manufacturingProcess={manufacturingProcess}
              suppliersList={
                uploadedDatasets.find(d => d.datasetType === 'Supplier Data' || d.datasetType === 'Supplier Information')?.mappedRows || []
              }
              materialsList={
                uploadedDatasets.find(d => d.datasetType === 'Raw Materials and Inventory' || d.datasetType === 'Raw Materials & Inventory')?.mappedRows || []
              }
              productsList={
                uploadedDatasets.find(d => d.datasetType === 'Product Data' || d.datasetType === 'Products Information')?.mappedRows || []
              }
              ordersList={
                uploadedDatasets.find(d => d.datasetType === 'Customer Orders' || d.datasetType === 'Sales & Customer Orders')?.mappedRows || []
              }
              linesList={
                uploadedDatasets.find(d => d.datasetType === 'Production Data' || d.datasetType === 'Production Schedule')?.mappedRows || []
              }
            />

            {/* Final Action Button: Create My Workspace */}
            {submitError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="pt-6 border-t border-[#E5E7EB] flex items-center justify-between">
              <button
                onClick={() => { setCurrentPage(4); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#D1D5DB] text-xs font-semibold text-[#374151] hover:bg-white disabled:opacity-50"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>

              <button
                type="button"
                onClick={handleFinalCreateWorkspace}
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-lg bg-[#111827] hover:bg-[#374151] text-white text-sm font-bold shadow-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <RotateCw className="w-4 h-4 animate-spin" />
                    Creating workspace…
                  </>
                ) : (
                  <>Create My Workspace →</>
                )}
              </button>
            </div>

          </div>
        )}

      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-[#E5E7EB] py-4 bg-white text-center text-xs text-[#9CA3AF]">
        ClearView Manufacturing Intelligence Platform · Confidential & Proprietary
      </footer>

    </div>
  );
};
