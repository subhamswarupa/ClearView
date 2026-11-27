import React, { useState, useRef, useMemo } from 'react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Search,
  UploadCloud,
  FileSpreadsheet,
  X,
  AlertCircle,
  Sparkles,
  TrendingDown,
  Box,
  Layers,
  Check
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

// Configurable stock status color thresholds:
// 0–30% = Red (Low stock)
// 31–70% = Yellow/Orange (Medium stock)
// 71–100% = Green (High stock)
export function getWarehouseStockStatus(storageLevelPct: number) {
  if (storageLevelPct <= 0) {
    return {
      label: 'Empty',
      level: 'empty',
      badgeClass: 'bg-[#4B5563]/20 text-[#9CA3AF] border-[#4B5563]/40',
      barColor: 'bg-[#4B5563]',
      textClass: 'text-[#9CA3AF]',
      boxBg: 'bg-[#1E293B]',
      borderClass: 'border-[#334155]'
    };
  } else if (storageLevelPct <= 30) {
    return {
      label: 'Low Stock',
      level: 'low',
      badgeClass: 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/40',
      barColor: 'bg-[#EF4444]',
      textClass: 'text-[#EF4444]',
      boxBg: 'bg-[#EF4444]/20 hover:bg-[#EF4444]/30',
      borderClass: 'border-[#EF4444]/60'
    };
  } else if (storageLevelPct <= 70) {
    return {
      label: 'Medium Stock',
      level: 'medium',
      badgeClass: 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/40',
      barColor: 'bg-[#F59E0B]',
      textClass: 'text-[#F59E0B]',
      boxBg: 'bg-[#F59E0B]/20 hover:bg-[#F59E0B]/30',
      borderClass: 'border-[#F59E0B]/60'
    };
  } else {
    return {
      label: 'High Stock',
      level: 'high',
      badgeClass: 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/40',
      barColor: 'bg-[#22C55E]',
      textClass: 'text-[#22C55E]',
      boxBg: 'bg-[#22C55E]/20 hover:bg-[#22C55E]/30',
      borderClass: 'border-[#22C55E]/60'
    };
  }
}

const WAREHOUSE_ZONES = [
  { id: 'all', label: 'All Zones', name: 'Complete Plant Complex' },
  { id: 'Zone A', label: 'Zone A', name: 'Receiving' },
  { id: 'Zone B', label: 'Zone B', name: 'Raw Materials' },
  { id: 'Zone C', label: 'Zone C', name: 'Components' },
  { id: 'Zone D', label: 'Zone D', name: 'Assembly' },
  { id: 'Zone E', label: 'Zone E', name: 'Packaging' },
  { id: 'Zone F', label: 'Zone F', name: 'Finished Goods' },
  { id: 'Zone G', label: 'Zone G', name: 'Shipping' },
];

