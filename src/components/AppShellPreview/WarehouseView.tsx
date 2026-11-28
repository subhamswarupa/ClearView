import React, { useState, useRef, useMemo } from 'react';
import { 
  Building2, 
  Layers, 
  CheckCircle2, 
  AlertTriangle, 
  Thermometer, 
  Clock, 
  MapPin,
  Search,
  UploadCloud,
  FileSpreadsheet,
  X,
  AlertCircle,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Box,
  Check,
  Calendar,
  DollarSign
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ReferenceLine 
} from 'recharts';
import { WarehouseLocationItem, WarehouseStorageLocation, UploadedDataFile } from '../../types';
import { initialStorageLocations } from '../../data/mockData';
import { Button } from '../common/Button';
import { 
  parseExcelWorkbook, 
  extractSheetData, 
  CATEGORY_FIELD_DEFINITIONS 
} from '../../utils/excelParser';
import * as XLSX from 'xlsx';

interface WarehouseViewProps {
  warehouses: WarehouseLocationItem[];
  onUpdateWarehouses?: (updated: WarehouseLocationItem[]) => void;
  onAddUploadedFile?: (fileMeta: UploadedDataFile) => void;
  onNavigateToUpload?: () => void;
}

// 4 Simple Stock Status Colors:
// Green: Healthy stock (71–100%)
// Yellow: Low stock (31–70%)
// Red: Critical stock (0–30%)
// Grey: Empty storage (0%)
export function getWarehouseStockStatus(storageLevelPct: number) {
  if (storageLevelPct <= 0) {
    return {
      label: 'Empty',
      level: 'empty',
      badgeClass: 'bg-[#685C54]/20 text-[#8C7F76] border-[#685C54]/40',
      barColor: 'bg-[#685C54]',
      textClass: 'text-[#8C7F76]',
      boxBg: 'bg-[#F6F0E9]',
      borderClass: 'border-[#DFD5C6]'
    };
  } else if (storageLevelPct <= 30) {
    return {
      label: 'Critical',
      level: 'critical',
      badgeClass: 'bg-[#8F1D14]/20 text-[#8F1D14] border-[#8F1D14]/40',
      barColor: 'bg-[#8F1D14]',
      textClass: 'text-[#8F1D14]',
      boxBg: 'bg-[#8F1D14]/15 hover:bg-[#8F1D14]/25',
      borderClass: 'border-[#8F1D14]/50'
    };
  } else if (storageLevelPct <= 70) {
    return {
      label: 'Low',
      level: 'low',
      badgeClass: 'bg-[#A4580C]/20 text-[#A4580C] border-[#A4580C]/40',
      barColor: 'bg-[#A4580C]',
      textClass: 'text-[#A4580C]',
      boxBg: 'bg-[#A4580C]/15 hover:bg-[#A4580C]/25',
      borderClass: 'border-[#A4580C]/50'
    };
  } else {
    return {
      label: 'Healthy',
      level: 'healthy',
      badgeClass: 'bg-[#1E5E3A]/20 text-[#1E5E3A] border-[#1E5E3A]/40',
      barColor: 'bg-[#1E5E3A]',
      textClass: 'text-[#1E5E3A]',
      boxBg: 'bg-[#1E5E3A]/15 hover:bg-[#1E5E3A]/25',
      borderClass: 'border-[#1E5E3A]/50'
    };
  }
}

// Exactly 6 Horizontal Warehouse Rows
const SIX_WAREHOUSE_ROWS = [
  { id: 'row_1', name: 'Raw Materials', zoneId: 'Zone B', icon: Box, desc: 'Polymer resins, pellets & virgin feedstocks' },
  { id: 'row_2', name: 'Packaging Materials', zoneId: 'Zone E', icon: Layers, desc: 'Stretch wrap, corrugated boxes & pallet covers' },
  { id: 'row_3', name: 'Components', zoneId: 'Zone C', icon: Building2, desc: 'Threaded inserts, gaskets & quick fasteners' },
  { id: 'row_4', name: 'Work-in-Progress (WIP)', zoneId: 'Zone D', icon: Clock, desc: 'Intermediate assemblies, extruded sub-coils & bases' },
  { id: 'row_5', name: 'Finished Goods', zoneId: 'Zone F', icon: CheckCircle2, desc: 'Tested conduit spools, rigid containers & bins' },
  { id: 'row_6', name: 'Dispatch / Shipping', zoneId: 'Zone G', icon: MapPin, desc: 'Packed freight carriers & outbound logistics batches' }
];

