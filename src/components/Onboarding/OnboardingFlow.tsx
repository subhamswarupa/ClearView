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
  Plus
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { 
  parseExcelWorkbook, 
  extractSheetData, 
  CATEGORY_FIELD_DEFINITIONS,
  detectCategoryFromHeaders,
  getSuggestedColumnMappings,
  validateRows,
  transformRowsToEntities
} from '../../utils/excelParser';
import { 
  BusinessDataCategory, 
  UploadedDataFile,
  Supplier,
  MaterialInventoryItem,
  WarehouseLocationItem,
  ProductionLineItem,
  CustomerOrderItem,
  PurchaseOrderItem
} from '../../types';
import { BusinessDigitalTwinGraph } from './BusinessDigitalTwinGraph';
import { onboardingApi } from '../../services/onboardingApi';
import { ApiError } from '../../services/apiClient';
import { setActiveWorkspaceId } from '../../services/workspaceApi';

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
  businessSize: 'Small' | 'Medium' | 'Large';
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

export type DatasetTypeOption = 
  | 'Supplier Information'
  | 'Raw Materials & Inventory'
  | 'Products Information'
  | 'Bill of Materials (BOM)'
  | 'Production Orders'
  | 'Production Schedule'
  | 'Warehouse & Storage Information'
  | 'Purchase Orders'
  | 'Sales & Customer Orders';

export const DATASET_REQUIREMENTS: Record<DatasetTypeOption, {
  label: string;
  category: BusinessDataCategory;
  requiredFields: { key: string; label: string; required: boolean; desc: string }[];
  exampleFormat: string;
}> = {
  'Supplier Information': {
    label: 'Supplier Information',
    category: 'Suppliers',
    requiredFields: [
      { key: 'name', label: 'Supplier Name', required: true, desc: 'Official company or vendor name' },
      { key: 'id', label: 'Supplier ID', required: true, desc: 'Unique vendor reference code (e.g. SUP-01)' },
      { key: 'location', label: 'Location / Hub', required: true, desc: 'City, industrial hub or state' },
      { key: 'contactEmail', label: 'Contact Information', required: false, desc: 'Email or phone for orders' },
      { key: 'leadTimeDays', label: 'Lead Time (Days)', required: false, desc: 'Typical procurement lead time' }
    ],
    exampleFormat: 'Supplier ID | Supplier Name | Location | Contact Email | Lead Time Days'
  },
  'Raw Materials & Inventory': {
    label: 'Raw Materials & Inventory',
    category: 'Materials',
    requiredFields: [
      { key: 'code', label: 'Material ID / SKU', required: true, desc: 'Unique item or SKU identifier' },
      { key: 'name', label: 'Material Name', required: true, desc: 'Commercial resin or chemical name' },
      { key: 'usableStock', label: 'Current Stock', required: true, desc: 'Usable stock on hand' },
      { key: 'safetyStock', label: 'Storage Capacity / Buffer', required: false, desc: 'Safety floor or silo capacity' },
      { key: 'unit', label: 'Unit', required: true, desc: 'Tonnes, Kilograms, Litres' },
      { key: 'dailyBurnRate', label: 'Reorder Level / Daily Burn', required: false, desc: 'Trigger threshold for reorder' }
    ],
    exampleFormat: 'Material ID | Material Name | Current Stock | Unit | Storage Capacity | Reorder Level'
  },
  'Products Information': {
    label: 'Products Information',
    category: 'Production',
    requiredFields: [
      { key: 'product', label: 'Product Name', required: true, desc: 'Commercial finished good description' },
      { key: 'name', label: 'Product ID / SKU', required: true, desc: 'Unique product code' },
      { key: 'criticalMaterial', label: 'Product Category', required: false, desc: 'Industrial, Conduit, Consumer' }
    ],
    exampleFormat: 'Product ID | Product Name | Product Category'
  },
  'Bill of Materials (BOM)': {
    label: 'Bill of Materials (BOM)',
    category: 'Materials',
    requiredFields: [
      { key: 'name', label: 'Product ID', required: true, desc: 'Parent product or assembly ID' },
      { key: 'code', label: 'Material ID', required: true, desc: 'Constituent component or resin code' },
      { key: 'usableStock', label: 'Material Quantity Required', required: true, desc: 'Quantity required per batch/unit' }
    ],
    exampleFormat: 'Product ID | Material ID | Material Quantity Required'
  },
  'Production Orders': {
    label: 'Production Orders',
    category: 'Customer Orders',
    requiredFields: [
      { key: 'orderId', label: 'Order ID', required: true, desc: 'Internal work order or dispatch reference' },
      { key: 'product', label: 'Product ID', required: true, desc: 'Product being produced' },
      { key: 'quantity', label: 'Planned Quantity', required: true, desc: 'Volume committed for run' },
      { key: 'status', label: 'Production Status', required: false, desc: 'Running, At Risk, Scheduled' },
      { key: 'dueDate', label: 'Due Date', required: false, desc: 'Target completion date' }
    ],
    exampleFormat: 'Order ID | Product ID | Planned Quantity | Production Status | Due Date'
  },
  'Production Schedule': {
    label: 'Production Schedule',
    category: 'Production',
    requiredFields: [
      { key: 'name', label: 'Production Line', required: true, desc: 'Gantry, extruder or cell identifier' },
      { key: 'product', label: 'Product', required: true, desc: 'Assigned product name' },
      { key: 'status', label: 'Planned Start Date', required: false, desc: 'Commencement date' },
      { key: 'plannedOutput', label: 'Planned End Date', required: false, desc: 'Completion date' },
      { key: 'capacityUtilization', label: 'Planned Quantity', required: false, desc: 'Planned daily rate' }
    ],
    exampleFormat: 'Production Line | Product | Planned Start Date | Planned End Date | Planned Quantity'
  },
  'Warehouse & Storage Information': {
    label: 'Warehouse & Storage Information',
    category: 'Warehouse',
    requiredFields: [
      { key: 'name', label: 'Warehouse ID / Name', required: true, desc: 'Silo, Bay, or Depot name' },
      { key: 'zone', label: 'Storage Location / Zone', required: false, desc: 'Zone A, Bay 1, Yard' },
      { key: 'code', label: 'Material ID', required: false, desc: 'Resin stored in unit' },
      { key: 'capacityTonnes', label: 'Storage Capacity (Tonnes)', required: true, desc: 'Maximum bulk volume' },
      { key: 'utilizedTonnes', label: 'Current Stock (Tonnes)', required: true, desc: 'Current stored physical volume' }
    ],
    exampleFormat: 'Warehouse ID | Storage Location | Material ID | Storage Capacity | Current Stock'
  },
  'Purchase Orders': {
    label: 'Purchase Orders',
    category: 'Purchase Orders',
    requiredFields: [
      { key: 'poNumber', label: 'Purchase Order ID', required: true, desc: 'PO identifier' },
      { key: 'supplierName', label: 'Supplier ID / Name', required: true, desc: 'Vendor fulfilling shipment' },
      { key: 'materialCode', label: 'Material ID', required: true, desc: 'Resin or additive code' },
      { key: 'quantity', label: 'Ordered Quantity', required: true, desc: 'Volume ordered' },
      { key: 'expectedDelivery', label: 'Expected Delivery Date', required: false, desc: 'Delivery ETA' }
    ],
    exampleFormat: 'Purchase Order ID | Supplier ID | Material ID | Ordered Quantity | Expected Delivery Date'
  },
  'Sales & Customer Orders': {
    label: 'Sales & Customer Orders',
    category: 'Customer Orders',
    requiredFields: [
      { key: 'orderId', label: 'Order ID', required: true, desc: 'Contract reference' },
      { key: 'customer', label: 'Customer', required: true, desc: 'Client or buyer company' },
      { key: 'product', label: 'Product ID', required: true, desc: 'Finished good reference' },
      { key: 'quantity', label: 'Order Quantity', required: true, desc: 'Meters or units' },
      { key: 'dueDate', label: 'Delivery Date', required: false, desc: 'Contractual commitment date' },
      { key: 'status', label: 'Order Status', required: false, desc: 'On Schedule, At Risk' }
    ],
    exampleFormat: 'Order ID | Customer | Product ID | Order Quantity | Delivery Date | Order Status'
  }
};

