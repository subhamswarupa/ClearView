import * as XLSX from 'xlsx';
import { 
  BusinessDataCategory, 
  ColumnMappingItem, 
  ValidationReport, 
  ValidationErrorItem,
  Supplier,
  MaterialInventoryItem,
  WarehouseLocationItem,
  ProductionLineItem,
  CustomerOrderItem,
  PurchaseOrderItem
} from '../types';

export interface ParsedWorkbookResult {
  sheetNames: string[];
  workbook: XLSX.WorkBook;
}

export interface SheetDataResult {
  headers: string[];
  rows: Record<string, any>[];
  rawMatrix: any[][];
}

/**
 * Reads an uploaded file as an Excel/CSV workbook
 */
export async function parseExcelWorkbook(file: File): Promise<ParsedWorkbookResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const buffer = e.target?.result as ArrayBuffer;
        const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });
        resolve({
          sheetNames: workbook.SheetNames,
          workbook
        });
      } catch (err) {
        reject(new Error(`Failed to parse workbook: ${(err as Error).message}`));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read the file from disk.'));
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Extracts rows and headers from a selected worksheet
 */
export function extractSheetData(workbook: XLSX.WorkBook, sheetName: string): SheetDataResult {
  const worksheet = workbook.Sheets[sheetName];
  if (!worksheet) {
    return { headers: [], rows: [], rawMatrix: [] };
  }

  // Get raw 2D array
  const rawMatrix = XLSX.utils.sheet_to_json<any[]>(worksheet, { header: 1, defval: '' });
  if (rawMatrix.length === 0) {
    return { headers: [], rows: [], rawMatrix: [] };
  }

  // First non-empty row as headers
  let headerRowIndex = 0;
  while (headerRowIndex < rawMatrix.length && (!rawMatrix[headerRowIndex] || rawMatrix[headerRowIndex].every(cell => !cell || String(cell).trim() === ''))) {
    headerRowIndex++;
  }

  if (headerRowIndex >= rawMatrix.length) {
    return { headers: [], rows: [], rawMatrix: [] };
  }

  const rawHeaders = rawMatrix[headerRowIndex] as any[];
  const headers = rawHeaders.map((h, i) => (h && String(h).trim() !== '' ? String(h).trim() : `Column_${i + 1}`));

  // Convert subsequent rows into objects
  const rows: Record<string, any>[] = [];
  for (let r = headerRowIndex + 1; r < rawMatrix.length; r++) {
    const rowCells = rawMatrix[r] as any[];
    // Skip completely empty rows
    if (!rowCells || rowCells.every(c => c === undefined || c === null || String(c).trim() === '')) {
      continue;
    }
    const rowObj: Record<string, any> = {};
    headers.forEach((h, colIndex) => {
      rowObj[h] = rowCells[colIndex] !== undefined ? rowCells[colIndex] : '';
    });
    rows.push(rowObj);
  }

  return { headers, rows, rawMatrix };
}

// Category field definitions with matching aliases
interface TargetFieldDef {
  key: string;
  label: string;
  required: boolean;
  type: 'string' | 'number' | 'date';
  aliases: string[];
}

export const CATEGORY_FIELD_DEFINITIONS: Record<BusinessDataCategory, TargetFieldDef[]> = {
  'Suppliers': [
    { key: 'name', label: 'Supplier Name', required: true, type: 'string', aliases: ['supplier name', 'supplier', 'vendor', 'vendor name', 'company', 'company name', 'supplier_name', 'vendor_name'] },
    { key: 'id', label: 'Supplier ID / Code', required: false, type: 'string', aliases: ['supplier id', 'supplier code', 'vendor id', 'code', 'id', 'sup_id'] },
    { key: 'location', label: 'Location / Hub', required: false, type: 'string', aliases: ['location', 'city', 'hub', 'plant location', 'address', 'region'] },
    { key: 'leadTimeDays', label: 'Lead Time (Days)', required: false, type: 'number', aliases: ['lead time', 'lead time days', 'leadtime', 'lt', 'lead_time', 'days'] },
    { key: 'reliabilityScore', label: 'Reliability Score (%)', required: false, type: 'number', aliases: ['reliability', 'reliability score', 'score', 'on time score', 'fulfillment rate'] },
    { key: 'materialsSupplied', label: 'Materials Supplied', required: false, type: 'string', aliases: ['materials', 'materials supplied', 'products', 'supplied materials', 'skus'] },
    { key: 'contactEmail', label: 'Contact Email', required: false, type: 'string', aliases: ['email', 'contact', 'contact email', 'email address'] },
    { key: 'paymentTerms', label: 'Payment Terms', required: false, type: 'string', aliases: ['payment terms', 'terms', 'credit terms', 'credit'] }
  ],
  'Materials': [
    { key: 'name', label: 'Material Name', required: true, type: 'string', aliases: ['material name', 'material', 'item name', 'description', 'material_name', 'raw material'] },
    { key: 'code', label: 'Material Code / SKU', required: true, type: 'string', aliases: ['material code', 'item code', 'code', 'sku', 'part number', 'material_code', 'item_id'] },
    { key: 'category', label: 'Category', required: false, type: 'string', aliases: ['category', 'material category', 'type', 'polymer type', 'group'] },
    { key: 'usableStock', label: 'Usable Quantity', required: true, type: 'number', aliases: ['usable stock', 'usable', 'available stock', 'available qty', 'quantity', 'usable_qty', 'stock'] },
    { key: 'reservedStock', label: 'Reserved Stock', required: false, type: 'number', aliases: ['reserved', 'reserved stock', 'allocated', 'reserved_qty'] },
    { key: 'blockedStock', label: 'Blocked / QA Stock', required: false, type: 'number', aliases: ['blocked', 'blocked stock', 'qa hold', 'quarantined', 'blocked_qty'] },
    { key: 'safetyStock', label: 'Safety Stock Buffer', required: false, type: 'number', aliases: ['safety stock', 'safety buffer', 'buffer', 'minimum stock', 'safety_qty'] },
    { key: 'dailyBurnRate', label: 'Daily Consumption Rate', required: false, type: 'number', aliases: ['burn rate', 'daily burn', 'consumption', 'daily consumption', 'daily rate'] },
    { key: 'daysOfCover', label: 'Days of Cover (Runway)', required: false, type: 'number', aliases: ['days of cover', 'cover days', 'runway', 'doc'] },
    { key: 'unit', label: 'Unit of Measure', required: false, type: 'string', aliases: ['unit', 'uom', 'measure', 'units'] },
    { key: 'lineAssigned', label: 'Assigned Production Line', required: false, type: 'string', aliases: ['line', 'line assigned', 'production line', 'assigned line'] }
  ],
  'Inventory': [
    { key: 'code', label: 'Item / Material Code', required: true, type: 'string', aliases: ['code', 'item code', 'material code', 'sku', 'part number'] },
    { key: 'name', label: 'Item Description', required: true, type: 'string', aliases: ['name', 'item description', 'description', 'material name'] },
    { key: 'usableStock', label: 'On-Hand Available', required: true, type: 'number', aliases: ['on-hand', 'available', 'usable stock', 'qty on hand', 'current stock'] },
    { key: 'safetyStock', label: 'Safety Threshold', required: false, type: 'number', aliases: ['safety threshold', 'safety stock', 'reorder level'] },
    { key: 'unit', label: 'Unit', required: false, type: 'string', aliases: ['unit', 'uom'] }
  ],
  'Warehouse': [
    { key: 'name', label: 'Warehouse / Silo Name', required: true, type: 'string', aliases: ['warehouse name', 'warehouse', 'facility', 'silo name', 'location name', 'silo', 'warehouse / silo name', 'storage unit'] },
    { key: 'capacityTonnes', label: 'Storage Capacity (Tonnes)', required: true, type: 'number', aliases: ['storage capacity', 'capacity', 'total capacity', 'max capacity', 'capacity tonnes', 'maximum storage capacity', 'storage capacity (tonnes)'] },
    { key: 'utilizedTonnes', label: 'Current Stock Remaining (Tonnes)', required: true, type: 'number', aliases: ['current stock remaining', 'current stock', 'stock remaining', 'utilized', 'utilized stock', 'current stored', 'stored tonnes', 'usable stock', 'remaining stock'] },
    { key: 'totalReceivedTonnes', label: 'Total Stock Received (Tonnes)', required: false, type: 'number', aliases: ['total stock received', 'stock received', 'received stock', 'incoming stock', 'total brought', 'stock brought', 'received tonnes', 'total received'] },
    { key: 'stockIssuedTonnes', label: 'Stock Issued / Consumed (Tonnes)', required: false, type: 'number', aliases: ['stock issued', 'stock consumed', 'issued stock', 'consumed', 'issued', 'consumption'] },
    { key: 'zone', label: 'Zone / Bay / Sector', required: false, type: 'string', aliases: ['zone', 'bay', 'sector', 'area'] },
    { key: 'address', label: 'Address / City', required: false, type: 'string', aliases: ['address', 'city', 'location'] }
  ],
  'Production': [
    { key: 'name', label: 'Line / Machine Name', required: true, type: 'string', aliases: ['line name', 'production line', 'machine', 'machine name', 'line'] },
    { key: 'product', label: 'Output Product / SKU', required: true, type: 'string', aliases: ['product', 'output product', 'sku', 'output', 'active sku'] },
    { key: 'plannedOutput', label: 'Daily Planned Output', required: false, type: 'string', aliases: ['planned output', 'output rate', 'capacity output', 'target'] },
    { key: 'status', label: 'Operating Status', required: false, type: 'string', aliases: ['status', 'operating status', 'condition', 'line status'] },
    { key: 'criticalMaterial', label: 'Critical Raw Material', required: false, type: 'string', aliases: ['critical material', 'primary material', 'raw material', 'dependency'] },
    { key: 'capacityUtilization', label: 'Capacity Utilization (%)', required: false, type: 'string', aliases: ['utilization', 'capacity utilization', 'efficiency', 'oee'] }
  ],
  'Customer Orders': [
    { key: 'orderId', label: 'Order ID / Reference', required: true, type: 'string', aliases: ['order id', 'order no', 'order #', 'po number', 'order_id', 'reference'] },
    { key: 'customer', label: 'Customer / Client Name', required: true, type: 'string', aliases: ['customer', 'customer name', 'client', 'buyer', 'client name'] },
    { key: 'product', label: 'Product Description', required: true, type: 'string', aliases: ['product', 'item', 'product name', 'sku'] },
    { key: 'quantity', label: 'Order Quantity', required: false, type: 'string', aliases: ['quantity', 'qty', 'order qty', 'volume'] },
    { key: 'value', label: 'Commercial Value (₹)', required: false, type: 'string', aliases: ['value', 'order value', 'amount', 'commercial value', 'total'] },
    { key: 'dueDate', label: 'Committed Due Date', required: false, type: 'string', aliases: ['due date', 'delivery date', 'deadline', 'committed date'] },
    { key: 'status', label: 'Fulfillment Status', required: false, type: 'string', aliases: ['status', 'order status', 'delivery status'] }
  ],
  'Purchase Orders': [
    { key: 'poNumber', label: 'PO Number', required: true, type: 'string', aliases: ['po number', 'po #', 'po no', 'purchase order', 'order number'] },
    { key: 'supplierName', label: 'Supplier / Vendor', required: true, type: 'string', aliases: ['supplier', 'supplier name', 'vendor', 'vendor name'] },
    { key: 'materialCode', label: 'Material Code / Item', required: true, type: 'string', aliases: ['material code', 'material', 'item code', 'item'] },
    { key: 'quantity', label: 'Order Quantity', required: false, type: 'string', aliases: ['quantity', 'qty', 'tonnes', 'volume'] },
    { key: 'expectedDelivery', label: 'Expected Delivery Date', required: false, type: 'string', aliases: ['delivery date', 'expected delivery', 'eta', 'arrival date'] },
    { key: 'amount', label: 'Total Amount (₹)', required: false, type: 'string', aliases: ['amount', 'total amount', 'cost', 'total'] },
    { key: 'status', label: 'PO Status', required: false, type: 'string', aliases: ['status', 'po status', 'shipment status'] }
  ],
  'Financial Data': [
    { key: 'totalMonthlyProcurement', label: 'Monthly Procurement', required: false, type: 'string', aliases: ['monthly procurement', 'procurement spend', 'monthly spend', 'procurement'] },
    { key: 'totalInventoryValuation', label: 'Inventory Valuation', required: false, type: 'string', aliases: ['inventory valuation', 'inventory value', 'total stock value'] },
    { key: 'cashReserveFloor', label: 'Cash Reserve Floor', required: false, type: 'string', aliases: ['cash reserve floor', 'reserve floor', 'minimum reserve'] },
    { key: 'currentLiquidReserve', label: 'Current Liquid Reserve', required: false, type: 'string', aliases: ['liquid reserve', 'cash reserve', 'available cash'] }
  ]
};

/**
 * Automatically detects the likely business category from the worksheet headers
 */
export function detectCategoryFromHeaders(headers: string[]): BusinessDataCategory {
  const normalized = headers.map(h => h.toLowerCase().trim());

  let bestCategory: BusinessDataCategory = 'Materials';
  let bestScore = -1;

  for (const [cat, defs] of Object.entries(CATEGORY_FIELD_DEFINITIONS)) {
    let score = 0;
    for (const def of defs) {
      for (const alias of def.aliases) {
        if (normalized.some(h => h === alias || h.includes(alias))) {
          score += def.required ? 3 : 1;
        }
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestCategory = cat as BusinessDataCategory;
    }
  }

  return bestCategory;
}

/**
 * Returns suggested column mappings for a given category and list of excel headers
 */
export function getSuggestedColumnMappings(category: BusinessDataCategory, excelHeaders: string[], sampleRow?: Record<string, any>): ColumnMappingItem[] {
  const defs = CATEGORY_FIELD_DEFINITIONS[category] || CATEGORY_FIELD_DEFINITIONS['Materials'];
  const mappings: ColumnMappingItem[] = [];

  for (const header of excelHeaders) {
    const normHeader = header.toLowerCase().replace(/[_-]/g, ' ').trim();
    let matchedField = '';
    let confidence = 0;
    let required = false;

    for (const def of defs) {
      if (def.aliases.some(a => a === normHeader)) {
        matchedField = def.key;
        confidence = 1.0;
        required = def.required;
        break;
      } else if (def.aliases.some(a => normHeader.includes(a) || a.includes(normHeader))) {
        if (confidence < 0.8) {
          matchedField = def.key;
          confidence = 0.8;
          required = def.required;
        }
      }
    }

    mappings.push({
      excelColumn: header,
      mappedField: matchedField,
      required,
      confidence,
      sampleValue: sampleRow ? sampleRow[header] : undefined
    });
  }

  return mappings;
}

/**
 * Validates extracted rows according to mappings and rules
 */
export function validateRows(
  category: BusinessDataCategory, 
  rows: Record<string, any>[], 
  mappings: ColumnMappingItem[],
  existingKeys?: Set<string>
): ValidationReport {
  const defs = CATEGORY_FIELD_DEFINITIONS[category] || CATEGORY_FIELD_DEFINITIONS['Materials'];
  const requiredDefs = defs.filter(d => d.required);

  const issues: ValidationErrorItem[] = [];
  const seenKeysInSheet = new Set<string>();

  let validCount = 0;
  let invalidCount = 0;
  let duplicateCount = 0;
  let warningCount = 0;

  // Find mapping for primary key (code, id, name, or orderId)
  const primaryField = defs.find(d => ['code', 'id', 'orderId', 'poNumber', 'name'].includes(d.key));
  const primaryExcelCol = mappings.find(m => m.mappedField === primaryField?.key)?.excelColumn;

  rows.forEach((row, rowIndex) => {
    const rowNum = rowIndex + 2; // 1-based, +1 for header
    let rowHasError = false;

    // Check mandatory fields
    for (const req of requiredDefs) {
      const mapping = mappings.find(m => m.mappedField === req.key);
      if (!mapping || !mapping.excelColumn) {
        issues.push({
          row: rowNum,
          field: req.label,
          message: `Mandatory field "${req.label}" is not mapped to any column.`,
          type: 'error'
        });
        rowHasError = true;
      } else {
        const val = row[mapping.excelColumn];
        if (val === undefined || val === null || String(val).trim() === '') {
          issues.push({
            row: rowNum,
            field: req.label,
            message: `Missing mandatory value in column "${mapping.excelColumn}".`,
            type: 'error'
          });
          rowHasError = true;
        }
      }
    }

    // Check primary key duplicate
    if (primaryExcelCol) {
      const rawVal = row[primaryExcelCol];
      const keyVal = rawVal !== undefined && rawVal !== null ? String(rawVal).trim().toLowerCase() : '';
      if (keyVal) {
        if (seenKeysInSheet.has(keyVal)) {
          issues.push({
            row: rowNum,
            field: primaryField?.label || 'Key',
            message: `Duplicate entry "${rawVal}" found in worksheet.`,
            type: 'duplicate',
            value: rawVal
          });
          duplicateCount++;
          rowHasError = true;
        } else {
          seenKeysInSheet.add(keyVal);
          if (existingKeys && existingKeys.has(keyVal)) {
            issues.push({
              row: rowNum,
              field: primaryField?.label || 'Key',
              message: `Record "${rawVal}" already exists in system. Will update existing entry.`,
              type: 'warning',
              value: rawVal
            });
            warningCount++;
          }
        }
      }
    }

    // Check number types (e.g. quantity, stock, leadTime)
    for (const mapping of mappings) {
      if (!mapping.mappedField) continue;
      const def = defs.find(d => d.key === mapping.mappedField);
      if (def?.type === 'number') {
        const val = row[mapping.excelColumn];
        if (val !== undefined && val !== null && String(val).trim() !== '') {
          const num = Number(val);
          if (isNaN(num)) {
            issues.push({
              row: rowNum,
              field: def.label,
              message: `Invalid numeric value "${val}" in column "${mapping.excelColumn}".`,
              type: 'error',
              value: val
            });
            rowHasError = true;
          } else if (num < 0) {
            issues.push({
              row: rowNum,
              field: def.label,
              message: `Negative quantity (${val}) is not permitted.`,
              type: 'error',
              value: val
            });
            rowHasError = true;
          }
        }
      }
    }

    if (rowHasError) {
      invalidCount++;
    } else {
      validCount++;
    }
  });

  return {
    totalRows: rows.length,
    validRows: validCount,
    invalidRows: invalidCount,
    duplicateRows: duplicateCount,
    warnings: warningCount,
    issues
  };
}

/**
 * Transforms validated rows into canonical domain entities based on category and mappings
 */
export function transformRowsToEntities(
  category: BusinessDataCategory,
  rows: Record<string, any>[],
  mappings: ColumnMappingItem[]
): any[] {
  const mapObj: Record<string, string> = {};
  mappings.forEach(m => {
    if (m.mappedField && m.excelColumn) {
      mapObj[m.mappedField] = m.excelColumn;
    }
  });

  if (category === 'Suppliers') {
    return rows.map((r, i) => {
      const name = String(r[mapObj['name']] || `Supplier_${i + 1}`).trim();
      const rawId = mapObj['id'] ? r[mapObj['id']] : null;
      const id = rawId ? String(rawId).trim() : `sup_${name.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
      const lt = Number(r[mapObj['leadTimeDays']]) || 5;
      const rel = Number(r[mapObj['reliabilityScore']]) || 90;
      const loc = r[mapObj['location']] ? String(r[mapObj['location']]).trim() : 'Industrial Hub, Eastern Corridor';
      const mats = r[mapObj['materialsSupplied']] ? String(r[mapObj['materialsSupplied']]).split(',').map(s => s.trim()) : ['Industrial Polymers'];
      const email = r[mapObj['contactEmail']] ? String(r[mapObj['contactEmail']]).trim() : `dispatch@${name.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`;
      const terms = r[mapObj['paymentTerms']] ? String(r[mapObj['paymentTerms']]).trim() : 'Net 30';

      const supplier: Supplier = {
        id,
        name,
        location: loc,
        leadTimeDays: lt,
        reliabilityScore: Math.min(100, Math.max(0, rel)),
        status: rel < 85 ? 'at-risk' : 'active',
        materialsSupplied: mats,
        contactEmail: email,
        paymentTerms: terms
      };
      return supplier;
    });
  }

  if (category === 'Materials' || category === 'Inventory') {
    return rows.map((r, i) => {
      const name = String(r[mapObj['name']] || `Material_${i + 1}`).trim();
      const code = String(r[mapObj['code']] || `RM-MAT-${i + 100}`).trim().toUpperCase();
      const usable = Number(r[mapObj['usableStock']]) || 0;
      const reserved = Number(r[mapObj['reservedStock']]) || 0;
      const blocked = Number(r[mapObj['blockedStock']]) || 0;
      const safety = Number(r[mapObj['safetyStock']]) || 1.0;
      const burn = Number(r[mapObj['dailyBurnRate']]) || 0.45;
      const cover = burn > 0 ? Math.round(usable / burn) : 15;
      const unit = r[mapObj['unit']] ? String(r[mapObj['unit']]).trim() : 'Tonnes';
      const cat = r[mapObj['category']] ? String(r[mapObj['category']]).trim() : 'Polymers';
      const line = r[mapObj['lineAssigned']] ? String(r[mapObj['lineAssigned']]).trim() : 'Extrusion Line 2';

      const material: MaterialInventoryItem = {
        id: `mat_${code.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
        code,
        name,
        category: cat,
        usableStock: usable,
        reservedStock: reserved,
        blockedStock: blocked,
        safetyStock: safety,
        dailyBurnRate: burn,
        daysOfCover: cover,
        unit,
        statusType: cover <= 10 ? 'critical' : cover <= 16 ? 'warning' : 'healthy',
        primarySupplierId: 'sup_z',
        lineAssigned: line,
        lastAudited: 'Imported Just Now'
      };
      return material;
    });
  }

  if (category === 'Customer Orders') {
    return rows.map((r, i) => {
      const orderId = String(r[mapObj['orderId']] || `PO#${5000 + i}`).trim();
      const customer = String(r[mapObj['customer']] || 'Customer Enterprise').trim();
      const product = String(r[mapObj['product']] || 'Industrial HDPE Product').trim();
      const quantity = String(r[mapObj['quantity']] || '10,000 units').trim();
      const value = String(r[mapObj['value']] || '₹8,50,000').trim();
      const dueDate = String(r[mapObj['dueDate']] || '18 days').trim();
      const statusRaw = r[mapObj['status']] ? String(r[mapObj['status']]).toLowerCase() : 'on schedule';
      const status = statusRaw.includes('risk') ? 'At Risk' : statusRaw.includes('delay') ? 'Delayed' : 'On Schedule';

      const order: CustomerOrderItem = {
        orderId,
        customer,
        product,
        quantity,
        value: value.startsWith('₹') ? value : `₹${value}`,
        dueDate,
        status,
        lineId: 'line_2'
      };
      return order;
    });
  }

  if (category === 'Warehouse') {
    return rows.map((r, i) => {
      const name = String(r[mapObj['name']] || `Warehouse Silo ${i + 1}`).trim();
      const zone = r[mapObj['zone']] ? String(r[mapObj['zone']]).trim() : `Zone ${String.fromCharCode(65 + i)}`;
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

      const item: WarehouseLocationItem = {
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
      return item;
    });
  }

  // Fallback: return raw object
  return rows;
}