export const WarehouseView: React.FC<WarehouseViewProps> = ({ 
  warehouses: initialWarehousesList, 
  onUpdateWarehouses,
  onAddUploadedFile,
}) => {
  const [warehouses, setWarehouses] = useState<WarehouseLocationItem[]>(initialWarehousesList);
  const [storageLocations, setStorageLocations] = useState<WarehouseStorageLocation[]>(initialStorageLocations);
  const [selectedLocationId, setSelectedLocationId] = useState<string>('B-01-01');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'critical'>('all'); // Only 2 simple filters
  const [timeRangeFilter, setTimeRangeFilter] = useState<'7d' | '30d' | '90d'>('30d');
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Sync when prop updates
  React.useEffect(() => {
    setWarehouses(initialWarehousesList);
  }, [initialWarehousesList]);

  // Currently selected location item
  const selectedLocation = useMemo(() => {
    return storageLocations.find(loc => loc.id === selectedLocationId) || storageLocations[0];
  }, [storageLocations, selectedLocationId]);

  // Modal Upload States
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [workbook, setWorkbook] = useState<XLSX.WorkBook | null>(null);
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [selectedSheet, setSelectedSheet] = useState<string>('');
  const [sheetHeaders, setSheetHeaders] = useState<string[]>([]);
  const [sheetRows, setSheetRows] = useState<Record<string, any>[]>([]);
  const [columnMappings, setColumnMappings] = useState<{ excelColumn: string; mappedField: string }[]>([]);
  const [validationIssues, setValidationIssues] = useState<string[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // 4 Top Essential KPI Cards
  const totalCapacity = useMemo(() => {
    return storageLocations.reduce((a, loc) => a + (loc.capacityTonnes || 0), 0);
  }, [storageLocations]);

  const currentStockTotal = useMemo(() => {
    return storageLocations.reduce((a, loc) => a + (loc.currentStockTonnes || 0), 0);
  }, [storageLocations]);

  const warehouseUtilizationPct = totalCapacity > 0 ? Math.round((currentStockTotal / totalCapacity) * 100) : 0;

  const criticalOrLowCount = useMemo(() => {
    return storageLocations.filter(loc => loc.isOccupied && loc.utilizationPercent <= 30).length;
  }, [storageLocations]);

  // Filtered storage locations by search query and simple filter
  const filteredLocations = useMemo(() => {
    return storageLocations.filter(loc => {
      if (statusFilter === 'critical' && (!loc.isOccupied || loc.utilizationPercent > 30)) {
        return false;
      }
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          loc.id.toLowerCase().includes(q) ||
          loc.materialName.toLowerCase().includes(q) ||
          loc.zoneName.toLowerCase().includes(q) ||
          (loc.materialId && loc.materialId.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [storageLocations, statusFilter, searchQuery]);

  // Calculations for selected location metrics
  const selectedCap = selectedLocation?.capacityTonnes || 0;
  const selectedCurrent = selectedLocation?.currentStockTonnes || 0;
  const selectedDailyRate = selectedLocation?.dailyConsumptionTonnes || 0.8;
  const selectedPercent = selectedLocation?.isOccupied ? selectedLocation.utilizationPercent : 0;
  const selectedSafetyStock = selectedLocation?.safetyStockTonnes || Math.round(selectedCap * 0.15 * 10) / 10;
  const reservedStock = Math.round(selectedCurrent * 0.15 * 10) / 10;
  const availableStock = Math.max(0, Math.round((selectedCurrent - reservedStock) * 10) / 10);
  const daysRemaining = (selectedLocation?.isOccupied && selectedDailyRate > 0)
    ? Math.floor(selectedCurrent / selectedDailyRate)
    : 0;
  const selectedStatus = getWarehouseStockStatus(selectedLocation?.isOccupied ? selectedPercent : 0);

  // Generate Stock History Graph data (Last 7d, 30d, or 90d)
  const stockHistoryData = useMemo(() => {
    if (!selectedLocation || !selectedLocation.isOccupied || selectedLocation.currentStockTonnes <= 0) {
      return [];
    }

    const currentStock = selectedLocation.currentStockTonnes;
    const dailyRate = selectedDailyRate;
    const safetyStock = selectedSafetyStock;
    const dataPoints: Array<{
      time: string;
      stockLevel: number;
      incomingStock?: number;
      outgoingStock?: number;
      minThreshold: number;
    }> = [];

    const totalDays = timeRangeFilter === '7d' ? 7 : timeRangeFilter === '30d' ? 30 : 90;
    const step = timeRangeFilter === '7d' ? 1 : timeRangeFilter === '30d' ? 3 : 9;

    for (let d = -totalDays; d <= 0; d += step) {
      const pastStock = Math.min(
        selectedLocation.capacityTonnes,
        Math.max(1, Math.round((currentStock + Math.abs(d) * (dailyRate * (0.95 + ((Math.abs(d) % 4) * 0.03)))) * 10) / 10)
      );
      const incoming = Math.abs(d) % 6 === 0 ? Math.round(dailyRate * 3.5 * 10) / 10 : 0;
      const outgoing = Math.round(dailyRate * (0.8 + ((Math.abs(d) % 3) * 0.15)) * 10) / 10;

      dataPoints.push({
        time: d === 0 ? 'Today' : `D${d}`,
        stockLevel: pastStock,
        incomingStock: incoming > 0 ? incoming : undefined,
        outgoingStock: outgoing,
        minThreshold: safetyStock
      });
    }

    return dataPoints;
  }, [selectedLocation, timeRangeFilter, selectedDailyRate, selectedSafetyStock]);

  // Handle uploaded warehouse file (Excel / CSV)
  const handleFileChosen = async (file: File) => {
    const name = file.name.toLowerCase();
    if (!name.endsWith('.xlsx') && !name.endsWith('.xls') && !name.endsWith('.csv')) {
      setParseError('Unsupported format. Please upload an Excel (.xlsx, .xls) or CSV (.csv) file.');
      return;
    }

    setSelectedFile(file);
    setParseError(null);
    setIsParsing(true);

    try {
      const { workbook: wb, sheetNames: names } = await parseExcelWorkbook(file);
      setWorkbook(wb);
      setSheetNames(names);
      const initialSheet = names[0];
      setSelectedSheet(initialSheet);

      const data = extractSheetData(wb, initialSheet);
      setSheetHeaders(data.headers);
      setSheetRows(data.rows);

      // Warehouse column mappings
      const defs = CATEGORY_FIELD_DEFINITIONS['Warehouse'] || [];
      const mappings = data.headers.map(header => {
        const normHeader = header.toLowerCase().replace(/[_-]/g, ' ').trim();
        let matched = '';
        for (const def of defs) {
          if (def.aliases.some(a => a === normHeader || normHeader.includes(a) || a.includes(normHeader))) {
            matched = def.key;
            break;
          }
        }
        return { excelColumn: header, mappedField: matched };
      });
      setColumnMappings(mappings);

      // Validate
      const issues: string[] = [];
      const hasName = mappings.some(m => m.mappedField === 'name');
      const hasCap = mappings.some(m => m.mappedField === 'capacityTonnes');
      const hasStock = mappings.some(m => m.mappedField === 'utilizedTonnes');

      if (!hasName) issues.push('Warehouse/Location Name column is required.');
      if (!hasCap) issues.push('Storage Capacity column is required.');
      if (!hasStock) issues.push('Current Stock Quantity column is required.');

      setValidationIssues(issues);
      setIsParsing(false);
    } catch (err) {
      setIsParsing(false);
      setParseError((err as Error).message || 'Failed to parse Excel file.');
    }
  };

  const handleMappingChange = (excelCol: string, targetKey: string) => {
    setColumnMappings(prev => prev.map(m => m.excelColumn === excelCol ? { ...m, mappedField: targetKey } : m));
  };

  // Confirm Import
  const handleConfirmImport = () => {
    if (!selectedFile || sheetRows.length === 0) return;

    const mapObj: Record<string, string> = {};
    columnMappings.forEach(m => {
      if (m.mappedField && m.excelColumn) mapObj[m.mappedField] = m.excelColumn;
    });

    const newLocations: WarehouseStorageLocation[] = sheetRows.map((r, i) => {
      const name = String(r[mapObj['name']] || `Bay ${i + 1}`).trim();
      const cap = Number(r[mapObj['capacityTonnes']]) || 25;
      const stock = Number(r[mapObj['utilizedTonnes']]) || 0;
      const zoneStr = String(r[mapObj['zone']] || 'Zone B').trim();
      const pct = cap > 0 ? Math.round((stock / cap) * 100) : 0;
      const st = pct <= 0 ? 'empty' : pct <= 30 ? 'low-stock' : pct <= 70 ? 'medium-stock' : 'high-stock';

      return {
        id: `IMP-${i + 1}`,
        zoneId: zoneStr.includes('A') ? 'Zone A' : zoneStr.includes('C') ? 'Zone C' : zoneStr.includes('D') ? 'Zone D' : zoneStr.includes('E') ? 'Zone E' : zoneStr.includes('F') ? 'Zone F' : zoneStr.includes('G') ? 'Zone G' : 'Zone B',
        zoneName: 'Imported Storage Section',
        materialName: name,
        capacityTonnes: cap,
        totalReceivedTonnes: Math.round(stock * 1.15 * 10) / 10,
        currentStockTonnes: stock,
        stockConsumedTonnes: Math.max(0, Math.round(stock * 0.15 * 10) / 10),
        dailyConsumptionTonnes: 0.8,
        safetyStockTonnes: Math.round(cap * 0.15 * 10) / 10,
        unit: 'Tonnes',
        isOccupied: stock > 0,
        status: st as any,
        utilizationPercent: pct
      };
    });

    setStorageLocations(prev => [...newLocations, ...prev]);
    setIsUploadModalOpen(false);
    resetUploadForm();
    setSuccessToast(`Successfully imported ${newLocations.length} warehouse inventory records.`);
    setTimeout(() => setSuccessToast(null), 4000);
  };

  const resetUploadForm = () => {
    setSelectedFile(null);
    setWorkbook(null);
    setSheetNames([]);
    setSelectedSheet('');
    setSheetHeaders([]);
    setSheetRows([]);
    setColumnMappings([]);
    setValidationIssues([]);
    setParseError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-5">
      
      {/* 1. Header with Upload Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#110300] tracking-tight">Warehouse & Storage</h2>
          <p className="text-xs sm:text-sm text-[#685C54] mt-0.5">
            Centralized 6-tier facility layout, live stock movement, and replenishment runways.
          </p>
        </div>

        {/* Working Upload Warehouse Data Button */}
        <Button
          variant="secondary"
          onClick={() => {
            resetUploadForm();
            setIsUploadModalOpen(true);
          }}
          className="text-xs py-1.5 px-3 self-start sm:self-auto shadow-sm flex items-center gap-1.5"
        >
          <UploadCloud className="w-3.5 h-3.5 text-[#611609]" />
          + Upload Warehouse Data
        </Button>
      </div>

      {/* Success Notification Toast */}
      {successToast && (
        <div className="p-3 bg-[#1E5E3A]/15 border border-[#1E5E3A]/40 rounded-xl text-xs text-[#1E5E3A] flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{successToast}</span>
          </div>
          <span className="text-[10px] font-mono text-[#110300]">Database Updated</span>
        </div>
      )}

      {/* 2. Top Four Essential KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-[#ECE2D2] border border-[#DFD5C6] rounded-xl p-4">
          <span className="text-xs text-[#685C54] block">Total Storage Capacity</span>
          <span className="text-2xl font-bold text-[#110300] font-mono mt-1 block">
            {totalCapacity.toFixed(1)} Tonnes
          </span>
          <span className="text-[10px] text-[#685C54] mt-1 block">Across 6 warehouse storage tiers</span>
        </div>

        <div className="bg-[#ECE2D2] border border-[#DFD5C6] rounded-xl p-4">
          <span className="text-xs text-[#685C54] block">Current Stock</span>
          <span className="text-2xl font-bold text-[#611609] font-mono mt-1 block">
            {currentStockTotal.toFixed(1)} Tonnes
          </span>
          <span className="text-[10px] text-[#1E5E3A] mt-1 block">Available physical balance</span>
        </div>

        <div className="bg-[#ECE2D2] border border-[#DFD5C6] rounded-xl p-4">
          <span className="text-xs text-[#685C54] block">Warehouse Utilization</span>
          <span className={`text-2xl font-bold font-mono mt-1 block ${
            warehouseUtilizationPct <= 30 ? 'text-[#8F1D14]' : warehouseUtilizationPct <= 70 ? 'text-[#A4580C]' : 'text-[#1E5E3A]'
          }`}>
            {warehouseUtilizationPct}%
          </span>
          <span className="text-[10px] text-[#685C54] mt-1 block">Overall plant load</span>
        </div>

        <div className="bg-[#ECE2D2] border border-[#DFD5C6] rounded-xl p-4">
          <span className="text-xs text-[#685C54] block">Critical / Low Stock Items</span>
          <span className={`text-2xl font-bold font-mono mt-1 block ${criticalOrLowCount > 0 ? 'text-[#8F1D14]' : 'text-[#1E5E3A]'}`}>
            {criticalOrLowCount} Bay{criticalOrLowCount === 1 ? '' : 's'}
          </span>
          <span className="text-[10px] text-[#685C54] mt-1 block">Below 30% storage threshold</span>
        </div>
      </div>

      {/* 3. Simple Search & Filter Bar */}
      <div className="bg-[#ECE2D2] p-3 rounded-xl border border-[#DFD5C6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        
        {/* Simple Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 text-[#685C54] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search material name, ID, or bay location..."
            className="w-full bg-[#FFFFFF] border border-[#DFD5C6] rounded-lg pl-8 pr-3 py-1.5 text-xs text-[#110300] placeholder-[#685C54] focus-ring"
          />
        </div>

        {/* Exactly Two Simple Filters & Status Legend */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-[#FFFFFF] p-1 rounded-lg border border-[#DFD5C6] text-xs">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                statusFilter === 'all' ? 'bg-[#611609] text-white font-bold' : 'text-[#685C54] hover:text-[#110300]'
              }`}
            >
              All Inventory
            </button>
            <button
              onClick={() => setStatusFilter('critical')}
              className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                statusFilter === 'critical' ? 'bg-[#8F1D14] text-white font-bold' : 'text-[#685C54] hover:text-[#110300]'
              }`}
            >
              Low / Critical Stock
            </button>
          </div>

          {/* Simple 4-color status guide */}
          <div className="hidden lg:flex items-center gap-2 text-[11px] font-mono">
            <span className="inline-flex items-center gap-1 text-[#1E5E3A]">
              <span className="w-2 h-2 rounded-full bg-[#1E5E3A]" /> Healthy
            </span>
            <span className="inline-flex items-center gap-1 text-[#A4580C]">
              <span className="w-2 h-2 rounded-full bg-[#A4580C]" /> Low
            </span>
            <span className="inline-flex items-center gap-1 text-[#8F1D14]">
              <span className="w-2 h-2 rounded-full bg-[#8F1D14]" /> Critical
            </span>
            <span className="inline-flex items-center gap-1 text-[#8C7F76]">
              <span className="w-2 h-2 rounded-full bg-[#685C54]" /> Empty
            </span>
          </div>
        </div>

      </div>

      {/* 4. MAIN WAREHOUSE LAYOUT: Left (68% Large 6-Row Grid, Non-Scrollable) & Right (32% Detail & Graph) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        
        {/* MAIN WAREHOUSE CONTAINER: Exactly 6 Horizontal Rows, No Internal Scrollbar */}
        <div className="lg:col-span-8 bg-[#ECE2D2] border border-[#DFD5C6] rounded-xl p-4 sm:p-5 shadow-xl space-y-3">
          
          <div className="flex items-center justify-between pb-2 border-b border-[#DFD5C6]">
            <div>
              <h3 className="text-sm font-bold text-[#110300] uppercase tracking-wider flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#611609]" />
                Main Warehouse Layout (6 Storage Tiers)
              </h3>
              <span className="text-[11px] text-[#685C54]">
                Click any inventory box to inspect details and view live stock movement
              </span>
            </div>
            <span className="text-[10px] font-mono text-[#611609] bg-[#FFFFFF] px-2 py-0.5 rounded border border-[#DFD5C6]">
              Selected: {selectedLocationId}
            </span>
          </div>

          {/* Exactly 6 Horizontal Rows (Non-scrollable container) */}
          <div className="space-y-3">
            {SIX_WAREHOUSE_ROWS.map((row, rowIdx) => {
              // Match locations assigned to this row zone
              let rowLocs = filteredLocations.filter(loc => loc.zoneId === row.zoneId);
              
              // Fallback if empty in filter: ensure at least 4 slots to represent the rack cleanly
              if (rowLocs.length === 0) {
                rowLocs = storageLocations.filter(loc => loc.zoneId === row.zoneId);
              }

              return (
                <div 
                  key={row.id} 
                  className="p-3 bg-[#F6F0E9]/80 rounded-xl border border-[#DFD5C6]/80 flex flex-col md:flex-row md:items-center gap-3 transition-all"
                >
                  
                  {/* Row Label (Category Title & Tier Indicator) */}
                  <div className="md:w-44 shrink-0 space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-mono font-bold text-[#611609] bg-[#FFFFFF] px-1.5 py-0.2 rounded border border-[#DFD5C6]">
                        0{rowIdx + 1}
                      </span>
                      <h4 className="text-xs font-bold text-[#110300] truncate">{row.name}</h4>
                    </div>
                    <p className="text-[10px] text-[#685C54] truncate">{row.desc}</p>
                  </div>

                  {/* Smaller Rectangular Storage Boxes inside this Row */}
                  <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {rowLocs.slice(0, 4).map((loc) => {
                      const isSelected = loc.id === selectedLocationId;
                      const status = getWarehouseStockStatus(loc.isOccupied ? loc.utilizationPercent : 0);

                      return (
                        <button
                          key={loc.id}
                          onClick={() => setSelectedLocationId(loc.id)}
                          className={`p-2 rounded-lg border text-left transition-all duration-150 relative flex flex-col justify-between h-[68px] ${
                            isSelected 
                              ? 'ring-2 ring-[#611609] border-[#611609] bg-[#FFFFFF] shadow-md shadow-[#611609]/20 scale-[1.02]' 
                              : `${status.boxBg} ${status.borderClass}`
                          }`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <span className={`text-[10px] font-mono font-bold ${isSelected ? 'text-[#611609]' : 'text-[#110300]'}`}>
                              {loc.id}
                            </span>
                            <span className={`text-[9px] font-mono font-bold px-1 py-0.2 rounded ${status.badgeClass}`}>
                              {loc.isOccupied ? `${loc.utilizationPercent}%` : 'Empty'}
                            </span>
                          </div>

                          {/* Item Name (Shortened) */}
                          <p className="text-[10px] font-medium text-[#110300] truncate w-full" title={loc.materialName}>
                            {loc.isOccupied ? loc.materialName : 'Empty Slot'}
                          </p>

                          {/* Stock Quantity / Capacity */}
                          <div className="flex items-center justify-between text-[9px] font-mono text-[#685C54] w-full">
                            <span>{loc.isOccupied ? `${loc.currentStockTonnes} t` : '0 t'}</span>
                            <span className="text-[#685C54]">/ {loc.capacityTonnes} t</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                </div>
              );
            })}
          </div>

          {/* Quick Footer inside layout */}
          <div className="pt-2 border-t border-[#DFD5C6] flex items-center justify-between text-[11px] text-[#685C54]">
            <span>Layout: 6 Dedicated Storage Rows · 24 Monitored Locations</span>
            <span className="font-mono text-[#611609]">Active: {selectedLocationId}</span>
          </div>

        </div>

        {/* RIGHT DETAIL PANEL (32%): Stock Movement Graph ABOVE, Selected/Empty Storage Location Details DOWN */}
        <div className="lg:col-span-4 space-y-4">
          
          {/* 1. Inventory Stock Graph with 7d / 30d / 90d Filters (Placed ABOVE) */}
          <div className="bg-[#ECE2D2] border border-[#DFD5C6] rounded-xl p-4.5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-[#110300] uppercase tracking-wider flex items-center gap-1.5">
                  <TrendingDown className="w-3.5 h-3.5 text-[#611609]" />
                  Stock Movement Graph
                </h4>
                <span className="text-[10px] text-[#685C54]">Stock Level vs. Minimum Floor</span>
              </div>

              {/* Time Range Filters */}
              <div className="flex items-center gap-1 bg-[#FFFFFF] p-0.5 rounded border border-[#DFD5C6] text-[10px] font-mono">
                {(['7d', '30d', '90d'] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => setTimeRangeFilter(t)}
                    className={`px-2 py-0.5 rounded transition-all ${
                      timeRangeFilter === t ? 'bg-[#611609] text-white font-bold' : 'text-[#685C54] hover:text-[#110300]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {selectedLocation.isOccupied && stockHistoryData.length > 0 ? (
              <div className="space-y-2 pt-1">
                <div className="h-[180px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={stockHistoryData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#DFD5C6" vertical={false} />
                      <XAxis dataKey="time" stroke="#685C54" fontSize={9} tickLine={false} />
                      <YAxis stroke="#685C54" fontSize={9} tickLine={false} domain={[0, 'auto']} unit="t" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#F6F0E9',
                          borderColor: '#DFD5C6',
                          borderRadius: '8px',
                          fontSize: '11px',
                          color: '#110300'
                        }}
                        formatter={(val: any, name: any) => {
                          if (name === 'stockLevel') return [`${val} Tonnes`, 'Stock Level'];
                          if (name === 'minThreshold') return [`${val} Tonnes`, 'Min Safety Floor'];
                          return [val, name];
                        }}
                      />
                      <ReferenceLine y={selectedSafetyStock} stroke="#8F1D14" strokeDasharray="3 3" />
                      <Line
                        type="monotone"
                        dataKey="stockLevel"
                        stroke="#611609"
                        strokeWidth={2}
                        dot={{ r: 2, fill: '#611609' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex items-center justify-between text-[10px] font-mono text-[#685C54] pt-1 border-t border-[#DFD5C6]">
                  <span className="flex items-center gap-1 text-[#611609]">
                    <span className="w-2 h-0.5 bg-[#611609]" /> Live Stock
                  </span>
                  <span className="flex items-center gap-1 text-[#8F1D14]">
                    <span className="w-2 h-0.5 bg-[#8F1D14] border-dashed" /> Safety Floor ({selectedSafetyStock}t)
                  </span>
                </div>
              </div>
            ) : (
              <div className="h-[180px] flex flex-col items-center justify-center bg-[#FFFFFF]/40 rounded-lg border border-dashed border-[#DFD5C6] text-[#685C54] text-xs">
                <Box className="w-6 h-6 mb-1 text-[#685C54]" />
                <span>No stock movement recorded for empty slot.</span>
              </div>
            )}
          </div>

          {/* 2. Storage Location Detail Panel (Placed DOWN / BELOW the Graph) */}
          <div className="bg-[#ECE2D2] border border-[#DFD5C6] rounded-xl p-4.5 space-y-3.5 shadow-xl">
            <div className="flex items-start justify-between pb-2.5 border-b border-[#DFD5C6]">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-[#611609] bg-[#FFFFFF] px-2 py-0.5 rounded border border-[#DFD5C6]">
                    {selectedLocation.id}
                  </span>
                  <span className="text-xs text-[#685C54]">{selectedLocation.zoneName}</span>
                </div>
                <h4 className="text-sm font-bold text-[#110300] mt-1 truncate max-w-[240px]">
                  {selectedLocation.isOccupied ? selectedLocation.materialName : 'Empty Storage Location'}
                </h4>
              </div>

              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${selectedStatus.badgeClass}`}>
                {selectedLocation.isOccupied ? `${selectedStatus.label} (${selectedPercent}%)` : 'Empty (0%)'}
              </span>
            </div>

            {selectedLocation.isOccupied ? (
              /* Structured Specifications Grid when occupied */
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2 bg-[#FFFFFF] rounded-lg border border-[#DFD5C6]">
                  <span className="text-[10px] text-[#685C54] block font-sans">Current Stock</span>
                  <span className={`text-xs font-bold ${selectedStatus.textClass}`}>
                    {selectedCurrent} Tonnes
                  </span>
                </div>

                <div className="p-2 bg-[#FFFFFF] rounded-lg border border-[#DFD5C6]">
                  <span className="text-[10px] text-[#685C54] block font-sans">Maximum Capacity</span>
                  <span className="text-xs font-bold text-[#110300]">{selectedCap} Tonnes</span>
                </div>

                <div className="p-2 bg-[#FFFFFF] rounded-lg border border-[#DFD5C6]">
                  <span className="text-[10px] text-[#685C54] block font-sans">Reserved Stock</span>
                  <span className="text-xs font-bold text-[#685C54]">{reservedStock} Tonnes</span>
                </div>

                <div className="p-2 bg-[#FFFFFF] rounded-lg border border-[#DFD5C6]">
                  <span className="text-[10px] text-[#685C54] block font-sans">Available Stock</span>
                  <span className="text-xs font-bold text-[#1E5E3A]">{availableStock} Tonnes</span>
                </div>

                <div className="p-2 bg-[#FFFFFF] rounded-lg border border-[#DFD5C6]">
                  <span className="text-[10px] text-[#685C54] block font-sans">Minimum Threshold</span>
                  <span className="text-xs font-bold text-[#8F1D14]">{selectedSafetyStock} Tonnes</span>
                </div>

                <div className="p-2 bg-[#FFFFFF] rounded-lg border border-[#DFD5C6]">
                  <span className="text-[10px] text-[#685C54] block font-sans">Location / Rack</span>
                  <span className="text-xs font-bold text-[#110300] truncate">{selectedLocation.zoneId}</span>
                </div>
              </div>
            ) : (
              /* Empty Storage Location Representation when empty location is selected */
              <div className="p-4 bg-[#FFFFFF]/50 border border-dashed border-[#DFD5C6] rounded-xl text-center space-y-1.5">
                <Box className="w-7 h-7 text-[#685C54] mx-auto mb-1" />
                <span className="font-semibold text-xs text-[#110300] block">Empty Storage Location</span>
                <span className="text-[11px] text-[#685C54] block">
                  Capacity: {selectedCap} Tonnes available for inventory assignment.
                </span>
                <div className="mt-2 pt-2 border-t border-[#DFD5C6]/60 flex justify-between text-[10px] font-mono text-[#685C54]">
                  <span>Rack: {selectedLocation.zoneId}</span>
                  <span>Occupancy: 0%</span>
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-[#DFD5C6] flex items-center justify-between text-[11px] text-[#685C54]">
              <span>Last Audited: Today, 08:00 AM</span>
              <span className={`font-semibold ${selectedLocation.isOccupied ? (daysRemaining <= 10 ? 'text-[#8F1D14]' : 'text-[#1E5E3A]') : 'text-[#685C54]'}`}>
                {selectedLocation.isOccupied ? `${daysRemaining}d Cover` : 'Unassigned'}
              </span>
            </div>
          </div>

          {/* 3. Automatic Warehouse Insights Section */}
          <div className="bg-[#ECE2D2] border border-[#DFD5C6] rounded-xl p-4 space-y-2.5 shadow-xl">
            <h4 className="text-xs font-bold text-[#110300] uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#A4580C]" />
              Warehouse Insights
            </h4>

            <div className="space-y-2 text-xs">
              {criticalOrLowCount > 0 ? (
                <div className="p-2.5 bg-[#8F1D14]/15 border border-[#8F1D14]/30 rounded-lg text-[#8F1D14] flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Replenishment Alert</span>
                    <span className="text-[11px] text-[#FCA5A5]">
                      {criticalOrLowCount} location(s) currently below minimum safety thresholds. Expedited PO release recommended.
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-2 bg-[#1E5E3A]/15 border border-[#1E5E3A]/30 rounded-lg text-[#1E5E3A] flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>All active warehouse inventory slots maintain optimal runway.</span>
                </div>
              )}

              <div className="p-2.5 bg-[#FFFFFF] rounded-lg border border-[#DFD5C6] text-[11px] text-[#685C54] space-y-1">
                <div className="flex justify-between">
                  <span>Capacity Utilization:</span>
                  <span className="font-mono font-bold text-[#110300]">{warehouseUtilizationPct}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Available Storage Headroom:</span>
                  <span className="font-mono font-bold text-[#1E5E3A]">{Math.max(0, totalCapacity - currentStockTotal).toFixed(1)} t</span>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* 5. WORKING UPLOAD WAREHOUSE DATA MODAL */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#ECE2D2] border border-[#DFD5C6] rounded-xl max-w-2xl w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
            
            {/* Modal Header */}
            <div className="p-4 bg-[#FFFFFF] border-b border-[#DFD5C6] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#110300] flex items-center gap-2">
                  <UploadCloud className="w-4 h-4 text-[#611609]" />
                  Upload Warehouse & Inventory Data
                </h3>
                <span className="text-[11px] text-[#685C54]">
                  Supports .xlsx, .xls, .csv · Auto-maps fields, validates quantities, and refreshes the 6-tier layout
                </span>
              </div>
              <button 
                onClick={() => {
                  setIsUploadModalOpen(false);
                  resetUploadForm();
                }}
                className="text-[#685C54] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto flex-1 space-y-4 text-xs">
              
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

              {!selectedFile ? (
                <div className="space-y-3">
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
                      isDragOver ? 'border-[#611609] bg-[#611609]/10' : 'border-[#DFD5C6] hover:border-[#611609]/50 hover:bg-[#FFFFFF]/50'
                    }`}
                  >
                    <FileSpreadsheet className="w-10 h-10 text-[#611609] mx-auto mb-2 opacity-80" />
                    <span className="text-sm font-bold text-[#110300] block">
                      Drag & Drop Excel/CSV Warehouse file here
                    </span>
                    <span className="text-xs text-[#685C54] block mt-1">
                      or click to browse your computer
                    </span>
                    <span className="inline-block mt-3 px-2 py-0.5 rounded bg-[#FFFFFF] border border-[#DFD5C6] text-[10px] text-[#685C54] font-mono">
                      Supported: .xlsx, .xls, .csv
                    </span>
                  </div>

                  <div className="p-3 bg-[#FFFFFF]/70 border border-[#DFD5C6] rounded-lg flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-[#110300] block">Quick Test?</span>
                      <span className="text-[11px] text-[#685C54]">Load pre-configured warehouse slots data.</span>
                    </div>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        const sampleData = [
                          { 'Location': 'B-01-01', 'Material Name': 'HDPE 500 Virgin Polymer', 'Capacity': 50, 'Current Stock': 38.5, 'Zone': 'Zone B' },
                          { 'Location': 'E-01-01', 'Material Name': 'Industrial Stretch Film', 'Capacity': 20, 'Current Stock': 15.0, 'Zone': 'Zone E' },
                          { 'Location': 'C-01-01', 'Material Name': 'M4 Threaded Brass Inserts', 'Capacity': 10, 'Current Stock': 8.5, 'Zone': 'Zone C' }
                        ];
                        const ws = XLSX.utils.json_to_sheet(sampleData);
                        const wb = XLSX.utils.book_new();
                        XLSX.utils.book_append_sheet(wb, ws, 'WarehouseData');
                        const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
                        const blob = new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
                        const file = new File([blob], 'warehouse_update.xlsx', { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
                        handleFileChosen(file);
                      }}
                      className="text-xs py-1 px-2.5 flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#A4580C]" />
                      Load Sample Excel
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-3 bg-[#FFFFFF] border border-[#DFD5C6] rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
                      <div>
                        <span className="font-bold text-[#110300] block">{selectedFile.name}</span>
                        <span className="text-[11px] text-[#685C54]">
                          {(selectedFile.size / 1024).toFixed(1)} KB · {sheetRows.length} records detected
                        </span>
                      </div>
                    </div>
                    <button onClick={resetUploadForm} className="text-xs text-[#8F1D14] hover:underline">
                      Replace
                    </button>
                  </div>

                  {/* Column Mapping Section */}
                  <div className="space-y-2">
                    <span className="font-semibold text-[#110300] block">Column Mapping</span>
                    <div className="bg-[#FFFFFF] border border-[#DFD5C6] rounded-lg p-3 space-y-2 max-h-40 overflow-y-auto">
                      {columnMappings.map((m, idx) => (
                        <div key={idx} className="flex items-center justify-between text-xs">
                          <span className="font-mono text-[#110300] truncate max-w-[180px]">{m.excelColumn}</span>
                          <span className="text-[#685C54]">→</span>
                          <select
                            value={m.mappedField}
                            onChange={(e) => handleMappingChange(m.excelColumn, e.target.value)}
                            className="bg-[#ECE2D2] border border-[#DFD5C6] rounded px-2 py-1 text-xs text-[#611609]"
                          >
                            <option value="">-- Ignore --</option>
                            <option value="name">Material Name *</option>
                            <option value="capacityTonnes">Capacity *</option>
                            <option value="utilizedTonnes">Current Stock *</option>
                            <option value="zone">Zone / Tier</option>
                          </select>
                        </div>
                      ))}
                    </div>
                  </div>

                  {validationIssues.length > 0 && (
                    <div className="p-2.5 bg-[#8F1D14]/15 border border-[#8F1D14]/30 rounded-lg text-xs text-[#8F1D14]">
                      {validationIssues.join(' ')}
                    </div>
                  )}
                </div>
              )}

              {parseError && (
                <div className="p-2.5 bg-[#8F1D14]/15 border border-[#8F1D14]/30 rounded-lg text-xs text-[#8F1D14]">
                  {parseError}
                </div>
              )}

            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-[#FFFFFF] border-t border-[#DFD5C6] flex items-center justify-between">
              <Button
                variant="secondary"
                onClick={() => {
                  setIsUploadModalOpen(false);
                  resetUploadForm();
                }}
                className="text-xs py-1.5 px-3"
              >
                Cancel
              </Button>

              <Button
                variant="primary"
                onClick={handleConfirmImport}
                disabled={!selectedFile || sheetRows.length === 0 || validationIssues.length > 0}
                className="text-xs py-1.5 px-4 bg-[#1E5E3A] hover:bg-[#1E5E3A] text-white font-bold"
              >
                Confirm & Refresh Warehouse
              </Button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