interface OnboardingFlowProps {
  onComplete: (profile: BusinessProfileData) => void;
  onExitToHome?: () => void;
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ onComplete, onExitToHome }) => {
  // Navigation: Page 1 (Welcome), Page 2 (Business Info), Page 3 (Operations), Page 4 (Unified Upload), Page 5 (Profile Review)
  const [currentPage, setCurrentPage] = useState<number>(() => {
    const saved = localStorage.getItem('clearview_onboarding_page');
    return saved ? Math.min(5, Math.max(1, Number(saved))) : 1;
  });

  // PAGE 2 STATE — TELL US ABOUT YOUR BUSINESS
  const [businessName, setBusinessName] = useState(() => {
    const saved = localStorage.getItem('clearview_onboarding_name');
    return saved || 'Kalinga Polymers & Conduit Corp';
  });
  const [businessType, setBusinessType] = useState(() => {
    const saved = localStorage.getItem('clearview_onboarding_type');
    return saved || 'Discrete Manufacturing & Polymer Extrusion';
  });
  const [manufacturingCategory, setManufacturingCategory] = useState(() => {
    const saved = localStorage.getItem('clearview_onboarding_category');
    return saved || 'Rigid Polymer Pipes & Industrial Conduit';
  });
  const [manufacturingSubtype, setManufacturingSubtype] = useState(() => {
    const saved = localStorage.getItem('clearview_onboarding_subtype');
    return saved || 'High-Density Polyethylene & Corrugated Extrusion';
  });
  const [businessLocation, setBusinessLocation] = useState(() => {
    const saved = localStorage.getItem('clearview_onboarding_location');
    return saved || 'Cuttack Industrial Estate, Odisha, India';
  });
  const [website, setWebsite] = useState(() => {
    const saved = localStorage.getItem('clearview_onboarding_website');
    return saved || 'https://kalingapolymers.in';
  });
  const [page2Error, setPage2Error] = useState<string | null>(null);

  // PAGE 3 STATE — ABOUT YOUR OPERATIONS
  const [productsManufactured, setProductsManufactured] = useState(() => {
    const saved = localStorage.getItem('clearview_onboarding_products');
    return saved || 'HDPE Conduit 90mm, Rigid 50mm Spools, Industrial Heavy Tote Bins';
  });
  const [numFacilities, setNumFacilities] = useState<number>(() => {
    const saved = localStorage.getItem('clearview_onboarding_facilities');
    return saved ? Number(saved) : 2;
  });
  const [businessSize, setBusinessSize] = useState<'Small' | 'Medium' | 'Large'>(() => {
    const saved = localStorage.getItem('clearview_onboarding_size');
    return (saved as any) || 'Medium';
  });
  const [numProductionLines, setNumProductionLines] = useState<number>(() => {
    const saved = localStorage.getItem('clearview_onboarding_lines');
    return saved ? Number(saved) : 3;
  });
  const [numSuppliers, setNumSuppliers] = useState<number>(() => {
    const saved = localStorage.getItem('clearview_onboarding_suppliers');
    return saved ? Number(saved) : 6;
  });
  const [majorRawMaterials, setMajorRawMaterials] = useState(() => {
    const saved = localStorage.getItem('clearview_onboarding_materials');
    return saved || 'HDPE 500 Virgin Polymer Resins, PP Copolymer High Flow, LDPE Extrusion Granules, Black Carbon Masterbatch';
  });
  const [manufacturingProcess, setManufacturingProcess] = useState(() => {
    const saved = localStorage.getItem('clearview_onboarding_process');
    return saved || 'Continuous screw twin-die thermal extrusion followed by vacuum sizing, immersion cooling spray bath and automated rotary coil packaging.';
  });

  // PAGE 4 STATE — ONE UNIFIED OPERATIONAL DATA CONTAINER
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
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync state to localStorage so refresh doesn't lose anything
  useEffect(() => {
    try {
      localStorage.setItem('clearview_onboarding_page', String(currentPage));
      localStorage.setItem('clearview_onboarding_name', businessName);
      localStorage.setItem('clearview_onboarding_type', businessType);
      localStorage.setItem('clearview_onboarding_category', manufacturingCategory);
      localStorage.setItem('clearview_onboarding_subtype', manufacturingSubtype);
      localStorage.setItem('clearview_onboarding_location', businessLocation);
      localStorage.setItem('clearview_onboarding_website', website);
      localStorage.setItem('clearview_onboarding_products', productsManufactured);
      localStorage.setItem('clearview_onboarding_facilities', String(numFacilities));
      localStorage.setItem('clearview_onboarding_size', businessSize);
      localStorage.setItem('clearview_onboarding_lines', String(numProductionLines));
      localStorage.setItem('clearview_onboarding_suppliers', String(numSuppliers));
      localStorage.setItem('clearview_onboarding_materials', majorRawMaterials);
      localStorage.setItem('clearview_onboarding_process', manufacturingProcess);
      localStorage.setItem('clearview_onboarding_datasets', JSON.stringify(uploadedDatasets));
    } catch { /* ignore */ }
  }, [
    currentPage, 
    businessName, 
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
  ]);

  // Handle file chosen in Page 4 unified container
  const handleFileChosen = async (file: File) => {
    const ext = file.name.toLowerCase();
    if (!ext.endsWith('.xlsx') && !ext.endsWith('.xls') && !ext.endsWith('.csv')) {
      setUploadError('Unsupported file format. Please upload an Excel (.xlsx, .xls) or CSV (.csv) file.');
      return;
    }

    setCurrentFile(file);
    setUploadError(null);
    setIsParsing(true);

    try {
      const { workbook, sheetNames } = await parseExcelWorkbook(file);
      const data = extractSheetData(workbook, sheetNames[0]);
      setSheetHeaders(data.headers);
      setSheetRows(data.rows);

      // Map columns based on selected dataset requirements
      const targetReq = DATASET_REQUIREMENTS[selectedDatasetType];
      const initialMappings = data.headers.map(header => {
        const normHeader = header.toLowerCase().replace(/[_-]/g, ' ').trim();
        let matched = '';
        for (const reqField of targetReq.requiredFields) {
          const normField = reqField.label.toLowerCase();
          const normKey = reqField.key.toLowerCase();
          if (normHeader === normField || normHeader === normKey || normHeader.includes(normKey) || normKey.includes(normHeader)) {
            matched = reqField.key;
            break;
          }
        }
        return { excelColumn: header, mappedField: matched };
      });
      setColumnMappings(initialMappings);

      // Check required columns
      const issues: string[] = [];
      targetReq.requiredFields.filter(f => f.required).forEach(reqField => {
        const isMapped = initialMappings.some(m => m.mappedField === reqField.key);
        if (!isMapped) {
          issues.push(`Mandatory column "${reqField.label}" is not mapped yet.`);
        }
      });
      setValidationIssues(issues);
      setIsParsing(false);
    } catch (err) {
      setIsParsing(false);
      setUploadError((err as Error).message || 'Failed to parse file.');
    }
  };

  const handleMappingChange = (excelCol: string, targetKey: string) => {
    setColumnMappings(prev => {
      const updated = prev.map(m => m.excelColumn === excelCol ? { ...m, mappedField: targetKey } : m);
      // Re-verify required fields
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

  // Confirm Import for current dataset in unified container
  const handleConfirmDatasetImport = () => {
    if (!currentFile || sheetRows.length === 0) return;

    const mapObj: Record<string, string> = {};
    columnMappings.forEach(m => {
      if (m.mappedField && m.excelColumn) mapObj[m.mappedField] = m.excelColumn;
    });

    // Transform into clean row objects
    const mappedRows = sheetRows.map((r, i) => {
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

  // Generate Sample File for quick 1-click test in Unified Container
  const handleGenerateSample = () => {
    let sampleData: Record<string, any>[] = [];
    if (selectedDatasetType === 'Warehouse & Storage Information') {
      sampleData = [
        { 'Warehouse ID': 'Silo 1 - North Polymer Tank', 'Storage Location': 'Zone B - Yard 1', 'Material ID': 'RM-HDPE-500', 'Storage Capacity': 50, 'Current Stock': 38.5 },
        { 'Warehouse ID': 'Silo 2 - Extrusion Bulk Silo', 'Storage Location': 'Zone B - Yard 2', 'Material ID': 'RM-HDPE-BLOW', 'Storage Capacity': 40, 'Current Stock': 36.8 },
        { 'Warehouse ID': 'Warehouse Bay 3 - Bagged Virgin Resins', 'Storage Location': 'Zone B - Building 2', 'Material ID': 'RM-PP-200', 'Storage Capacity': 30, 'Current Stock': 19.5 },
        { 'Warehouse ID': 'Warehouse Bay 4 - Additives & Masterbatches', 'Storage Location': 'Zone B - Climate Bay', 'Material ID': 'RM-MB-BLK', 'Storage Capacity': 25, 'Current Stock': 6.5 }
      ];
    } else if (selectedDatasetType === 'Production Orders') {
      sampleData = [
        { 'Order ID': 'PO#4401', 'Product ID': '50mm Conduit Spools', 'Planned Quantity': '15,000 m', 'Production Status': 'At Risk', 'Due Date': 'Nov 24' },
        { 'Order ID': 'PO#4409', 'Product ID': 'HDPE Conduit 90mm', 'Planned Quantity': '12,000 m', 'Production Status': 'At Risk', 'Due Date': 'Nov 28' },
        { 'Order ID': 'PO#4412', 'Product ID': 'Rigid Containers', 'Planned Quantity': '8,000 units', 'Production Status': 'At Risk', 'Due Date': 'Dec 02' }
      ];
    } else {
      sampleData = [
        { 'Supplier ID': 'SUP-05', 'Supplier Name': 'Kolkata Petro-Logistics', 'Location': 'Haldia, WB', 'Contact Information': 'dispatch@kolkatapetro.in', 'Lead Time Days': 5 },
        { 'Supplier ID': 'SUP-06', 'Supplier Name': 'Barbil Industrial Packaging', 'Location': 'Barbil, Odisha', 'Contact Information': 'orders@barbilpack.in', 'Lead Time Days': 3 }
      ];
    }

    const ws = XLSX.utils.json_to_sheet(sampleData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'SampleData');
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const file = new File([blob], `${selectedDatasetType.toLowerCase().replace(/[^a-z0-9]/g, '_')}_sample.xlsx`, { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    handleFileChosen(file);
  };

  // Calculations for Page 4 summary
  const totalDatasetsCount = uploadedDatasets.length;
  const totalRecordsCount = uploadedDatasets.reduce((acc, d) => acc + d.totalRecords, 0);
  const totalSuccessfulRecords = uploadedDatasets.reduce((acc, d) => acc + d.validRecords, 0);
  const totalRecordsWithIssues = uploadedDatasets.reduce((acc, d) => acc + d.invalidRecords, 0);

  // Validate Page 2 navigation
  const handlePage2Continue = () => {
    if (!businessName.trim()) {
      setPage2Error('Business Name is required.');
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

  return (
    <div className="min-h-screen bg-[#FBFBFA] text-[#111827] font-sans selection:bg-[#111827] selection:text-white flex flex-col justify-between">
      
      {/* Top Header - Cream Minimal Navigation */}
      <header className="border-b border-[#E5E7EB] bg-[#FBFBFA]/95 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          
          {/* Top-Left Minimal ClearView Branding */}
          <div className="flex items-center gap-2.5">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="1" y="1" width="22" height="22" rx="4" stroke="#111827" strokeWidth="2" />
              <path d="M7 12L10.5 8.5L14 12L10.5 15.5L7 12Z" fill="#111827" stroke="#111827" strokeWidth="1.2" />
              <path d="M13 12L16.5 8.5L20 12L16.5 15.5L13 12Z" fill="#111827" fillOpacity="0.25" stroke="#111827" strokeWidth="1" />
            </svg>
            <span className="font-bold text-lg tracking-tight text-[#111827]">ClearView</span>
          </div>

          {/* Top-Right Homepage Navigation */}
          <div className="flex items-center gap-4 text-xs font-medium text-[#4B5563]">
            {currentPage > 1 && (
              <span className="text-[#9CA3AF] hidden sm:inline font-mono">
                Step {currentPage} of 5
              </span>
            )}
            <button 
              onClick={() => {
                if (onExitToHome) onExitToHome();
                else setCurrentPage(1);
              }}
              className="text-[#111827] hover:underline"
            >
              Homepage
            </button>
          </div>

        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-3xl w-full mx-auto px-6 py-10 sm:py-14 flex-1">
        
        {/* Five-Step Progress Indicator (Always visible on Pages 1 through 5) */}
        <div className="mb-10 max-w-xl mx-auto">
          <div className="flex items-center justify-between gap-2 mb-3">
            {[1, 2, 3, 4, 5].map((s) => {
              const isPast = s < currentPage;
              const isCurrent = s === currentPage;

              return (
                <div key={s} className="flex-1 flex flex-col items-center">
                  <div 
                    onClick={() => {
                      // Allow jumping backward to previously filled steps
                      if (s < currentPage) setCurrentPage(s);
                    }}
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      s < currentPage ? 'cursor-pointer hover:scale-105' : ''
                    } ${
                      isPast 
                        ? 'bg-[#111827] text-white shadow-sm' 
                        : isCurrent
                        ? 'bg-[#111827] text-white ring-4 ring-[#E5E7EB]'
                        : 'bg-[#F3F4F6] text-[#9CA3AF] border border-[#E5E7EB]'
                    }`}
                  >
                    {isPast ? <Check className="w-4 h-4" /> : s}
                  </div>
                  <span className={`text-[11px] font-medium mt-1.5 hidden sm:block text-center ${
                    isCurrent ? 'text-[#111827] font-semibold' : 'text-[#9CA3AF]'
                  }`}>
                    {s === 1 && 'Welcome'}
                    {s === 2 && 'Business'}
                    {s === 3 && 'Operations'}
                    {s === 4 && 'Data'}
                    {s === 5 && 'Review'}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="w-full bg-[#E5E7EB] h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-[#111827] h-full transition-all duration-300"
              style={{ width: `${(currentPage / 5) * 100}%` }}
            />
          </div>
        </div>

        {/* ========================================================
            PAGE 1 — WELCOME PAGE
        ======================================================== */}
        {currentPage === 1 && (
          <div className="text-center max-w-xl mx-auto space-y-7 py-8 animate-fadeIn">
            
            <div className="space-y-4">
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111827] leading-tight">
                Let's understand your business.
              </h1>
              
              <p className="text-base text-[#4B5563] leading-relaxed max-w-lg mx-auto">
                Set up your business workspace so ClearView can understand your operations, connect your data and help you make better business decisions.
              </p>
            </div>

            <div className="pt-3 space-y-3">
              <button
                onClick={() => {
                  setCurrentPage(2);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-lg bg-[#111827] hover:bg-[#374151] text-white text-sm font-semibold transition-all shadow-md hover:-translate-y-0.5"
              >
                Set up my business →
              </button>

              <span className="block text-xs text-[#6B7280]">
                Takes about 3 minutes.
              </span>
            </div>

            {/* Subtle trust icons */}
            <div className="pt-10 border-t border-[#E5E7EB] grid grid-cols-3 gap-4 text-xs text-[#6B7280]">
              <div className="space-y-1">
                <span className="font-semibold text-[#111827] block">Local Private Twin</span>
                <span>Zero proprietary data leaks</span>
              </div>
              <div className="space-y-1">
                <span className="font-semibold text-[#111827] block">Deterministic</span>
                <span>Exact math, zero hallucination</span>
              </div>
              <div className="space-y-1">
                <span className="font-semibold text-[#111827] block">Excel / CSV Ready</span>
                <span>Connect your real spreadsheets</span>
              </div>
            </div>

          </div>
        )}

        {/* ========================================================
            PAGE 2 — TELL US ABOUT YOUR BUSINESS
        ======================================================== */}
        {currentPage === 2 && (
          <div className="space-y-6 max-w-xl mx-auto animate-fadeIn">
            
            <div>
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

            <div className="space-y-4">
              
              {/* 1. Business Name */}
              <div>
                <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider mb-1.5">
                  1. Business Name *
                </label>
                <input 
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Kalinga Polymers & Conduit Corp"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827] transition-all"
                />
              </div>

              {/* 2. Business Type */}
              <div>
                <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider mb-1.5">
                  2. Business Type *
                </label>
                <select
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827] transition-all"
                >
                  <option value="Discrete Manufacturing & Polymer Extrusion">Discrete Manufacturing & Polymer Extrusion</option>
                  <option value="Process & Chemical Manufacturing">Process & Chemical Manufacturing</option>
                  <option value="Automotive & Metal Parts Fabrication">Automotive & Metal Parts Fabrication</option>
                  <option value="Consumer Goods & Food Packaging">Consumer Goods & Food Packaging</option>
                  <option value="Electronics & Assembly Operations">Electronics & Assembly Operations</option>
                  <option value="Other Industrial Manufacturing">Other Industrial Manufacturing</option>
                </select>
              </div>

              {/* 3. Manufacturing Category */}
              <div>
                <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider mb-1.5">
                  3. Manufacturing Category *
                </label>
                <input 
                  type="text"
                  value={manufacturingCategory}
                  onChange={(e) => setManufacturingCategory(e.target.value)}
                  placeholder="e.g. Rigid Polymer Pipes & Industrial Conduit"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827] transition-all"
                />
              </div>

              {/* 4. Manufacturing Subtype */}
              <div>
                <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider mb-1.5">
                  4. Manufacturing Subtype *
                </label>
                <input 
                  type="text"
                  value={manufacturingSubtype}
                  onChange={(e) => setManufacturingSubtype(e.target.value)}
                  placeholder="e.g. High-Density Polyethylene & Corrugated Extrusion"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827] transition-all"
                />
              </div>

              {/* 5. Business Location */}
              <div>
                <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider mb-1.5">
                  5. Business Location *
                </label>
                <input 
                  type="text"
                  value={businessLocation}
                  onChange={(e) => setBusinessLocation(e.target.value)}
                  placeholder="e.g. Cuttack Industrial Estate, Odisha, India"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827] transition-all"
                />
              </div>

              {/* 6. Website (optional) */}
              <div>
                <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">
                  6. Website (Optional)
                </label>
                <input 
                  type="text"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="e.g. https://kalingapolymers.in"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827] transition-all"
                />
              </div>

            </div>

            {/* Back & Continue Buttons */}
            <div className="pt-6 border-t border-[#E5E7EB] flex items-center justify-between">
              <button
                onClick={() => setCurrentPage(1)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#D1D5DB] text-xs font-semibold text-[#374151] hover:bg-white"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>

              <button
                onClick={handlePage2Continue}
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-lg bg-[#111827] text-xs font-semibold text-white hover:bg-[#374151] shadow-sm"
              >
                Continue
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        )}

        {/* ========================================================
            PAGE 3 — ABOUT YOUR OPERATIONS
        ======================================================== */}
        {currentPage === 3 && (
          <div className="space-y-6 max-w-xl mx-auto animate-fadeIn">
            
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
                Tell us about your operations.
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5563] mt-1.5">
                Help us understand how your manufacturing business operates.
              </p>
            </div>

            <div className="space-y-4">
              
              {/* 1. Products Manufactured */}
              <div>
                <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider mb-1.5">
                  1. Products Manufactured * (Text Area)
                </label>
                <textarea 
                  rows={2}
                  value={productsManufactured}
                  onChange={(e) => setProductsManufactured(e.target.value)}
                  placeholder="e.g. HDPE Conduit 90mm, Rigid 50mm Spools, Industrial Heavy Tote Bins"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827]"
                />
              </div>

              {/* 2 & 3. Facilities and Business Size */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider mb-1.5">
                    2. Manufacturing Facilities
                  </label>
                  <input 
                    type="number"
                    min="1"
                    max="50"
                    value={numFacilities}
                    onChange={(e) => setNumFacilities(Math.max(1, Number(e.target.value)))}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider mb-1.5">
                    3. Business Size
                  </label>
                  <select
                    value={businessSize}
                    onChange={(e) => setBusinessSize(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827]"
                  >
                    <option value="Small">Small (1–50 employees)</option>
                    <option value="Medium">Medium (51–250 employees)</option>
                    <option value="Large">Large (250+ employees)</option>
                  </select>
                </div>
              </div>

              {/* 4 & 5. Production Lines and Number of Suppliers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider mb-1.5">
                    4. Production Lines
                  </label>
                  <input 
                    type="number"
                    min="1"
                    max="100"
                    value={numProductionLines}
                    onChange={(e) => setNumProductionLines(Math.max(1, Number(e.target.value)))}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider mb-1.5">
                    5. Number of Suppliers
                  </label>
                  <input 
                    type="number"
                    min="1"
                    max="200"
                    value={numSuppliers}
                    onChange={(e) => setNumSuppliers(Math.max(1, Number(e.target.value)))}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827]"
                  />
                </div>
              </div>

              {/* 6. Major Raw Materials */}
              <div>
                <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider mb-1.5">
                  6. Major Raw Materials * (Text Area)
                </label>
                <textarea 
                  rows={2}
                  value={majorRawMaterials}
                  onChange={(e) => setMajorRawMaterials(e.target.value)}
                  placeholder="e.g. HDPE 500 Virgin Polymer Resins, PP Copolymer High Flow, LDPE Granules"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827]"
                />
              </div>

              {/* 7. Manufacturing Process (optional) */}
              <div>
                <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">
                  7. Manufacturing Process (Optional description)
                </label>
                <textarea 
                  rows={2}
                  value={manufacturingProcess}
                  onChange={(e) => setManufacturingProcess(e.target.value)}
                  placeholder="Briefly describe your production conversion steps..."
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827]"
                />
              </div>

            </div>

            {/* Back & Continue Buttons */}
            <div className="pt-6 border-t border-[#E5E7EB] flex items-center justify-between">
              <button
                onClick={() => setCurrentPage(2)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#D1D5DB] text-xs font-semibold text-[#374151] hover:bg-white"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>

              <button
                onClick={() => {
                  setCurrentPage(4);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-lg bg-[#111827] text-xs font-semibold text-white hover:bg-[#374151] shadow-sm"
              >
                Continue
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        )}

        {/* ========================================================
            PAGE 4 — ONE UNIFIED OPERATIONAL DATA CONTAINER
        ======================================================== */}
        {currentPage === 4 && (
          <div className="space-y-6 animate-fadeIn">
            
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
                Connect your operational data.
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5563] mt-1.5">
                Upload your business data in one place. Select the dataset you want to import, upload your Excel or CSV file, and ClearView will organise it according to your business requirements.
              </p>
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-[11px] text-amber-800">
                <strong>Pending integration:</strong> uploaded files are staged in this browser for review only.
                Excel/CSV ingestion is a separate ClearView module and nothing from these files is written
                to the database in this phase.
              </div>
            </div>

            {/* CRITICAL REQUIREMENT 4.1: ONLY ONE LARGE, CENTRAL DATA MANAGEMENT CONTAINER */}
            <div className="bg-white border-2 border-[#E5E7EB] rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
              
              {/* Top Selector: Dataset Type Dropdown */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-[#E5E7EB]">
                <div>
                  <label className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1">
                    Select Dataset to Import:
                  </label>
                  <span className="text-xs text-[#6B7280]">
                    Choose the business category you are connecting.
                  </span>
                </div>

                <select
                  value={selectedDatasetType}
                  onChange={(e) => {
                    setSelectedDatasetType(e.target.value as DatasetTypeOption);
                    resetCurrentUpload();
                  }}
                  className="px-3.5 py-2 bg-[#F9FAFB] border border-[#D1D5DB] rounded-lg text-xs sm:text-sm font-semibold text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827]"
                >
                  <option value="Supplier Information">1. Supplier Information</option>
                  <option value="Raw Materials & Inventory">2. Raw Materials & Inventory</option>
                  <option value="Products Information">3. Products Information</option>
                  <option value="Bill of Materials (BOM)">4. Bill of Materials (BOM)</option>
                  <option value="Production Orders">5. Production Orders</option>
                  <option value="Production Schedule">6. Production Schedule</option>
                  <option value="Warehouse & Storage Information">7. Warehouse & Storage Information</option>
                  <option value="Purchase Orders">8. Purchase Orders</option>
                  <option value="Sales & Customer Orders">9. Sales & Customer Orders</option>
                </select>
              </div>

              {/* Requirement 4.2 & 4.3: Dynamic Expected Columns & Format for Selected Dataset */}
              <div className="p-4 bg-[#F9FAFB] rounded-xl border border-[#E5E7EB] space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#111827] flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-teal-600" />
                    Expected Schema for: {selectedDatasetType}
                  </span>
                  <button 
                    onClick={handleGenerateSample}
                    className="text-xs text-teal-700 hover:text-teal-900 font-semibold underline flex items-center gap-1"
                  >
                    1-Click Load Sample Excel
                  </button>
                </div>
                
                <div className="flex flex-wrap gap-1.5">
                  {DATASET_REQUIREMENTS[selectedDatasetType].requiredFields.map((f, i) => (
                    <span 
                      key={i} 
                      className={`px-2 py-0.5 rounded text-[11px] font-mono ${
                        f.required 
                          ? 'bg-white border border-[#111827] font-semibold text-[#111827]' 
                          : 'bg-white border border-[#D1D5DB] text-[#6B7280]'
                      }`}
                      title={f.desc}
                    >
                      {f.label} {f.required && '*'}
                    </span>
                  ))}
                </div>

                <div className="text-[11px] text-[#6B7280] font-mono pt-1">
                  Format: {DATASET_REQUIREMENTS[selectedDatasetType].exampleFormat}
                </div>
              </div>

              {/* Hidden file input */}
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

              {/* Central Drag-and-Drop Upload Area */}
              {!currentFile ? (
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
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                    isDragOver 
                      ? 'border-[#111827] bg-[#F3F4F6]' 
                      : 'border-[#D1D5DB] hover:border-[#111827] hover:bg-[#FBFBFA]'
                  }`}
                >
                  <UploadCloud className="w-10 h-10 text-[#6B7280] mx-auto mb-2" />
                  <p className="text-sm font-bold text-[#111827]">
                    Drag and drop your Excel or CSV file here
                  </p>
                  <p className="text-xs text-[#6B7280] mt-1">
                    or click Browse Files on your computer
                  </p>
                  <span className="inline-block mt-3 px-2 py-0.5 rounded bg-[#F3F4F6] text-[10px] font-mono text-[#6B7280]">
                    Supports .xlsx, .xls and .csv
                  </span>
                </div>
              ) : (
                <div className="space-y-4 border border-[#E5E7EB] rounded-xl p-5 bg-[#FBFBFA]">
                  
                  {/* File Metadata Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                        <FileSpreadsheet className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-[#111827] block">{currentFile.name}</span>
                        <span className="text-[11px] text-[#6B7280]">
                          {(currentFile.size / 1024).toFixed(1)} KB · {sheetRows.length} rows read
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={resetCurrentUpload}
                      className="text-xs text-red-600 hover:underline"
                    >
                      Remove File
                    </button>
                  </div>

                  {/* Column Mapping Table */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-[#111827] uppercase tracking-wider block">
                      Align Columns for {selectedDatasetType}
                    </span>
                    <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                      {columnMappings.map((mapping, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2 bg-white rounded border border-[#E5E7EB] text-xs">
                          <span className="font-mono text-[#111827] truncate max-w-[160px]">
                            {mapping.excelColumn}
                          </span>
                          <span className="text-[#9CA3AF]">→</span>
                          <select
                            value={mapping.mappedField}
                            onChange={(e) => handleMappingChange(mapping.excelColumn, e.target.value)}
                            className="bg-[#F9FAFB] border border-[#D1D5DB] rounded px-2 py-1 text-xs text-[#111827] font-semibold"
                          >
                            <option value="">-- Ignore Column --</option>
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

              {/* Requirement 4.5: Compact List of Uploaded Datasets inside the SAME unified container */}
              <div className="space-y-3 pt-4 border-t border-[#E5E7EB]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#111827] uppercase tracking-wider">
                    Datasets Connected Inside Workspace ({uploadedDatasets.length}):
                  </span>
                  <span className="text-[11px] text-[#6B7280]">
                    Staged for review — not written to PostgreSQL in this phase
                  </span>
                </div>

                {uploadedDatasets.length === 0 ? (
                  <div className="p-4 bg-[#F9FAFB] border border-dashed border-[#D1D5DB] rounded-xl text-center text-xs text-[#6B7280]">
                    No datasets connected yet. Select a dataset above and upload your Excel or CSV file.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {uploadedDatasets.map((ds) => (
                      <div 
                        key={ds.id} 
                        className="p-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-7 h-7 rounded-lg bg-white border border-[#D1D5DB] flex items-center justify-center text-teal-700 font-bold">
                            <FileCheck className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="font-bold text-[#111827] block">{ds.datasetType}</span>
                            <span className="text-[11px] text-[#6B7280] font-mono">
                              {ds.fileName} · {ds.totalRecords} records ({ds.fileSize})
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            {ds.status}
                          </span>

                          <button
                            onClick={() => setUploadedDatasets(uploadedDatasets.filter(d => d.id !== ds.id))}
                            className="text-[#9CA3AF] hover:text-red-600 p-1"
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

            {/* Requirement 4.8: Navigation Buttons */}
            <div className="pt-6 border-t border-[#E5E7EB] flex items-center justify-between">
              <button
                onClick={() => setCurrentPage(3)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#D1D5DB] text-xs font-semibold text-[#374151] hover:bg-white"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    setCurrentPage(5);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-xs font-medium text-[#6B7280] hover:text-[#111827] px-3 py-2"
                >
                  Skip for Now
                </button>

                <button
                  onClick={() => {
                    setCurrentPage(5);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-lg bg-[#111827] text-xs font-semibold text-white hover:bg-[#374151] shadow-sm"
                >
                  Continue to Review
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

          </div>
        )}

        {/* ========================================================
            PAGE 5 — REVIEW YOUR BUSINESS PROFILE
        ======================================================== */}
        {currentPage === 5 && (
          <div className="space-y-6 animate-fadeIn">
            
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
                Review your business profile.
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5563] mt-1.5">
                Here's what we have. Review your information and make any changes before creating your workspace.
              </p>
            </div>

            {/* SECTION A — BUSINESS INFORMATION */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
                <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider">
                  Section A · Business Information
                </h3>
                <button 
                  onClick={() => setCurrentPage(2)}
                  className="text-xs font-semibold text-teal-700 hover:text-teal-900 flex items-center gap-1"
                >
                  <Edit3 className="w-3 h-3" />
                  Edit
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[#6B7280] block font-medium">Business Name</span>
                  <span className="font-semibold text-[#111827] text-sm">{businessName}</span>
                </div>

                <div>
                  <span className="text-[#6B7280] block font-medium">Business Type</span>
                  <span className="font-semibold text-[#111827]">{businessType}</span>
                </div>

                <div>
                  <span className="text-[#6B7280] block font-medium">Manufacturing Category</span>
                  <span className="font-semibold text-[#111827]">{manufacturingCategory}</span>
                </div>

                <div>
                  <span className="text-[#6B7280] block font-medium">Manufacturing Subtype</span>
                  <span className="font-semibold text-[#111827]">{manufacturingSubtype}</span>
                </div>

                <div>
                  <span className="text-[#6B7280] block font-medium">Business Location</span>
                  <span className="font-semibold text-[#111827]">{businessLocation}</span>
                </div>

                <div>
                  <span className="text-[#6B7280] block font-medium">Website</span>
                  <span className="font-semibold text-[#111827]">{website || 'Not specified'}</span>
                </div>
              </div>
            </div>

            {/* SECTION B — BUSINESS OPERATIONS */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
                <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider">
                  Section B · Business Operations
                </h3>
                <button 
                  onClick={() => setCurrentPage(3)}
                  className="text-xs font-semibold text-teal-700 hover:text-teal-900 flex items-center gap-1"
                >
                  <Edit3 className="w-3 h-3" />
                  Edit
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-[#6B7280] block font-medium">Products Manufactured</span>
                  <span className="font-semibold text-[#111827]">{productsManufactured}</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                  <div className="p-2 bg-[#F9FAFB] rounded border border-[#E5E7EB]">
                    <span className="text-[#6B7280] text-[10px] block">Facilities</span>
                    <span className="font-bold text-sm text-[#111827]">{numFacilities}</span>
                  </div>
                  <div className="p-2 bg-[#F9FAFB] rounded border border-[#E5E7EB]">
                    <span className="text-[#6B7280] text-[10px] block">Size</span>
                    <span className="font-bold text-sm text-[#111827]">{businessSize}</span>
                  </div>
                  <div className="p-2 bg-[#F9FAFB] rounded border border-[#E5E7EB]">
                    <span className="text-[#6B7280] text-[10px] block">Lines</span>
                    <span className="font-bold text-sm text-[#111827]">{numProductionLines}</span>
                  </div>
                  <div className="p-2 bg-[#F9FAFB] rounded border border-[#E5E7EB]">
                    <span className="text-[#6B7280] text-[10px] block">Suppliers</span>
                    <span className="font-bold text-sm text-[#111827]">{numSuppliers}</span>
                  </div>
                </div>

                <div>
                  <span className="text-[#6B7280] block font-medium">Major Raw Materials</span>
                  <span className="font-semibold text-[#111827]">{majorRawMaterials}</span>
                </div>

                {manufacturingProcess && (
                  <div>
                    <span className="text-[#6B7280] block font-medium">Manufacturing Process</span>
                    <span className="text-[#4B5563]">{manufacturingProcess}</span>
                  </div>
                )}
              </div>
            </div>

            {/* SECTION C — OPERATIONAL DATA */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
                <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider">
                  Section C · Operational Datasets ({uploadedDatasets.length})
                </h3>
                <button 
                  onClick={() => setCurrentPage(4)}
                  className="text-xs font-semibold text-teal-700 hover:text-teal-900 flex items-center gap-1"
                >
                  <Edit3 className="w-3 h-3" />
                  Edit
                </button>
              </div>

              {uploadedDatasets.length === 0 ? (
                <div className="p-3 bg-[#F9FAFB] rounded-lg text-xs text-[#6B7280]">
                  No operational datasets uploaded yet. You can import them anytime inside Data Management.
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

            {/* SECTION D — YOUR BUSINESS DIGITAL TWIN (Interactive Graphical Representation) */}
            <BusinessDigitalTwinGraph 
              supplierCount={numSuppliers || 4}
              materialCount={majorRawMaterials ? majorRawMaterials.split(',').length : 4}
              productCount={productsManufactured ? productsManufactured.split(',').length : 3}
              orderCount={4}
              productionLineCount={numProductionLines || 3}
              suppliersList={uploadedDatasets.find(d => d.datasetType === 'Supplier Information')?.mappedRows}
              materialsList={uploadedDatasets.find(d => d.datasetType === 'Raw Materials & Inventory')?.mappedRows}
              productsList={uploadedDatasets.find(d => d.datasetType === 'Products Information')?.mappedRows}
              ordersList={uploadedDatasets.find(d => d.datasetType === 'Sales & Customer Orders' || d.datasetType === 'Production Orders')?.mappedRows}
              linesList={uploadedDatasets.find(d => d.datasetType === 'Production Schedule')?.mappedRows}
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
                onClick={() => setCurrentPage(4)}
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#D1D5DB] text-xs font-semibold text-[#374151] hover:bg-white disabled:opacity-50"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>

              <button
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

      {/* Footer */}
      <footer className="border-t border-[#E5E7EB] py-4 bg-[#FBFBFA] text-center text-xs text-[#9CA3AF]">
        ClearView Manufacturing Intelligence Platform · Confidential & Proprietary
      </footer>

    </div>
  );
};