export const WarehouseView: React.FC<WarehouseViewProps> = ({ 
  warehouses: initialWarehousesList, 
  onUpdateWarehouses,
  onAddUploadedFile,
}) => {
  const [warehouses, setWarehouses] = useState<WarehouseLocationItem[]>(initialWarehousesList);
  const [storageLocations, setStorageLocations] = useState<WarehouseStorageLocation[]>(initialStorageLocations);
  const [selectedLocationId, setSelectedLocationId] = useState<string>('B-01-01');
  const [selectedZoneFilter, setSelectedZoneFilter] = useState<string>('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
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

  // Calculations for top 4 summary metrics (based on actual warehouse records)
  const totalCapacity = useMemo(() => warehouses.reduce((a, w) => a + (w.capacityTonnes || 0), 0), [warehouses]);
  const totalRemaining = useMemo(() => warehouses.reduce((a, w) => a + (w.utilizedTonnes || 0), 0), [warehouses]);
  const overallUtilization = totalCapacity > 0 ? Math.round((totalRemaining / totalCapacity) * 100) : 0;
  const overallStatus = getWarehouseStockStatus(overallUtilization);

  const lowStockCount = useMemo(() => {
    return warehouses.filter(w => {
      const pct = w.capacityTonnes > 0 ? Math.round((w.utilizedTonnes / w.capacityTonnes) * 100) : 0;
      return pct <= 30;
    }).length;
  }, [warehouses]);

  // Filtered storage locations for the floor map
  const filteredLocations = useMemo(() => {
    return storageLocations.filter(loc => {
      if (selectedZoneFilter !== 'all' && loc.zoneId !== selectedZoneFilter) return false;
      if (selectedStatusFilter === 'occupied' && !loc.isOccupied) return false;
      if (selectedStatusFilter === 'empty' && loc.isOccupied) return false;
      if (selectedStatusFilter === 'low' && loc.status !== 'low-stock') return false;
      if (selectedStatusFilter === 'medium' && loc.status !== 'medium-stock') return false;
      if (selectedStatusFilter === 'high' && loc.status !== 'high-stock') return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          loc.id.toLowerCase().includes(q) ||
          loc.zoneName.toLowerCase().includes(q) ||
          loc.materialName.toLowerCase().includes(q) ||
          (loc.materialId && loc.materialId.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [storageLocations, selectedZoneFilter, selectedStatusFilter, searchQuery]);

  // Calculations for selected location metrics
  const selectedCap = selectedLocation?.capacityTonnes || 0;
  const selectedCurrent = selectedLocation?.currentStockTonnes || 0;
  const selectedDailyRate = selectedLocation?.dailyConsumptionTonnes || 0;
  const selectedPercent = selectedLocation?.utilizationPercent || 0;
  const daysRemaining = (selectedLocation?.isOccupied && selectedDailyRate > 0)
    ? Math.floor(selectedCurrent / selectedDailyRate)
    : 0;
  const selectedStatusInfo = getWarehouseStockStatus(selectedLocation?.isOccupied ? selectedPercent : 0);

  // Generate Stock Depletion Series data for the Selected Location
  const stockDepletionData = useMemo(() => {
    if (!selectedLocation || !selectedLocation.isOccupied || selectedLocation.currentStockTonnes <= 0) {
      return [];
    }

    const currentStock = selectedLocation.currentStockTonnes;
    const dailyRate = selectedLocation.dailyConsumptionTonnes > 0 ? selectedLocation.dailyConsumptionTonnes : 0.8;
    const safetyStock = selectedLocation.safetyStockTonnes || Math.round(selectedLocation.capacityTonnes * 0.15 * 10) / 10;
    const dataPoints: Array<{
      day: string;
      dayIndex: number;
      historicalStock: number | null;
      projectedStock: number | null;
      safetyThreshold: number;
    }> = [];

    // Historical (-14 days to Day 0)
    for (let d = -14; d <= 0; d += 2) {
      const pastStock = Math.min(
        selectedLocation.capacityTonnes,
        Math.round((currentStock + Math.abs(d) * (dailyRate * (0.95 + ((Math.abs(d) % 3) * 0.05)))) * 10) / 10
      );
      dataPoints.push({
        day: d === 0 ? 'Today' : `Day ${d}`,
        dayIndex: d,
        historicalStock: pastStock,
        projectedStock: d === 0 ? pastStock : null,
        safetyThreshold: safetyStock
      });
    }

    // Projected Future (Day +2 to Day +30)
    for (let d = 2; d <= 30; d += 2) {
      const proj = Math.max(0, Math.round((currentStock - d * dailyRate) * 10) / 10);
      dataPoints.push({
        day: `+${d}d`,
        dayIndex: d,
        historicalStock: null,
        projectedStock: proj,
        safetyThreshold: safetyStock
      });
    }

    return dataPoints;
  }, [selectedLocation]);

  // Handle uploaded warehouse file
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

      if (!hasName) issues.push('Warehouse/Silo Name column is required.');
      if (!hasCap) issues.push('Storage Capacity column is required.');
      if (!hasStock) issues.push('Current Stock Remaining column is required.');

      setValidationIssues(issues);
      setIsParsing(false);
    } catch (err) {
      setIsParsing(false);
      setParseError((err as Error).message || 'Failed to parse Excel file.');
    }
  };

  const handleSheetChange = (sheet: string) => {
    if (!workbook) return;
    setSelectedSheet(sheet);
    const data = extractSheetData(workbook, sheet);
    setSheetHeaders(data.headers);
    setSheetRows(data.rows);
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

    const importedWarehouses: WarehouseLocationItem[] = sheetRows.map((r, i) => {
      const name = String(r[mapObj['name']] || `Warehouse Silo ${i + 1}`).trim();
      const zone = r[mapObj['zone']] ? String(r[mapObj['zone']]).trim() : `Zone ${String.fromCharCode(65 + (i % 6))}`;
      const address = r[mapObj['address']] ? String(r[mapObj['address']]).trim() : 'Central Plant Complex, Cuttack';
      const cap = Number(r[mapObj['capacityTonnes']]) || 50;

      let util = Number(r[mapObj['utilizedTonnes']]);
      const received = r[mapObj['totalReceivedTonnes']] !== undefined && r[mapObj['totalReceivedTonnes']] !== ''
        ? Number(r[mapObj['totalReceivedTonnes']])
        : undefined;
      const issued = r[mapObj['stockIssuedTonnes']] !== undefined && r[mapObj['stockIssuedTonnes']] !== ''
        ? Number(r[mapObj['stockIssuedTonnes']])
        : undefined;

      if (isNaN(util)) {
        if (received !== undefined && issued !== undefined) {
          util = Math.max(0, received - issued);
        } else {
          util = 35;
        }
      }

      const totalReceived = received !== undefined ? received : Math.round(util * 1.15 * 10) / 10;
      const pct = cap > 0 ? Math.round((util / cap) * 100) : 0;
      const status = pct <= 30 ? 'low-stock' : pct <= 70 ? 'medium-stock' : 'high-stock';

      return {
        id: `wh_${name.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
        name,
        zone,
        address,
        capacityTonnes: cap,
        utilizedTonnes: util,
        totalReceivedTonnes: totalReceived,
        utilizationPercent: pct,
        temperatureControlled: true,
        activeBatches: 5,
        status: status as any
      };
    });

    // Merge with existing warehouses
    const updatedWarehouses = [...warehouses];
    importedWarehouses.forEach(newWh => {
      const existingIdx = updatedWarehouses.findIndex(w => w.name.toLowerCase() === newWh.name.toLowerCase());
      if (existingIdx >= 0) {
        updatedWarehouses[existingIdx] = {
          ...updatedWarehouses[existingIdx],
          ...newWh
        };
      } else {
        updatedWarehouses.push(newWh);
      }
    });

    setWarehouses(updatedWarehouses);
    if (onUpdateWarehouses) onUpdateWarehouses(updatedWarehouses);

    // Also update matching storage locations in Zone B
    setStorageLocations(prevLocations => {
      return prevLocations.map(loc => {
        if (loc.warehouseId) {
          const matchWh = updatedWarehouses.find(w => w.id === loc.warehouseId);
          if (matchWh) {
            const pct = matchWh.capacityTonnes > 0 ? Math.round((matchWh.utilizedTonnes / matchWh.capacityTonnes) * 100) : 0;
            const st = pct <= 30 ? 'low-stock' : pct <= 70 ? 'medium-stock' : 'high-stock';
            return {
              ...loc,
              capacityTonnes: matchWh.capacityTonnes,
              currentStockTonnes: matchWh.utilizedTonnes,
              totalReceivedTonnes: matchWh.totalReceivedTonnes || matchWh.utilizedTonnes,
              stockConsumedTonnes: Math.max(0, (matchWh.totalReceivedTonnes || matchWh.utilizedTonnes) - matchWh.utilizedTonnes),
              utilizationPercent: pct,
              status: st as any
            };
          }
        }
        return loc;
      });
    });

    // Register with Data Management
    if (onAddUploadedFile) {
      const fileMeta: UploadedDataFile = {
        id: `file_${Date.now()}`,
        filename: selectedFile.name,
        category: 'Warehouse',
        rowCount: importedWarehouses.length,
        fileSize: `${(selectedFile.size / 1024).toFixed(1)} KB`,
        uploadedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short' }),
        status: 'Verified & Committed',
        rawData: sheetRows.slice(0, 50),
        headers: sheetHeaders
      };
      onAddUploadedFile(fileMeta);
    }

    setIsUploadModalOpen(false);
    resetUploadForm();
    setSuccessToast(`Successfully imported ${importedWarehouses.length} warehouse facility records!`);
    setTimeout(() => setSuccessToast(null), 4500);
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

  // Sample Excel Generator for 1-click test
  const handleGenerateSampleWarehouseFile = () => {
    const sampleData = [
      { 'Warehouse Name': 'Silo 1 - North Polymer Tank', 'Zone': 'Zone A', 'Address': 'Central Chemical Yard, Bay 1', 'Storage Capacity': 50, 'Total Stock Received': 45, 'Current Stock Remaining': 38.5 },
      { 'Warehouse Name': 'Silo 2 - Extrusion Bulk Silo', 'Zone': 'Zone A', 'Address': 'Extrusion Feeder Gantry, Bay 2', 'Storage Capacity': 40, 'Total Stock Received': 40, 'Current Stock Remaining': 36.8 },
      { 'Warehouse Name': 'Warehouse Bay 3 - Bagged Virgin Resins', 'Zone': 'Zone B', 'Address': 'Finished Materials Depot, Building 2', 'Storage Capacity': 65, 'Total Stock Received': 55, 'Current Stock Remaining': 42.0 },
      { 'Warehouse Name': 'Warehouse Bay 4 - Additives & Masterbatches', 'Zone': 'Zone C', 'Address': 'Specialty Additives Climate Bay', 'Storage Capacity': 25, 'Total Stock Received': 22, 'Current Stock Remaining': 6.5 }
    ];

    const ws = XLSX.utils.json_to_sheet(sampleData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'WarehouseData');
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const file = new File([blob], 'warehouse_storage_schedule.xlsx', { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    handleFileChosen(file);
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Header (Exact heading, subtitle, upload button) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#E6EDF7] tracking-tight">Operations · Warehouse & Storage</h2>
          <p className="text-xs sm:text-sm text-[#9FB0C9] mt-0.5">
            Monitor bulk polymer silos, raw material bays, environmental storage conditions and available capacity.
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
          <UploadCloud className="w-3.5 h-3.5 text-[#60A5FA]" />
          + Upload Warehouse Data
        </Button>
      </div>

      {/* Success Notification Toast */}
      {successToast && (
        <div className="p-3.5 bg-[#22C55E]/15 border border-[#22C55E]/40 rounded-xl text-xs text-[#22C55E] flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{successToast}</span>
          </div>
          <span className="text-[10px] font-mono text-[#E6EDF7]">Connected to Data Management</span>
        </div>
      )}

      {/* 2. Four Summary KPI Cards (Calculated using actual warehouse records) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-[#111A2E] border border-[#24324D] rounded-xl p-4">
          <span className="text-xs text-[#7A8BA8] block">Total Storage Capacity</span>
          <span className="text-2xl font-bold text-[#E6EDF7] font-mono mt-1 block">
            {totalCapacity} Tonnes
          </span>
          <span className="text-[10px] text-[#7A8BA8] mt-1 block">Across {warehouses.length} active facilities</span>
        </div>

        <div className="bg-[#111A2E] border border-[#24324D] rounded-xl p-4">
          <span className="text-xs text-[#7A8BA8] block">Utilized Stock</span>
          <span className="text-2xl font-bold text-[#60A5FA] font-mono mt-1 block">
            {totalRemaining.toFixed(1)} Tonnes
          </span>
          <span className="text-[10px] text-[#22C55E] mt-1 block">Physical balance in holding</span>
        </div>

        <div className="bg-[#111A2E] border border-[#24324D] rounded-xl p-4">
          <span className="text-xs text-[#7A8BA8] block">Overall Storage Load</span>
          <span className={`text-2xl font-bold font-mono mt-1 block ${overallStatus.textClass}`}>
            {overallUtilization}%
          </span>
          <span className={`text-[10px] font-semibold mt-1 block ${overallStatus.textClass}`}>
            {overallStatus.label} ({overallUtilization <= 30 ? '0–30% Red' : overallUtilization <= 70 ? '31–70% Yellow' : '71–100% Green'})
          </span>
        </div>

        <div className="bg-[#111A2E] border border-[#24324D] rounded-xl p-4">
          <span className="text-xs text-[#7A8BA8] block">Critical Silo Alerts</span>
          <span className={`text-2xl font-bold font-mono mt-1 block ${lowStockCount > 0 ? 'text-[#EF4444]' : 'text-[#22C55E]'}`}>
            {lowStockCount} Critical
          </span>
          <span className="text-[10px] text-[#7A8BA8] mt-1 block">Below 30% capacity threshold</span>
        </div>
      </div>

      {/* 3. FINAL INTEGRATED LAYOUT: Floor Map & Stock Depletion Graph side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        
        {/* LEFT / CENTER: Unified Interactive Warehouse Floor Map (7 Columns) */}
        <div className="lg:col-span-7 bg-[#111A2E] border border-[#24324D] rounded-xl p-5 flex flex-col justify-between space-y-4 shadow-xl">
          <div className="space-y-4">
            
            {/* Map Header & Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Box className="w-5 h-5 text-[#60A5FA]" />
                  <h3 className="text-base font-bold text-[#E6EDF7]">Interactive Warehouse Floor Map</h3>
                </div>
                <p className="text-xs text-[#7A8BA8] mt-0.5">
                  Click any bay block to inspect stored materials, capacity, and reflect stock trajectory in the graph.
                </p>
              </div>

              {/* Quick Search */}
              <div className="relative min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-[#7A8BA8] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search location (e.g. B-01-01)..."
                  className="w-full bg-[#16223A] border border-[#24324D] rounded-lg pl-8 pr-3 py-1.5 text-xs text-[#E6EDF7] placeholder-[#7A8BA8] focus-ring"
                />
              </div>
            </div>

            {/* Zone Filter Tabs & Status Filters */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-[#24324D]">
              <div className="flex items-center gap-1 overflow-x-auto pb-1 max-w-full text-xs">
                {WAREHOUSE_ZONES.map(z => {
                  const isActive = selectedZoneFilter === z.id;
                  return (
                    <button
                      key={z.id}
                      onClick={() => setSelectedZoneFilter(z.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                        isActive 
                          ? 'bg-[#60A5FA] text-[#0B1220] font-bold shadow-sm' 
                          : 'bg-[#16223A] text-[#9FB0C9] hover:text-[#E6EDF7] hover:bg-[#1E2E4A]'
                      }`}
                    >
                      {z.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1 shrink-0 text-[11px]">
                <span className="text-[#7A8BA8] mr-1 hidden sm:inline">Filter:</span>
                {[
                  { id: 'all', label: 'All' },
                  { id: 'occupied', label: 'Occupied' },
                  { id: 'empty', label: 'Empty' },
                  { id: 'low', label: 'Low' },
                  { id: 'medium', label: 'Med' },
                  { id: 'high', label: 'High' },
                ].map(f => (
                  <button
                    key={f.id}
                    onClick={() => setSelectedStatusFilter(f.id)}
                    className={`px-2 py-0.5 rounded text-[11px] font-medium transition-all ${
                      selectedStatusFilter === f.id
                        ? 'bg-[#24324D] text-[#E6EDF7] border border-[#60A5FA]/60 font-semibold'
                        : 'text-[#7A8BA8] hover:text-[#E6EDF7]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Map Legend */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/40">
                <span className="w-1.5 h-1.5 rounded-full bg-[#EF4444]" />
                0–30% Low (Red)
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/40">
                <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
                31–70% Med (Yellow)
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-[#22C55E]/20 text-[#22C55E] border border-[#22C55E]/40">
                <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
                71–100% High (Green)
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-[#334155] text-[#94A3B8] border border-[#475569]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#475569]" />
                Empty Bay (Grey)
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-[#60A5FA]/20 text-[#60A5FA] border border-[#60A5FA]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#60A5FA]" />
                Selected (Blue Ring)
              </span>
            </div>

            {/* UNIFIED FLOOR MAP MATRIX - Organized into One Clean Part */}
            <div className="space-y-3.5 max-h-[620px] overflow-y-auto pr-1">
              {WAREHOUSE_ZONES.filter(z => z.id !== 'all').map(zone => {
                if (selectedZoneFilter !== 'all' && selectedZoneFilter !== zone.id) return null;
                const zoneLocations = filteredLocations.filter(l => l.zoneId === zone.id);
                if (zoneLocations.length === 0) return null;

                return (
                  <div key={zone.id} className="p-3 bg-[#0B1220]/75 rounded-xl border border-[#24324D]/80 space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#60A5FA]" />
                        <span className="text-[#E6EDF7] font-bold">{zone.id} — {zone.name}</span>
                      </div>
                      <span className="text-[10px] text-[#7A8BA8] font-mono">
                        {zoneLocations.filter(l => l.isOccupied).length} Occupied / {zoneLocations.length} Bays
                      </span>
                    </div>

                    {/* Individual Bay Blocks */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {zoneLocations.map(loc => {
                        const isSelected = loc.id === selectedLocationId;
                        const st = getWarehouseStockStatus(loc.isOccupied ? loc.utilizationPercent : 0);

                        return (
                          <button
                            key={loc.id}
                            onClick={() => setSelectedLocationId(loc.id)}
                            className={`p-2.5 rounded-lg border text-left transition-all duration-200 relative group flex flex-col justify-between h-[100px] ${
                              isSelected 
                                ? 'ring-2 ring-[#60A5FA] border-[#60A5FA] bg-[#1E2E4A] shadow-lg shadow-[#60A5FA]/20' 
                                : `${st.boxBg} ${st.borderClass}`
                            }`}
                          >
                            <div className="flex items-center justify-between w-full">
                              <span className={`text-[11px] font-mono font-bold ${isSelected ? 'text-[#60A5FA]' : 'text-[#E6EDF7]'}`}>
                                {loc.id}
                              </span>
                              <span className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded border ${st.badgeClass}`}>
                                {loc.isOccupied ? `${loc.utilizationPercent}%` : '0%'}
                              </span>
                            </div>

                            {/* Available things present in this box */}
                            <div className="space-y-0.5 my-1">
                              <p className="text-[11px] font-medium text-[#E6EDF7] truncate max-w-[130px]" title={loc.materialName}>
                                {loc.isOccupied ? loc.materialName : 'Empty Storage Bay'}
                              </p>
                              <p className="text-[10px] font-mono text-[#9FB0C9]">
                                {loc.isOccupied ? `${loc.currentStockTonnes} / ${loc.capacityTonnes} t` : `Capacity: ${loc.capacityTonnes} t`}
                              </p>
                            </div>

                            {/* Progress bar inside the box */}
                            <div className="w-full h-1.5 bg-[#0B1220]/80 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${st.barColor}`}
                                style={{ width: `${Math.min(100, Math.max(0, loc.utilizationPercent))}%` }}
                              />
                            </div>

                            {/* Tooltip on Hover */}
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-30 pointer-events-none w-52 p-2.5 bg-[#0B1220] border border-[#24324D] rounded-lg shadow-2xl text-[10px] text-[#E6EDF7]">
                              <div className="font-bold text-[#60A5FA] flex justify-between">
                                <span>Bay {loc.id}</span>
                                <span>{loc.zoneId}</span>
                              </div>
                              <div className="text-[#CBD5E1] truncate font-medium mt-0.5">{loc.isOccupied ? loc.materialName : 'Empty Bay'}</div>
                              <div className="mt-1.5 pt-1.5 border-t border-[#24324D] flex justify-between font-mono">
                                <span>Stock: {loc.currentStockTonnes} t</span>
                                <span className={st.textClass}>{loc.utilizationPercent}% ({st.label})</span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

          </div>

          {/* Bottom helper info */}
          <div className="pt-3 border-t border-[#24324D] flex items-center justify-between text-[11px] text-[#7A8BA8]">
            <span>Click any location box above to dynamically graph its stock consumption and forecast runway.</span>
            <span className="font-mono text-[#60A5FA]">Active Bay: {selectedLocationId}</span>
          </div>
        </div>

        {/* RIGHT: Stock Depletion Graph beside the Floor Map (5 Columns) */}
        <div className="lg:col-span-5 bg-[#111A2E] border border-[#24324D] rounded-xl p-5 flex flex-col justify-between space-y-4 shadow-xl">
          
          <div className="space-y-4">
            
            {/* Graph Header displaying the Selected Bay Information */}
            <div className="space-y-2 pb-3 border-b border-[#24324D]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingDown className="w-5 h-5 text-[#60A5FA]" />
                  <h3 className="text-base font-bold text-[#E6EDF7]">Stock Depletion Graph</h3>
                </div>
                <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-full border ${selectedStatusInfo.badgeClass}`}>
                  {selectedLocation.isOccupied ? `${selectedStatusInfo.label} (${selectedPercent}%)` : 'Empty (0%)'}
                </span>
              </div>

              {/* Bay & Material Title Strip */}
              <div className="p-3 bg-[#16223A] rounded-lg border border-[#24324D] flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-[#60A5FA] bg-[#111A2E] px-2 py-0.5 rounded border border-[#24324D]">
                      Bay {selectedLocation.id}
                    </span>
                    <span className="text-xs text-[#7A8BA8]">
                      {selectedLocation.zoneId} · {selectedLocation.zoneName}
                    </span>
                  </div>
                  <h4 className="text-xs font-semibold text-[#E6EDF7] mt-1 truncate max-w-[280px]">
                    {selectedLocation.isOccupied ? selectedLocation.materialName : 'Empty Storage Location'}
                  </h4>
                </div>

                <div className="text-right font-mono">
                  <span className="text-[10px] text-[#7A8BA8] block">Current Stock</span>
                  <span className={`text-sm font-bold ${selectedStatusInfo.textClass}`}>
                    {selectedCurrent} / {selectedCap} t
                  </span>
                </div>
              </div>
            </div>

            {/* Graph Canvas */}
            {selectedLocation.isOccupied && stockDepletionData.length > 0 ? (
              <div className="space-y-4">
                
                {/* Runway Callout Badge */}
                <div className="flex items-center justify-between text-xs font-mono p-2.5 bg-[#0B1220] rounded-lg border border-[#24324D]">
                  <div className="flex items-center gap-1.5 text-[#9FB0C9]">
                    <Clock className="w-4 h-4 text-[#60A5FA]" />
                    <span>Runway Forecast:</span>
                  </div>
                  <span className={`font-bold ${daysRemaining <= 10 ? 'text-[#EF4444]' : 'text-[#22C55E]'}`}>
                    {daysRemaining} Days Cover remaining
                  </span>
                </div>

                {/* Recharts Line Graph */}
                <div className="h-[320px] w-full pt-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={stockDepletionData} margin={{ top: 12, right: 12, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#24324D" vertical={false} />
                      <XAxis 
                        dataKey="day" 
                        stroke="#7A8BA8" 
                        fontSize={10} 
                        tickLine={false} 
                      />
                      <YAxis 
                        stroke="#7A8BA8" 
                        fontSize={10} 
                        tickLine={false} 
                        domain={[0, 'auto']}
                        unit="t"
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0B1220',
                          borderColor: '#24324D',
                          borderRadius: '8px',
                          fontSize: '11px',
                          color: '#E6EDF7'
                        }}
                        formatter={(value: any, name: string) => {
                          if (name === 'historicalStock') return [`${value} Tonnes`, 'Historical Stock'];
                          if (name === 'projectedStock') return [`${value} Tonnes`, 'Projected Runway'];
                          if (name === 'safetyThreshold') return [`${value} Tonnes`, 'Safety Buffer'];
                          return [value, name];
                        }}
                      />

                      {/* Safety Buffer Reference Line */}
                      <ReferenceLine 
                        y={selectedLocation.safetyStockTonnes || 5} 
                        stroke="#EF4444" 
                        strokeDasharray="4 4" 
                        label={{ value: 'Safety Floor', fill: '#EF4444', fontSize: 9, position: 'right' }} 
                      />

                      {/* Historical Line (Solid Blue) */}
                      <Line
                        type="monotone"
                        dataKey="historicalStock"
                        stroke="#60A5FA"
                        strokeWidth={2.5}
                        dot={{ r: 2.5, fill: '#60A5FA' }}
                        activeDot={{ r: 5 }}
                        connectNulls={false}
                      />

                      {/* Projected Line (Dashed Amber) */}
                      <Line
                        type="monotone"
                        dataKey="projectedStock"
                        stroke="#F59E0B"
                        strokeWidth={2}
                        strokeDasharray="5 5"
                        dot={{ r: 2, fill: '#F59E0B' }}
                        connectNulls={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                {/* Graph Curve Legend */}
                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono pt-2 border-t border-[#24324D]">
                  <div className="flex items-center gap-1.5 text-[#9FB0C9]">
                    <span className="w-2.5 h-0.5 bg-[#60A5FA]" />
                    <span>Past 14 Days (Recorded)</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[#F59E0B]">
                    <span className="w-2.5 h-0.5 bg-[#F59E0B] border-dashed" />
                    <span>Next 30 Days (Projected)</span>
                  </div>
                </div>

                {daysRemaining <= 12 && (
                  <div className="p-2.5 bg-[#EF4444]/10 border border-[#EF4444]/30 rounded-lg text-xs text-[#EF4444] flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>Depletion will breach safety stock in {daysRemaining} days. Replenishment PO advised.</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-[380px] flex flex-col items-center justify-center bg-[#16223A]/40 rounded-xl border border-dashed border-[#24324D] text-[#7A8BA8] text-xs p-6 text-center space-y-2">
                <Box className="w-10 h-10 text-[#4B5563]" />
                <span className="font-semibold text-[#E6EDF7]">Bay {selectedLocation.id} is empty</span>
                <span className="text-[11px]">No active inventory depletion curve available for empty storage locations. Select an occupied bay from the floor map to view stock runway.</span>
              </div>
            )}

          </div>

          <div className="text-[11px] text-[#7A8BA8] pt-3 border-t border-[#24324D] flex justify-between font-mono">
            <span>Burn Rate: ~{selectedDailyRate || 0.8} t/day</span>
            <span>Safety Stock: {selectedLocation.safetyStockTonnes || 5} t</span>
          </div>

        </div>

      </div>

      {/* 4. WORKING UPLOAD WAREHOUSE DATA MODAL */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#111A2E] border border-[#24324D] rounded-xl max-w-2xl w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
            
            {/* Modal Header */}
            <div className="p-4 bg-[#16223A] border-b border-[#24324D] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#E6EDF7] flex items-center gap-2">
                  <UploadCloud className="w-4 h-4 text-[#60A5FA]" />
                  Upload Warehouse & Storage Data
                </h3>
                <span className="text-[11px] text-[#7A8BA8]">
                  Supports .xlsx, .xls, .csv · Auto-calculates storage capacity, received stock, and stock levels
                </span>
              </div>
              <button 
                onClick={() => {
                  setIsUploadModalOpen(false);
                  resetUploadForm();
                }}
                className="text-[#7A8BA8] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto flex-1 space-y-4 text-xs">
              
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

              {/* Drag and Drop Zone */}
              {!selectedFile ? (
                <div className="space-y-3">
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
                    className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                      isDragOver
                        ? 'border-[#60A5FA] bg-[#60A5FA]/10'
                        : 'border-[#24324D] hover:border-[#60A5FA]/50 hover:bg-[#16223A]/50'
                    }`}
                  >
                    <FileSpreadsheet className="w-10 h-10 text-[#60A5FA] mx-auto mb-2 opacity-80" />
                    <span className="text-sm font-bold text-[#E6EDF7] block">
                      Drag & Drop your Warehouse Excel/CSV File here
                    </span>
                    <span className="text-xs text-[#7A8BA8] block mt-1">
                      or click to browse your computer
                    </span>
                    <span className="inline-block mt-3 px-2 py-0.5 rounded bg-[#16223A] border border-[#24324D] text-[10px] text-[#7A8BA8] font-mono">
                      Supported: .xlsx, .xls, .csv
                    </span>
                  </div>

                  {/* 1-Click Sample File Generator Button */}
                  <div className="p-3 bg-[#16223A]/70 border border-[#24324D] rounded-lg flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-[#E6EDF7] block">Want to test immediately?</span>
                      <span className="text-[11px] text-[#7A8BA8]">Load pre-configured polymer silos & raw material bays data.</span>
                    </div>
                    <Button
                      variant="secondary"
                      onClick={handleGenerateSampleWarehouseFile}
                      className="text-xs py-1 px-2.5 flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
                      Load Sample Excel
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  
                  {/* File Metadata Card */}
                  <div className="p-3.5 bg-[#16223A] border border-[#24324D] rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-[#22C55E]/15 border border-[#22C55E]/30 flex items-center justify-center text-[#22C55E]">
                        <FileSpreadsheet className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-bold text-[#E6EDF7] flex items-center gap-2">
                          <span>{selectedFile.name}</span>
                          <span className="text-[10px] px-2 py-0.2 rounded bg-[#22C55E]/20 text-[#22C55E] font-mono">
                            {(selectedFile.size / 1024).toFixed(1)} KB
                          </span>
                        </div>
                        <span className="text-[11px] text-[#7A8BA8]">
                          {sheetRows.length} warehouse rows detected across {sheetNames.length} sheet(s)
                        </span>
                      </div>
                    </div>

                    <button 
                      onClick={resetUploadForm}
                      className="text-xs text-[#EF4444] hover:underline px-2 py-1"
                    >
                      Remove & Replace
                    </button>
                  </div>

                  {/* Worksheet Picker (if multiple) */}
                  {sheetNames.length > 1 && (
                    <div className="flex items-center gap-2">
                      <span className="text-[#7A8BA8]">Select Worksheet:</span>
                      <select
                        value={selectedSheet}
                        onChange={(e) => handleSheetChange(e.target.value)}
                        className="bg-[#16223A] border border-[#24324D] rounded px-2 py-1 text-xs text-[#E6EDF7]"
                      >
                        {sheetNames.map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Column Mapping Section */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#E6EDF7]">Column Mapping & Alignment</span>
                      <span className="text-[11px] text-[#7A8BA8]">Ensure columns match required warehouse attributes</span>
                    </div>

                    <div className="bg-[#16223A] border border-[#24324D] rounded-lg p-3 space-y-2 max-h-48 overflow-y-auto">
                      {columnMappings.map((mapping, idx) => (
                        <div key={idx} className="flex items-center justify-between gap-3 text-xs">
                          <span className="font-mono text-[#E6EDF7] truncate max-w-[180px]">
                            {mapping.excelColumn}
                          </span>
                          <span className="text-[#7A8BA8]">→</span>
                          <select
                            value={mapping.mappedField}
                            onChange={(e) => handleMappingChange(mapping.excelColumn, e.target.value)}
                            className="bg-[#111A2E] border border-[#24324D] rounded px-2 py-1 text-xs text-[#60A5FA] font-medium"
                          >
                            <option value="">-- Ignore Column --</option>
                            <option value="name">Warehouse / Silo Name *</option>
                            <option value="capacityTonnes">Maximum Storage Capacity (t) *</option>
                            <option value="totalReceivedTonnes">Total Stock Received (t)</option>
                            <option value="utilizedTonnes">Current Stock Remaining (t) *</option>
                            <option value="stockIssuedTonnes">Stock Consumed / Issued (t)</option>
                            <option value="zone">Plant Zone (e.g. Zone A)</option>
                            <option value="address">Bay Address</option>
                          </select>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Validation Alerts */}
                  {validationIssues.length > 0 && (
                    <div className="p-3 bg-[#EF4444]/15 border border-[#EF4444]/40 rounded-lg text-[#EF4444] text-[11px] space-y-1">
                      <div className="font-bold flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Please map required columns before confirming:
                      </div>
                      <ul className="list-disc list-inside">
                        {validationIssues.map((issue, idx) => (
                          <li key={idx}>{issue}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Preview Table of Extracted Data */}
                  <div className="space-y-2">
                    <span className="font-semibold text-[#E6EDF7] block">Preview Data (First 4 Records):</span>
                    <div className="overflow-x-auto border border-[#24324D] rounded-lg">
                      <table className="w-full text-left font-mono text-[10px]">
                        <thead className="bg-[#16223A] text-[#7A8BA8]">
                          <tr>
                            <th className="py-1.5 px-2">Facility Name</th>
                            <th className="py-1.5 px-2">Storage Capacity</th>
                            <th className="py-1.5 px-2">Total Received</th>
                            <th className="py-1.5 px-2">Current Remaining</th>
                            <th className="py-1.5 px-2">Remaining Capacity</th>
                            <th className="py-1.5 px-2 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#24324D]">
                          {sheetRows.slice(0, 4).map((row, idx) => {
                            const nameCol = columnMappings.find(m => m.mappedField === 'name')?.excelColumn || '';
                            const capCol = columnMappings.find(m => m.mappedField === 'capacityTonnes')?.excelColumn || '';
                            const stockCol = columnMappings.find(m => m.mappedField === 'utilizedTonnes')?.excelColumn || '';
                            const recvCol = columnMappings.find(m => m.mappedField === 'totalReceivedTonnes')?.excelColumn || '';

                            const name = row[nameCol] || `Silo ${idx + 1}`;
                            const cap = Number(row[capCol]) || 50;
                            const stock = Number(row[stockCol]) || 30;
                            const recv = row[recvCol] ? Number(row[recvCol]) : Math.round(stock * 1.15 * 10) / 10;
                            const remaining = Math.max(0, cap - stock);
                            const pct = cap > 0 ? Math.round((stock / cap) * 100) : 0;
                            const status = getWarehouseStockStatus(pct);

                            return (
                              <tr key={idx} className="hover:bg-[#16223A]/50">
                                <td className="py-1.5 px-2 text-[#E6EDF7] font-sans font-medium">{name}</td>
                                <td className="py-1.5 px-2">{cap} t</td>
                                <td className="py-1.5 px-2 text-[#60A5FA]">{recv} t</td>
                                <td className={`py-1.5 px-2 font-bold ${status.textClass}`}>{stock} t</td>
                                <td className="py-1.5 px-2 text-[#9FB0C9]">{remaining.toFixed(1)} t</td>
                                <td className="py-1.5 px-2 text-right">
                                  <span className={`px-1.5 py-0.2 rounded font-semibold ${status.badgeClass}`}>
                                    {status.label} ({pct}%)
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>
              )}

              {/* Parse Error */}
              {parseError && (
                <div className="p-3 bg-[#EF4444]/15 border border-[#EF4444]/40 rounded-lg text-[#EF4444] text-[11px] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{parseError}</span>
                </div>
              )}

            </div>

            {/* Modal Footer with Actions */}
            <div className="p-4 bg-[#16223A] border-t border-[#24324D] flex items-center justify-between">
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
                className="text-xs py-1.5 px-4 bg-[#22C55E] hover:bg-[#16A34A] text-white font-bold"
              >
                Confirm Import →
              </Button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
