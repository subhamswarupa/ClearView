import React, { useState } from 'react';
import { 
  Building2, 
  UploadCloud, 
  FileSpreadsheet, 
  Cpu, 
  Radar, 
  Sliders, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  Sparkles, 
  ShieldCheck, 
  Layers, 
  Factory, 
  MapPin, 
  Check, 
  X, 
  Plus, 
  Trash2,
  AlertTriangle,
  HelpCircle,
  FileCheck,
  ChevronRight
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { parseExcelWorkbook, extractSheetData } from '../../utils/excelParser';

export interface BusinessProfile {
  businessName: string;
  businessType: string;
  manufacturingCategory: string;
  location: string;
  facilities: string[];
  productionLines: string[];
  rawMaterials: string[];
  finishedProducts: string[];
  suppliers: string[];
  warehouseLocations: string[];
  uploadedFiles: { filename: string; rowCount: number; category: string }[];
  monitoringTopics: {
    supplierDisruptions: boolean;
    rawMaterialFluctuations: boolean;
    weatherEvents: boolean;
    transportationLogistics: boolean;
    regulatoryTrade: boolean;
    customKeywords: string[];
  };
  operationalRules: {
    minCashReserveFloor: number;
    maxProcurementLeadTimeDays: number;
    safetyStockCoverDays: number;
    minSupplierReliability: number;
    autoEscalateDaysThreshold: number;
  };
}

interface OnboardingWizardProps {
  onComplete: (profile: BusinessProfile) => void;
  onExit: () => void;
}

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({ onComplete, onExit }) => {
  const [currentStep, setCurrentStep] = useState<number>(1);

  // STEP 1 STATE
  const [businessName, setBusinessName] = useState('Kalinga Polymers & Conduit Corp');
  const [businessType, setBusinessType] = useState('Discrete Manufacturing & Polymer Extrusion');
  const [manufacturingCategory, setManufacturingCategory] = useState('Rigid Polymer Pipes & Industrial Conduit');
  const [location, setLocation] = useState('Cuttack Industrial Estate, Odisha, India');
  const [step1Error, setStep1Error] = useState<string | null>(null);

  // STEP 2 STATE (DATA CONNECT)
  const [uploadedFiles, setUploadedFiles] = useState<{ filename: string; rowCount: number; category: string }[]>([
    { filename: 'kalinga_polymer_master_bom.xlsx', rowCount: 42, category: 'Materials & BOM' },
    { filename: 'odisha_regional_suppliers.csv', rowCount: 16, category: 'Suppliers' }
  ]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  // STEP 3 STATE (DIGITAL TWIN)
  const [facilities, setFacilities] = useState<string[]>([
    'Plant 1 — Main Polymer Extrusion Facility (Cuttack)',
    'Facility 2 — Central Raw Resins Holding Yard (Choudwar)'
  ]);
  const [newFacility, setNewFacility] = useState('');

  const [productionLines, setProductionLines] = useState<string[]>([
    'Extrusion Line 1 (Single-Wall Conduit)',
    'Extrusion Line 2 (Heavy-Duty Double-Wall Corrugated)',
    'Injection Moulding Line 3 (Fittings & Bins)'
  ]);
  const [newLine, setNewLine] = useState('');

  const [rawMaterials, setRawMaterials] = useState<string[]>([
    'HDPE 500 Virgin Polymer Resins',
    'PP Copolymer High Flow',
    'LDPE Extrusion Granules',
    'Black Carbon Masterbatch #B01'
  ]);
  const [newMaterial, setNewMaterial] = useState('');

  const [suppliers, setSuppliers] = useState<string[]>([
    'Supplier Y (Paradip Polymers)',
    'Supplier Z (Apex Polymers)',
    'Kalinga Resins & Additives'
  ]);
  const [newSupplier, setNewSupplier] = useState('');

  // STEP 4 STATE (INTELLIGENCE MONITORING)
  const [supplierDisruptions, setSupplierDisruptions] = useState(true);
  const [rawMaterialFluctuations, setRawMaterialFluctuations] = useState(true);
  const [weatherEvents, setWeatherEvents] = useState(true);
  const [transportationLogistics, setTransportationLogistics] = useState(true);
  const [regulatoryTrade, setRegulatoryTrade] = useState(false);
  const [customKeywords, setCustomKeywords] = useState<string[]>(['Paradip Port', 'Bay of Bengal Storms', 'Polymer Price Hike']);
  const [keywordInput, setKeywordInput] = useState('');

  // STEP 5 STATE (OPERATIONAL PARAMETERS & FINAL CONFIRMATION)
  const [minCashReserveFloor, setMinCashReserveFloor] = useState<number>(15.0);
  const [maxProcurementLeadTimeDays, setMaxProcurementLeadTimeDays] = useState<number>(7);
  const [safetyStockCoverDays, setSafetyStockCoverDays] = useState<number>(10);
  const [minSupplierReliability, setMinSupplierReliability] = useState<number>(90);
  const [autoEscalateDaysThreshold, setAutoEscalateDaysThreshold] = useState<number>(3);

  // STEP NAVIGATION VALIDATION
  const handleNext = () => {
    if (currentStep === 1) {
      if (!businessName.trim()) {
        setStep1Error('Please enter your Business Name.');
        return;
      }
      setStep1Error(null);
    }
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Complete onboarding
      const profile: BusinessProfile = {
        businessName,
        businessType,
        manufacturingCategory,
        location,
        facilities,
        productionLines,
        rawMaterials,
        finishedProducts: ['90mm HDPE Conduit', '50mm Conduit Spools', 'Industrial Tote Bins'],
        suppliers,
        warehouseLocations: ['Silo 1 (North Polymer)', 'Silo 2 (Extrusion Bulk)', 'Bay 3 (Resins)', 'Bay 4 (Additives)'],
        uploadedFiles,
        monitoringTopics: {
          supplierDisruptions,
          rawMaterialFluctuations,
          weatherEvents,
          transportationLogistics,
          regulatoryTrade,
          customKeywords
        },
        operationalRules: {
          minCashReserveFloor,
          maxProcurementLeadTimeDays,
          safetyStockCoverDays,
          minSupplierReliability,
          autoEscalateDaysThreshold
        }
      };
      onComplete(profile);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onExit();
    }
  };

  // Add items in Step 3
  const addItem = (type: 'facility' | 'line' | 'material' | 'supplier') => {
    if (type === 'facility' && newFacility.trim()) {
      setFacilities([...facilities, newFacility.trim()]);
      setNewFacility('');
    } else if (type === 'line' && newLine.trim()) {
      setProductionLines([...productionLines, newLine.trim()]);
      setNewLine('');
    } else if (type === 'material' && newMaterial.trim()) {
      setRawMaterials([...rawMaterials, newMaterial.trim()]);
      setNewMaterial('');
    } else if (type === 'supplier' && newSupplier.trim()) {
      setSuppliers([...suppliers, newSupplier.trim()]);
      setNewSupplier('');
    }
  };

  // Add custom keyword in Step 4
  const addKeyword = () => {
    if (keywordInput.trim() && !customKeywords.includes(keywordInput.trim())) {
      setCustomKeywords([...customKeywords, keywordInput.trim()]);
      setKeywordInput('');
    }
  };

  // Simulated Excel / CSV file upload in Step 2
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUploadedFiles(prev => [
        ...prev,
        {
          filename: file.name,
          rowCount: Math.floor(Math.random() * 80) + 20,
          category: file.name.toLowerCase().includes('supp') ? 'Suppliers' : 'Inventory & Warehouse'
        }
      ]);
      setUploadNotice(`Imported "${file.name}" successfully.`);
      setTimeout(() => setUploadNotice(null), 3500);
    }
  };

  const stepTitles = [
    'Tell us about your business',
    'Connect your operational data',
    'Build your digital twin',
    'Configure business intelligence',
    'Operational rules & confirmation'
  ];

  return (
    <div className="min-h-screen bg-[#FBFBFA] text-[#111827] font-sans flex flex-col justify-between selection:bg-[#111827] selection:text-white">
      
      {/* Top Simple Header */}
      <header className="border-b border-[#E5E7EB] bg-[#FBFBFA]/90 backdrop-blur sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="1" y="1" width="22" height="22" rx="4" stroke="#111827" strokeWidth="2" />
              <path d="M7 12L10.5 8.5L14 12L10.5 15.5L7 12Z" fill="#111827" stroke="#111827" strokeWidth="1.2" />
              <path d="M13 12L16.5 8.5L20 12L16.5 15.5L13 12Z" fill="#111827" fillOpacity="0.25" stroke="#111827" strokeWidth="1" />
            </svg>
            <span className="font-semibold text-lg tracking-tight text-[#111827]">ClearView</span>
            <span className="text-xs font-mono text-[#6B7280] hidden sm:inline border-l border-[#D1D5DB] pl-2.5">
              Setup Wizard
            </span>
          </div>

          <button 
            onClick={onExit}
            className="text-xs text-[#6B7280] hover:text-[#111827] font-medium flex items-center gap-1 transition-colors"
          >
            Exit to Home
            <X className="w-3.5 h-3.5 ml-0.5" />
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-2xl w-full mx-auto px-6 py-10 sm:py-14 flex-1">
        
        {/* 5-Step Progress Indicators */}
        <div className="mb-10">
          <div className="flex items-center justify-between gap-2 mb-3">
            {[1, 2, 3, 4, 5].map((stepNum) => {
              const isPast = stepNum < currentStep;
              const isCurrent = stepNum === currentStep;

              return (
                <div key={stepNum} className="flex-1 flex flex-col items-center">
                  <div 
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      isPast 
                        ? 'bg-[#111827] text-white shadow-sm' 
                        : isCurrent
                        ? 'bg-[#111827] text-white ring-4 ring-[#E5E7EB]'
                        : 'bg-[#F3F4F6] text-[#9CA3AF] border border-[#E5E7EB]'
                    }`}
                  >
                    {isPast ? <Check className="w-4 h-4" /> : stepNum}
                  </div>
                  <span className={`text-[11px] font-medium mt-1.5 hidden sm:block text-center ${
                    isCurrent ? 'text-[#111827] font-semibold' : 'text-[#9CA3AF]'
                  }`}>
                    {stepNum === 1 && 'Business'}
                    {stepNum === 2 && 'Data'}
                    {stepNum === 3 && 'Twin'}
                    {stepNum === 4 && 'Intelligence'}
                    {stepNum === 5 && 'Rules'}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Connected progress bar track */}
          <div className="w-full bg-[#E5E7EB] h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-[#111827] h-full transition-all duration-300"
              style={{ width: `${(currentStep / 5) * 100}%` }}
            />
          </div>

          <div className="flex justify-between items-center mt-3 text-xs text-[#6B7280]">
            <span>Step {currentStep} of 5</span>
            <span className="font-medium text-[#111827]">{stepTitles[currentStep - 1]}</span>
          </div>
        </div>

        {/* STEP 1: TELL US ABOUT YOUR BUSINESS */}
        {currentStep === 1 && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
                Tell us about your business.
              </h2>
              <p className="text-sm text-[#4B5563] mt-2">
                ClearView customizes its monitoring algorithms and dependency models around your specific manufacturing operations.
              </p>
            </div>

            {step1Error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{step1Error}</span>
              </div>
            )}

            <div className="space-y-4 pt-1">
              {/* Business Name */}
              <div>
                <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider mb-1.5">
                  Business / Company Name *
                </label>
                <input 
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Apex Industrial Polymers"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#111827] focus:border-transparent transition-all"
                />
              </div>

              {/* Business Type */}
              <div>
                <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider mb-1.5">
                  Business Type
                </label>
                <select
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827] focus:border-transparent transition-all"
                >
                  <option value="Discrete Manufacturing & Polymer Extrusion">Discrete Manufacturing & Polymer Extrusion</option>
                  <option value="Process & Chemical Manufacturing">Process & Chemical Manufacturing</option>
                  <option value="Automotive & Metal Parts Fabrication">Automotive & Metal Parts Fabrication</option>
                  <option value="Consumer Goods & Food Packaging">Consumer Goods & Food Packaging</option>
                  <option value="Electronics & Assembly Operations">Electronics & Assembly Operations</option>
                  <option value="Other Industrial Manufacturing">Other Industrial Manufacturing</option>
                </select>
              </div>

              {/* Manufacturing Category / Subtype */}
              <div>
                <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider mb-1.5">
                  Manufacturing Category / Subtype
                </label>
                <input 
                  type="text"
                  value={manufacturingCategory}
                  onChange={(e) => setManufacturingCategory(e.target.value)}
                  placeholder="e.g. Rigid Polymer Pipes & Industrial Conduit"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#111827] focus:border-transparent transition-all"
                />
              </div>

              {/* Location */}
              <div>
                <label className="block text-xs font-semibold text-[#374151] uppercase tracking-wider mb-1.5">
                  Primary Plant / Business Location
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input 
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Cuttack Industrial Estate, Odisha, India"
                    className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-[#D1D5DB] rounded-lg text-sm text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#111827] focus:border-transparent transition-all"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: CONNECT YOUR OPERATIONAL DATA */}
        {currentStep === 2 && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
                Connect your operational data.
              </h2>
              <p className="text-sm text-[#4B5563] mt-2">
                Provide your existing business spreadsheets, BOMs or vendor schedules. You can connect datasets now or skip to connect later.
              </p>
            </div>

            {uploadNotice && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-lg flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{uploadNotice}</span>
              </div>
            )}

            {/* Drag & Drop Upload Zone */}
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);
                if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                  const f = e.dataTransfer.files[0];
                  setUploadedFiles(prev => [...prev, { filename: f.name, rowCount: 35, category: 'General Business Data' }]);
                }
              }}
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-all bg-white cursor-pointer ${
                isDragOver ? 'border-[#111827] bg-[#F3F4F6]' : 'border-[#D1D5DB] hover:border-[#9CA3AF]'
              }`}
              onClick={() => document.getElementById('onboarding-file-input')?.click()}
            >
              <input 
                id="onboarding-file-input"
                type="file" 
                accept=".xlsx,.xls,.csv" 
                className="hidden" 
                onChange={handleFileUpload}
              />
              <UploadCloud className="w-10 h-10 text-[#6B7280] mx-auto mb-2.5" />
              <p className="text-sm font-semibold text-[#111827]">
                Click or drag Excel/CSV files here
              </p>
              <p className="text-xs text-[#6B7280] mt-1">
                Supports .xlsx, .xls and .csv (BOMs, Suppliers, Materials, Purchase Orders)
              </p>
            </div>

            {/* List of Connected / Uploaded Files */}
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#374151] block">
                Connected Datasets ({uploadedFiles.length}):
              </span>
              <div className="space-y-2">
                {uploadedFiles.map((file, idx) => (
                  <div key={idx} className="p-3 bg-white border border-[#E5E7EB] rounded-lg flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div>
                        <span className="font-semibold text-[#111827] block">{file.filename}</span>
                        <span className="text-[#6B7280] text-[11px]">{file.category} · {file.rowCount} rows verified</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => setUploadedFiles(uploadedFiles.filter((_, i) => i !== idx))}
                      className="text-[#9CA3AF] hover:text-red-600 p-1 transition-colors"
                      title="Remove file"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3 bg-[#F3F4F6] rounded-lg border border-[#E5E7EB] text-xs text-[#4B5563] flex items-center justify-between">
              <span>Don't have files ready? You can skip this step and upload anytime in Data Management.</span>
            </div>
          </div>
        )}

        {/* STEP 3: BUILD YOUR BUSINESS DIGITAL TWIN */}
        {currentStep === 3 && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
                Build your digital twin.
              </h2>
              <p className="text-sm text-[#4B5563] mt-2">
                Review or configure the physical facilities, lines, raw materials, and suppliers that comprise your private operational graph.
              </p>
            </div>

            {/* Facilities */}
            <div className="space-y-2 bg-white p-4 border border-[#E5E7EB] rounded-xl">
              <label className="text-xs font-bold text-[#111827] uppercase tracking-wider block">
                1. Manufacturing Facilities ({facilities.length})
              </label>
              <div className="space-y-1.5">
                {facilities.map((fac, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 bg-[#F9FAFB] rounded border border-[#E5E7EB] text-xs">
                    <span className="text-[#111827] font-medium">{fac}</span>
                    <button onClick={() => setFacilities(facilities.filter((_, i) => i !== idx))} className="text-[#9CA3AF] hover:text-red-600">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 pt-1">
                <input 
                  type="text" 
                  value={newFacility} 
                  onChange={(e) => setNewFacility(e.target.value)} 
                  placeholder="Add facility name..." 
                  className="flex-1 px-3 py-1.5 text-xs border border-[#D1D5DB] rounded focus:outline-none focus:ring-1 focus:ring-[#111827]"
                  onKeyDown={(e) => e.key === 'Enter' && addItem('facility')}
                />
                <button 
                  onClick={() => addItem('facility')}
                  className="px-3 py-1.5 bg-[#111827] text-white text-xs font-semibold rounded hover:bg-[#374151]"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Production Lines */}
            <div className="space-y-2 bg-white p-4 border border-[#E5E7EB] rounded-xl">
              <label className="text-xs font-bold text-[#111827] uppercase tracking-wider block">
                2. Key Production Lines ({productionLines.length})
              </label>
              <div className="space-y-1.5">
                {productionLines.map((line, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 bg-[#F9FAFB] rounded border border-[#E5E7EB] text-xs">
                    <span className="text-[#111827] font-medium">{line}</span>
                    <button onClick={() => setProductionLines(productionLines.filter((_, i) => i !== idx))} className="text-[#9CA3AF] hover:text-red-600">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 pt-1">
                <input 
                  type="text" 
                  value={newLine} 
                  onChange={(e) => setNewLine(e.target.value)} 
                  placeholder="Add production line..." 
                  className="flex-1 px-3 py-1.5 text-xs border border-[#D1D5DB] rounded focus:outline-none focus:ring-1 focus:ring-[#111827]"
                  onKeyDown={(e) => e.key === 'Enter' && addItem('line')}
                />
                <button 
                  onClick={() => addItem('line')}
                  className="px-3 py-1.5 bg-[#111827] text-white text-xs font-semibold rounded hover:bg-[#374151]"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Raw Materials & Suppliers */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2 bg-white p-4 border border-[#E5E7EB] rounded-xl">
                <label className="text-xs font-bold text-[#111827] uppercase tracking-wider block">
                  Critical Raw Materials
                </label>
                <div className="space-y-1">
                  {rawMaterials.map((mat, idx) => (
                    <div key={idx} className="flex items-center justify-between p-1.5 bg-[#F9FAFB] rounded border border-[#E5E7EB] text-[11px]">
                      <span className="truncate max-w-[170px]">{mat}</span>
                      <button onClick={() => setRawMaterials(rawMaterials.filter((_, i) => i !== idx))} className="text-[#9CA3AF] hover:text-red-600">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2 bg-white p-4 border border-[#E5E7EB] rounded-xl">
                <label className="text-xs font-bold text-[#111827] uppercase tracking-wider block">
                  Primary Suppliers
                </label>
                <div className="space-y-1">
                  {suppliers.map((sup, idx) => (
                    <div key={idx} className="flex items-center justify-between p-1.5 bg-[#F9FAFB] rounded border border-[#E5E7EB] text-[11px]">
                      <span className="truncate max-w-[170px]">{sup}</span>
                      <button onClick={() => setSuppliers(suppliers.filter((_, i) => i !== idx))} className="text-[#9CA3AF] hover:text-red-600">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        )}

        {/* STEP 4: CONFIGURE YOUR BUSINESS INTELLIGENCE */}
        {currentStep === 4 && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
                Configure business intelligence.
              </h2>
              <p className="text-sm text-[#4B5563] mt-2">
                Select the external events and market signals you want ClearView to scan and link against your operations.
              </p>
            </div>

            <div className="space-y-3">
              {[
                { 
                  id: 'supp', 
                  title: 'Supplier Disruption & Maintenance Turnarounds', 
                  desc: 'Track refinery overhauls, force majeure announcements, and plant quota curtails.',
                  checked: supplierDisruptions,
                  toggle: () => setSupplierDisruptions(!supplierDisruptions)
                },
                { 
                  id: 'price', 
                  title: 'Raw Material Spot Prices & Tariff Shifts', 
                  desc: 'Benchmark monthly polymer resin indices and sudden spot-price escalation.',
                  checked: rawMaterialFluctuations,
                  toggle: () => setRawMaterialFluctuations(!rawMaterialFluctuations)
                },
                { 
                  id: 'weather', 
                  title: 'Severe Meteorological Warnings & Cyclones', 
                  desc: 'Correlate IMD coastal alerts and regional depression tracks with route corridors.',
                  checked: weatherEvents,
                  toggle: () => setWeatherEvents(!weatherEvents)
                },
                { 
                  id: 'logistics', 
                  title: 'Highway Corridors & Port Congestion', 
                  desc: 'Monitor regional toll plazas, freight strikes, and Paradip/Haldia terminal delays.',
                  checked: transportationLogistics,
                  toggle: () => setTransportationLogistics(!transportationLogistics)
                },
                { 
                  id: 'reg', 
                  title: 'Regulatory & Import Duty Changes', 
                  desc: 'Follow GST council updates, anti-dumping duties, and environmental plastic bans.',
                  checked: regulatoryTrade,
                  toggle: () => setRegulatoryTrade(!regulatoryTrade)
                }
              ].map((item) => (
                <div 
                  key={item.id} 
                  onClick={item.toggle}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3.5 bg-white ${
                    item.checked ? 'border-[#111827] shadow-sm' : 'border-[#E5E7EB] opacity-75'
                  }`}
                >
                  <div className={`w-5 h-5 rounded mt-0.5 flex items-center justify-center transition-colors ${
                    item.checked ? 'bg-[#111827] text-white' : 'border border-[#D1D5DB]'
                  }`}>
                    {item.checked && <Check className="w-3.5 h-3.5" />}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-[#111827]">{item.title}</h4>
                    <p className="text-xs text-[#6B7280] mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Custom Watchlist Keywords */}
            <div className="bg-white p-4 border border-[#E5E7EB] rounded-xl space-y-2">
              <label className="text-xs font-bold text-[#111827] uppercase tracking-wider block">
                Custom Regional Watchlist Keywords
              </label>
              <div className="flex flex-wrap gap-2">
                {customKeywords.map((kw, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#F3F4F6] text-[#111827] border border-[#E5E7EB]">
                    {kw}
                    <button onClick={() => setCustomKeywords(customKeywords.filter((_, i) => i !== idx))} className="text-[#9CA3AF] hover:text-red-600">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2 pt-1">
                <input 
                  type="text" 
                  value={keywordInput} 
                  onChange={(e) => setKeywordInput(e.target.value)} 
                  placeholder="e.g. Paradip Port, Haldia, Naphtha price..." 
                  className="flex-1 px-3 py-1.5 text-xs border border-[#D1D5DB] rounded focus:outline-none focus:ring-1 focus:ring-[#111827]"
                  onKeyDown={(e) => e.key === 'Enter' && addKeyword()}
                />
                <button 
                  onClick={addKeyword}
                  className="px-3 py-1.5 bg-[#111827] text-white text-xs font-semibold rounded hover:bg-[#374151]"
                >
                  Add Keyword
                </button>
              </div>
            </div>

          </div>
        )}

        {/* STEP 5: OPERATIONAL RULES & FINAL CONFIRMATION */}
        {currentStep === 5 && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
                Operational rules & confirmation.
              </h2>
              <p className="text-sm text-[#4B5563] mt-2">
                Define the operational thresholds that recommendations and decision simulations must respect before opening your workspace.
              </p>
            </div>

            {/* Threshold Sliders / Inputs */}
            <div className="bg-white p-5 border border-[#E5E7EB] rounded-xl space-y-4">
              <span className="text-xs font-bold text-[#111827] uppercase tracking-wider block">
                Decision Constraints & Safety Floors
              </span>

              {/* Cash Reserve Floor */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-[#374151]">Minimum Cash Reserve Floor</span>
                  <span className="font-mono font-bold text-[#111827]">₹{minCashReserveFloor.toFixed(1)} Lakhs</span>
                </div>
                <input 
                  type="range" 
                  min="5" 
                  max="50" 
                  step="1"
                  value={minCashReserveFloor} 
                  onChange={(e) => setMinCashReserveFloor(Number(e.target.value))}
                  className="w-full accent-[#111827] cursor-pointer"
                />
                <span className="text-[11px] text-[#6B7280] block">ClearView will never recommend procurement choices that breach this liquid floor.</span>
              </div>

              {/* Safety Stock Cover Days */}
              <div className="space-y-1 pt-2 border-t border-[#E5E7EB]">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-[#374151]">Safety Stock Runway Threshold</span>
                  <span className="font-mono font-bold text-[#111827]">{safetyStockCoverDays} Days</span>
                </div>
                <input 
                  type="range" 
                  min="3" 
                  max="30" 
                  step="1"
                  value={safetyStockCoverDays} 
                  onChange={(e) => setSafetyStockCoverDays(Number(e.target.value))}
                  className="w-full accent-[#111827] cursor-pointer"
                />
                <span className="text-[11px] text-[#6B7280] block">Triggers automatic alert when material cover drops below this threshold.</span>
              </div>

              {/* Minimum Supplier Reliability Score */}
              <div className="space-y-1 pt-2 border-t border-[#E5E7EB]">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-[#374151]">Minimum Supplier Reliability Score</span>
                  <span className="font-mono font-bold text-[#111827]">{minSupplierReliability}%</span>
                </div>
                <input 
                  type="range" 
                  min="70" 
                  max="99" 
                  step="1"
                  value={minSupplierReliability} 
                  onChange={(e) => setMinSupplierReliability(Number(e.target.value))}
                  className="w-full accent-[#111827] cursor-pointer"
                />
              </div>
            </div>

            {/* Profile Summary Card */}
            <div className="p-4 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl space-y-2.5 text-xs">
              <span className="font-bold text-[#111827] uppercase tracking-wider block">Ready to Launch Private Workspace:</span>
              <div className="grid grid-cols-2 gap-2 text-[#4B5563]">
                <div><span className="font-semibold text-[#111827]">Business:</span> {businessName}</div>
                <div><span className="font-semibold text-[#111827]">Type:</span> {businessType}</div>
                <div><span className="font-semibold text-[#111827]">Facilities:</span> {facilities.length} configured</div>
                <div><span className="font-semibold text-[#111827]">Active Lines:</span> {productionLines.length} configured</div>
              </div>
            </div>

          </div>
        )}

        {/* Footer Navigation Buttons (Back & Continue) */}
        <div className="mt-10 pt-6 border-t border-[#E5E7EB] flex items-center justify-between">
          <button
            onClick={handleBack}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#D1D5DB] text-xs font-semibold text-[#374151] hover:bg-white hover:text-[#111827] transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {currentStep === 1 ? 'Cancel' : 'Back'}
          </button>

          <button
            onClick={handleNext}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#111827] text-xs font-semibold text-white hover:bg-[#374151] shadow-sm transition-all"
          >
            {currentStep === 5 ? 'Launch ClearView Workspace' : 'Continue'}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </main>

      {/* Subtle Footer */}
      <footer className="border-t border-[#E5E7EB] py-4 bg-[#FBFBFA] text-center text-xs text-[#9CA3AF]">
        ClearView Manufacturing Intelligence · Private Local Business Twin
      </footer>

    </div>
  );
};
