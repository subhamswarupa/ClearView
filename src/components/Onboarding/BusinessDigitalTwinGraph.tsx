import React, { useState } from 'react';
import { 
  Building2, 
  Box, 
  Layers, 
  ShoppingBag, 
  Cpu, 
  ArrowRight, 
  CheckCircle2, 
  AlertTriangle,
  Info,
  X,
  Truck,
  Boxes,
  Factory,
  Package,
  Activity,
  Database,
  ExternalLink,
  PlusCircle,
  FileSpreadsheet
} from 'lucide-react';

export type EntityNodeType = 'SUP' | 'MAT' | 'PRD' | 'ORD' | 'LINE';

interface BusinessDigitalTwinGraphProps {
  // Input counts from user profile or datasets
  supplierCount?: number;
  materialCount?: number;
  productCount?: number;
  orderCount?: number;
  productionLineCount?: number;
  
  // Input raw/entered text or datasets
  businessName?: string;
  majorRawMaterials?: string;
  productsManufactured?: string;
  manufacturingProcess?: string;

  // Actual uploaded datasets
  suppliersList?: any[];
  materialsList?: any[];
  productsList?: any[];
  ordersList?: any[];
  linesList?: any[];
}

interface SchemaFieldDefinition {
  name: string;
  type: string;
  keyType?: 'PK' | 'unique' | 'FK';
  desc: string;
}

interface EntityMetadata {
  code: EntityNodeType;
  label: string;
  fullName: string;
  color: string;
  headerBg: string;
  badgeBg: string;
  badgeText: string;
  borderColor: string;
  ringColor: string;
  icon: React.FC<{ className?: string }>;
  description: string;
  schemaFields: SchemaFieldDefinition[];
}

const ENTITY_CONFIGS: Record<EntityNodeType, EntityMetadata> = {
  SUP: {
    code: 'SUP',
    label: 'SUP · Suppliers',
    fullName: 'Suppliers & Vendor Network',
    color: '#611609',
    headerBg: 'bg-[#611609]',
    badgeBg: 'bg-teal-50',
    badgeText: 'text-teal-700',
    borderColor: 'border-[#611609]',
    ringColor: 'ring-[#611609]/20',
    icon: Truck,
    description: 'Procurement sources, regional vendor hubs, lead times, and fulfillment reliability.',
    schemaFields: [
      { name: 'Supplier ID', type: 'string', keyType: 'PK', desc: 'Primary identifier (e.g. SUP-01)' },
      { name: 'Supplier Code', type: 'string', keyType: 'unique', desc: 'Unique vendor ERP code' },
      { name: 'Supplier Name', type: 'string', desc: 'Vendor or manufacturing entity name' },
      { name: 'Lead Time', type: 'number', desc: 'Procurement dispatch & transit days' },
      { name: 'Supplier Status', type: 'string', desc: 'Operational rating & verification' }
    ]
  },
  MAT: {
    code: 'MAT',
    label: 'MAT · Materials',
    fullName: 'Raw Materials & Usable Stock',
    color: '#A4580C',
    headerBg: 'bg-[#A4580C]',
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-800',
    borderColor: 'border-[#A4580C]',
    ringColor: 'ring-[#A4580C]/25',
    icon: Boxes,
    description: 'Inventory batches, resin silos, usable stock levels, and safety buffer thresholds.',
    schemaFields: [
      { name: 'Material ID', type: 'string', keyType: 'PK', desc: 'Primary identifier (e.g. MAT-01)' },
      { name: 'Material Code', type: 'string', keyType: 'unique', desc: 'SKU or resin compound part number' },
      { name: 'Material Name', type: 'string', desc: 'Full commercial grade / polymer name' },
      { name: 'UOM', type: 'string', desc: 'Unit of measure (Tonnes, kg, Spools)' },
      { name: 'Material Category', type: 'string', desc: 'Resin class, copolymer or additive' },
      { name: 'Available Stock', type: 'number', desc: 'Usable on-hand inventory quantity' }
    ]
  },
  PRD: {
    code: 'PRD',
    label: 'PRD · Products',
    fullName: 'Finished Products & Output SKUs',
    color: '#F6F0E9',
    headerBg: 'bg-[#F6F0E9]',
    badgeBg: 'bg-slate-100',
    badgeText: 'text-slate-800',
    borderColor: 'border-[#F6F0E9]',
    ringColor: 'ring-[#F6F0E9]/20',
    icon: Package,
    description: 'Manufactured catalog items, specifications, and assigned production workcells.',
    schemaFields: [
      { name: 'Product ID', type: 'string', keyType: 'PK', desc: 'Primary identifier (e.g. PRD-01)' },
      { name: 'Product Code', type: 'string', keyType: 'unique', desc: 'Finished SKU catalog code' },
      { name: 'Product Name', type: 'string', desc: 'Product commercial name & specification' },
      { name: 'UOM', type: 'string', desc: 'Output measurement (Meters, Units, Boxes)' },
      { name: 'Active Status', type: 'string', desc: 'Operating line routing & readiness' }
    ]
  },
  ORD: {
    code: 'ORD',
    label: 'ORD · Orders',
    fullName: 'Customer Orders & Commitments',
    color: '#1E5E3A',
    headerBg: 'bg-[#1E5E3A]',
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-700',
    borderColor: 'border-[#1E5E3A]',
    ringColor: 'ring-[#1E5E3A]/20',
    icon: ShoppingBag,
    description: 'Contracted client orders, order quantities, committed delivery dates, and schedules.',
    schemaFields: [
      { name: 'Order ID', type: 'string', keyType: 'PK', desc: 'Primary identifier (e.g. ORD-4401)' },
      { name: 'Customer Name', type: 'string', desc: 'Client or buyer company name' },
      { name: 'Target Product', type: 'string', desc: 'Ordered SKU description' },
      { name: 'Order Quantity', type: 'number', desc: 'Committed fulfillment volume' },
      { name: 'Order Date / Due', type: 'date', desc: 'Promised dispatch / delivery date' },
      { name: 'Order Status', type: 'string', desc: 'Production status (Active, At Risk, On Schedule)' }
    ]
  },
  LINE: {
    code: 'LINE',
    label: 'LINE · Production Lines',
    fullName: 'Production Lines & Machinery',
    color: '#685C54',
    headerBg: 'bg-[#685C54]',
    badgeBg: 'bg-blue-50',
    badgeText: 'text-blue-700',
    borderColor: 'border-[#685C54]',
    ringColor: 'ring-[#685C54]/20',
    icon: Factory,
    description: 'Extrusion and injection lines, machine cycle throughputs, and real-time operational states.',
    schemaFields: [
      { name: 'Production Line ID', type: 'string', keyType: 'PK', desc: 'Primary line identifier (e.g. LINE-01)' },
      { name: 'Line Name', type: 'string', desc: 'Machine / workcell description' },
      { name: 'Production Capacity', type: 'string', desc: 'Rated output volume per shift/day' },
      { name: 'Current Status', type: 'string', desc: 'Live condition (Running, Maintenance, Idle)' }
    ]
  }
};

export const BusinessDigitalTwinGraph: React.FC<BusinessDigitalTwinGraphProps> = ({
  supplierCount,
  materialCount,
  productCount,
  orderCount,
  productionLineCount,
  businessName,
  majorRawMaterials = '',
  productsManufactured = '',
  manufacturingProcess,
  suppliersList = [],
  materialsList = [],
  productsList = [],
  ordersList = [],
  linesList = []
}) => {
  // Default selected node is MAT (Materials)
  const [selectedNode, setSelectedNode] = useState<EntityNodeType | null>('MAT');

  // Parse entered raw text from Operations form if available
  const enteredMaterials = majorRawMaterials
    ? majorRawMaterials.split(/[,;\n]/).map(s => s.trim()).filter(Boolean)
    : [];

  const enteredProducts = productsManufactured
    ? productsManufactured.split(/[,;\n]/).map(s => s.trim()).filter(Boolean)
    : [];

  // 1. Suppliers records (Compatible mapping from uploaded data or fallback)
  const suppliers = suppliersList.length > 0 ? suppliersList : [
    { id: 'SUP-01', code: 'VND-PARADIP', name: 'Paradip Petrochemical Hub', leadTime: '5 days', location: 'Paradip Port, Odisha', status: 'Active' },
    { id: 'SUP-02', code: 'VND-HALDIA', name: 'Haldia Olefins Terminal', leadTime: '7 days', location: 'Haldia, WB', status: 'Active' },
    { id: 'SUP-03', code: 'VND-CUTTACK', name: 'Kalinga Resins & Additives', leadTime: '3 days', location: 'Cuttack Industrial Estate', status: 'Active' },
    { id: 'SUP-04', code: 'VND-APEX', name: 'Apex Polymer Compounds', leadTime: '4 days', location: 'Bhubaneswar Corridor', status: 'Active' },
    { id: 'SUP-05', code: 'VND-RELIANCE', name: 'Eastern Petrochem Distribution', leadTime: '6 days', location: 'Kolkata Depot', status: 'Active' },
    { id: 'SUP-06', code: 'VND-MASTER', name: 'Odisha Color Masterbatch Co', leadTime: '3 days', location: 'Choudwar Yard', status: 'Active' }
  ];

  // 2. Materials records (Compatible mapping from user text, upload or fallback)
  const materials = materialsList.length > 0 ? materialsList : (
    enteredMaterials.length > 0 ? enteredMaterials.map((m, idx) => ({
      id: `MAT-0${idx + 1}`,
      code: `RM-${m.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'RESIN'}`,
      name: m,
      uom: 'Tonnes',
      category: 'Polymer Resins',
      stock: `${(25 + idx * 7).toFixed(1)} t`,
      usableStock: 25 + idx * 7
    })) : [
      { id: 'MAT-01', code: 'RM-HDPE-500', name: 'HDPE 500 Virgin Polymer', uom: 'Tonnes', category: 'Virgin Resin', stock: '38.5 t', usableStock: 38.5 },
      { id: 'MAT-02', code: 'RM-PP-200', name: 'PP Copolymer High Flow', uom: 'Tonnes', category: 'Copolymers', stock: '19.5 t', usableStock: 19.5 },
      { id: 'MAT-03', code: 'RM-LDPE-04', name: 'LDPE Extrusion Granules', uom: 'Tonnes', category: 'Low-Density Resins', stock: '5.0 t', usableStock: 5.0 },
      { id: 'MAT-04', code: 'RM-MB-BLK', name: 'Black Masterbatch Concentrates', uom: 'Tonnes', category: 'Additives & Carbon', stock: '6.5 t', usableStock: 6.5 }
    ]
  );

  // 3. Products records (Compatible mapping from user text, upload or fallback)
  const products = productsList.length > 0 ? productsList : (
    enteredProducts.length > 0 ? enteredProducts.map((p, idx) => ({
      id: `PRD-0${idx + 1}`,
      code: `SKU-${idx + 101}`,
      name: p,
      uom: 'Meters / Units',
      active: `Extrusion Line ${((idx % 3) + 1)}`
    })) : [
      { id: 'PRD-01', code: 'PRD-COND-90', name: 'HDPE Corrugated Conduit 90mm', uom: 'Meters', active: 'Extrusion Line 2' },
      { id: 'PRD-02', code: 'PRD-COND-50', name: 'Rigid 50mm Conduit Spools', uom: 'Meters', active: 'Extrusion Line 1' },
      { id: 'PRD-03', code: 'PRD-TOTE-BIN', name: 'Industrial Heavy Tote Bins', uom: 'Units', active: 'Injection Line 3' }
    ]
  );

  // 4. Orders records
  const orders = ordersList.length > 0 ? ordersList : [
    { id: 'ORD-4401', code: 'PO#4401', customer: 'Tata Consumer Packaging', product: '50mm Conduit Spools', quantity: '15,000 m', date: '2026-12-10', status: 'Active' },
    { id: 'ORD-4409', code: 'PO#4409', customer: 'Marico Agro-Industrial Supply', product: 'HDPE Conduit 90mm', quantity: '12,000 m', date: '2026-12-14', status: 'At Risk' },
    { id: 'ORD-4412', code: 'PO#4412', customer: 'Haldiram Snacks Logistics', product: 'Rigid Containers', quantity: '8,000 units', date: '2026-12-18', status: 'Confirmed' },
    { id: 'ORD-4398', code: 'PO#4398', customer: 'JSW Steel Plant Maintenance', product: 'Heavy Tote Bins', quantity: '500 units', date: '2026-12-22', status: 'On Schedule' }
  ];

  // 5. Production Lines records
  const productionLines = linesList.length > 0 ? linesList : [
    { id: 'LINE-01', code: 'EXT-L1', name: 'Extrusion Line 1 (Single-Wall)', capacity: '1,200 kg/day', status: 'Running' },
    { id: 'LINE-02', code: 'EXT-L2', name: 'Extrusion Line 2 (Heavy-Duty Double-Wall)', capacity: '1,410 kg/day', status: 'Running' },
    { id: 'LINE-03', code: 'INJ-L3', name: 'Injection Moulding Line 3 (Fittings)', capacity: '950 kg/day', status: 'Running' }
  ];

  // Universal helper extractors that safely handle any column naming convention from Excel, CSV, or forms
  const getSupplierProps = (item: any, idx: number) => {
    const name = item.name || item['Supplier Name'] || item['Vendor Name'] || item.vendor || `Supplier ${idx + 1}`;
    const code = item.code || item['Supplier ID'] || item['Supplier Code'] || item.id || `SUP-0${idx + 1}`;
    const rawLeadTime = item.leadTime || item['Lead Time Days'] || item['Lead Time'] || '4';
    const leadTime = String(rawLeadTime).includes('day') ? String(rawLeadTime) : `${rawLeadTime} days`;
    const location = item.location || item['Location'] || item['Hub'] || 'Industrial Hub';
    const status = item.status || 'Verified Vendor';
    return { name, code, leadTime, location, status };
  };

  const getMaterialProps = (item: any, idx: number) => {
    const name = item.name || item['Material Name'] || item['Item Description'] || item.description || `Material ${idx + 1}`;
    const code = item.code || item['Material Code'] || item['Item Code'] || item['Code'] || item.id || `RM-0${idx + 1}`;
    const category = item.category || item['Category'] || 'Polymer Resin';
    const uom = item.unit || item.uom || item['Unit'] || item['Unit of Measure'] || 'Tonnes';
    const rawStock = item.usableStock ?? item.stock ?? item['Usable Stock'] ?? item['Available Stock'] ?? '38.5';
    const stock = typeof rawStock === 'number' 
      ? `${rawStock} ${uom.toLowerCase().includes('tonne') ? 't' : uom}` 
      : (String(rawStock).includes('t') || String(rawStock).includes('kg') ? String(rawStock) : `${rawStock} t`);
    return { name, code, category, uom, stock };
  };

  const getProductProps = (item: any, idx: number) => {
    const name = item.name || item['Product Name'] || item['Product'] || item['Item Description'] || `Product ${idx + 1}`;
    const code = item.code || item['Product Code'] || item['Item Code'] || item.id || `SKU-0${idx + 101}`;
    const uom = item.uom || item.unit || item['Unit'] || 'Units';
    const active = item.active || item['Active Status'] || item['Assigned Line'] || 'Active SKU';
    return { name, code, uom, active };
  };

  const getOrderProps = (item: any, idx: number) => {
    const customer = item.customer || item['Customer Name'] || item['Client Name'] || item.client || `Customer ${idx + 1}`;
    const code = item.code || item.orderId || item['Order ID'] || item['PO Number'] || item.id || `ORD-${4400 + idx}`;
    const product = item.product || item['Product Description'] || item['Product'] || 'Industrial Products';
    const quantity = item.quantity || item['Order Quantity'] || item['Quantity'] || '10,000 units';
    const date = item.date || item.dueDate || item['Committed Due Date'] || item['Due Date'] || '2026-12-15';
    const status = item.status || 'Active Order';
    return { customer, code, product, quantity, date, status };
  };

  const getLineProps = (item: any, idx: number) => {
    const name = item.name || item['Line Name'] || item['Machine Name'] || `Production Line ${idx + 1}`;
    const code = item.code || item.id || `LINE-0${idx + 1}`;
    const capacity = item.capacity || item.plannedOutput || item['Planned Output'] || '1,200 kg/day';
    const status = item.status || 'Running';
    return { name, code, capacity, status };
  };

  // Dynamic counts
  const finalSuppliersCount = typeof supplierCount === 'number' && supplierCount > 0 ? supplierCount : suppliers.length;
  const finalMaterialsCount = typeof materialCount === 'number' && materialCount > 0 ? materialCount : materials.length;
  const finalProductsCount = typeof productCount === 'number' && productCount > 0 ? productCount : products.length;
  const finalOrdersCount = typeof orderCount === 'number' && orderCount > 0 ? orderCount : orders.length;
  const finalLinesCount = typeof productionLineCount === 'number' && productionLineCount > 0 ? productionLineCount : productionLines.length;

  const currentEntityConfig = selectedNode ? ENTITY_CONFIGS[selectedNode] : null;

  return (
    <div className="space-y-5">
      
      {/* ── SECTION HEADER ── */}
      <div>
        <h3 className="text-sm font-bold text-[#110300] uppercase tracking-wider flex items-center gap-2">
          <span>Your Business Digital Twin</span>
          <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            Live Topology
          </span>
        </h3>
        <p className="text-xs text-[#685C54] mt-1 leading-relaxed">
          ClearView maps the live relationships between your suppliers, raw materials, finished products, production lines and orders. Click any entity to inspect its data fields and mapped records below.
        </p>
      </div>

      {/* ── MAIN FLOWCHART CONTAINER ── */}
      <div className="bg-white border border-[#DFD5C6] rounded-2xl p-6 sm:p-8 shadow-sm">
        
        {/* Scroll wrapper for mobile responsiveness */}
        <div className="overflow-x-auto pb-2">
          <div className="min-w-[760px] max-w-4xl mx-auto relative pt-1 pb-4">

            {/* ── TOP ROW: 4 PRIMARY ENTITY BOXES (SUP -> MAT -> PRD -> ORD) ── */}
            {/* CLEAN BOXES: Schema details moved outside, leaving clean, bold, uncluttered cards */}
            <div className="grid grid-cols-4 gap-12 relative z-10 items-start">
              
              {/* 1. SUP - Suppliers */}
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => setSelectedNode(selectedNode === 'SUP' ? null : 'SUP')}
                  className={`w-full text-left bg-white border rounded-xl overflow-hidden shadow-xs transition-all duration-150 cursor-pointer ${
                    selectedNode === 'SUP'
                      ? 'border-[#611609] ring-3 ring-[#611609]/20 shadow-md scale-[1.02]'
                      : 'border-[#DFD5C6] hover:border-[#611609]'
                  }`}
                >
                  {/* Teal Header with Icon */}
                  <div className="bg-[#611609] text-white px-3 py-2 flex items-center justify-between">
                    <span className="font-bold text-xs uppercase tracking-wide flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5" />
                      SUP · Suppliers
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-200" />
                  </div>

                  {/* Clean Box Body */}
                  <div className="p-3 bg-white text-center">
                    <div className="text-sm font-bold text-[#F6F0E9] leading-tight">
                      {finalSuppliersCount} Suppliers
                    </div>
                    <div className="text-[10px] text-[#685C54] mt-0.5 font-medium">
                      Tier 1 Vendors
                    </div>
                  </div>

                  {/* Clean Bottom Status Badge */}
                  <div className="bg-[#F6F0E9] border-t border-[#DFD5C6] px-2 py-1.5 text-center">
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-teal-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                      Connected
                    </span>
                  </div>
                </button>
              </div>

              {/* 2. MAT - Materials */}
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => setSelectedNode(selectedNode === 'MAT' ? null : 'MAT')}
                  className={`w-full text-left bg-white border rounded-xl overflow-hidden shadow-xs transition-all duration-150 cursor-pointer ${
                    selectedNode === 'MAT'
                      ? 'border-[#A4580C] ring-3 ring-[#A4580C]/25 shadow-md scale-[1.02]'
                      : 'border-[#DFD5C6] hover:border-[#A4580C]'
                  }`}
                >
                  {/* Amber Header with Icon */}
                  <div className="bg-[#A4580C] text-[#F6F0E9] px-3 py-2 flex items-center justify-between">
                    <span className="font-bold text-xs uppercase tracking-wide flex items-center gap-1.5">
                      <Boxes className="w-3.5 h-3.5" />
                      MAT · Materials
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-800" />
                  </div>

                  {/* Clean Box Body */}
                  <div className="p-3 bg-white text-center">
                    <div className="text-sm font-bold text-[#F6F0E9] leading-tight">
                      {finalMaterialsCount} Materials
                    </div>
                    <div className="text-[10px] text-[#685C54] mt-0.5 font-medium">
                      Resins &amp; Silos
                    </div>
                  </div>

                  {/* Clean Bottom Status Badge */}
                  <div className="bg-[#F6F0E9] border-t border-[#DFD5C6] px-2 py-1.5 text-center">
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-800">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      Usable Stock
                    </span>
                  </div>
                </button>
              </div>

              {/* 3. PRD - Products */}
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => setSelectedNode(selectedNode === 'PRD' ? null : 'PRD')}
                  className={`w-full text-left bg-white border rounded-xl overflow-hidden shadow-xs transition-all duration-150 cursor-pointer ${
                    selectedNode === 'PRD'
                      ? 'border-[#F6F0E9] ring-3 ring-[#F6F0E9]/20 shadow-md scale-[1.02]'
                      : 'border-[#DFD5C6] hover:border-[#F6F0E9]'
                  }`}
                >
                  {/* Dark Navy Header with Icon */}
                  <div className="bg-[#F6F0E9] text-white px-3 py-2 flex items-center justify-between">
                    <span className="font-bold text-xs uppercase tracking-wide flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5" />
                      PRD · Products
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                  </div>

                  {/* Clean Box Body */}
                  <div className="p-3 bg-white text-center">
                    <div className="text-sm font-bold text-[#F6F0E9] leading-tight">
                      {finalProductsCount} Products
                    </div>
                    <div className="text-[10px] text-[#685C54] mt-0.5 font-medium">
                      SKUs Produced
                    </div>
                  </div>

                  {/* Clean Bottom Status Badge */}
                  <div className="bg-[#F6F0E9] border-t border-[#DFD5C6] px-2 py-1.5 text-center">
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-800">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-700" />
                      Active Lines
                    </span>
                  </div>
                </button>
              </div>

              {/* 4. ORD - Orders */}
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => setSelectedNode(selectedNode === 'ORD' ? null : 'ORD')}
                  className={`w-full text-left bg-white border rounded-xl overflow-hidden shadow-xs transition-all duration-150 cursor-pointer ${
                    selectedNode === 'ORD'
                      ? 'border-[#1E5E3A] ring-3 ring-[#1E5E3A]/20 shadow-md scale-[1.02]'
                      : 'border-[#DFD5C6] hover:border-[#1E5E3A]'
                  }`}
                >
                  {/* Green Header with Icon */}
                  <div className="bg-[#1E5E3A] text-white px-3 py-2 flex items-center justify-between">
                    <span className="font-bold text-xs uppercase tracking-wide flex items-center gap-1.5">
                      <ShoppingBag className="w-3.5 h-3.5" />
                      ORD · Orders
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-200" />
                  </div>

                  {/* Clean Box Body */}
                  <div className="p-3 bg-white text-center">
                    <div className="text-sm font-bold text-[#F6F0E9] leading-tight">
                      {finalOrdersCount} Orders
                    </div>
                    <div className="text-[10px] text-[#685C54] mt-0.5 font-medium">
                      Commitments
                    </div>
                  </div>

                  {/* Clean Bottom Status Badge */}
                  <div className="bg-[#F6F0E9] border-t border-[#DFD5C6] px-2 py-1.5 text-center">
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      On Schedule
                    </span>
                  </div>
                </button>
              </div>

            </div>

            {/* ── BOTTOM ROW: LINE (PRODUCTION LINES) CENTERED UNDER MAT & PRD ── */}
            <div className="mt-12 grid grid-cols-4 gap-12 relative z-10">
              <div className="col-start-2 col-span-2 flex justify-center">
                <div className="w-[180px]">
                  <button
                    type="button"
                    onClick={() => setSelectedNode(selectedNode === 'LINE' ? null : 'LINE')}
                    className={`w-full text-left bg-white border rounded-xl overflow-hidden shadow-xs transition-all duration-150 cursor-pointer ${
                      selectedNode === 'LINE'
                        ? 'border-[#685C54] ring-3 ring-[#685C54]/20 shadow-md scale-[1.02]'
                        : 'border-[#DFD5C6] hover:border-[#685C54]'
                    }`}
                  >
                    {/* Slate Header with Icon */}
                    <div className="bg-[#685C54] text-white px-3 py-2 flex items-center justify-between">
                      <span className="font-bold text-xs uppercase tracking-wide flex items-center gap-1.5">
                        <Factory className="w-3.5 h-3.5" />
                        LINE · Lines
                      </span>
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                    </div>

                    {/* Clean Box Body */}
                    <div className="p-3 bg-white text-center">
                      <div className="text-sm font-bold text-[#F6F0E9] leading-tight">
                        {finalLinesCount} Production Lines
                      </div>
                      <div className="text-[10px] text-[#685C54] mt-0.5 font-medium">
                        Factory Machinery
                      </div>
                    </div>

                    {/* Clean Bottom Status Badge */}
                    <div className="bg-[#F6F0E9] border-t border-[#DFD5C6] px-2 py-1.5 text-center">
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        Running
                      </span>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* ── SVG CARDINALITY CONNECTIONS ── */}
            <svg 
              className="absolute inset-0 w-full h-full pointer-events-none z-0" 
              viewBox="0 0 760 260"
              preserveAspectRatio="none"
            >
              {/* Connection 1: SUP -> MAT (1:N) */}
              <line x1="165" y1="48" x2="215" y2="48" stroke="#8C7F76" strokeWidth="1.5" />
              
              {/* Connection 2: MAT -> PRD (N:M) */}
              <line x1="355" y1="48" x2="405" y2="48" stroke="#8C7F76" strokeWidth="1.5" />

              {/* Connection 3: PRD -> ORD (1:N) */}
              <line x1="545" y1="48" x2="595" y2="48" stroke="#8C7F76" strokeWidth="1.5" />

              {/* Connection 4: MAT -> LINE (1:N) Stepped connector */}
              <path 
                d="M 285 96 L 285 185 L 330 185" 
                fill="none" 
                stroke="#8C7F76" 
                strokeWidth="1.5" 
              />

              {/* Connection 5: LINE -> PRD (1) Upward connector */}
              <path 
                d="M 430 145 L 430 96" 
                fill="none" 
                stroke="#8C7F76" 
                strokeWidth="1.5" 
              />
            </svg>

            {/* ── CARDINALITY PILL BADGES (Positioned over connector lines) ── */}
            
            {/* 1:N between SUP & MAT */}
            <div className="absolute left-[22.5%] top-[36px] -translate-x-1/2 flex items-center gap-1.5 z-20 pointer-events-none">
              <span className="w-5 h-5 rounded bg-white border border-[#8C7F76] text-[10px] font-mono font-bold text-[#F6F0E9] flex items-center justify-center shadow-xs">
                1
              </span>
              <span className="w-5 h-5 rounded bg-white border border-[#8C7F76] text-[10px] font-mono font-bold text-[#F6F0E9] flex items-center justify-center shadow-xs">
                N
              </span>
            </div>

            {/* N:M between MAT & PRD */}
            <div className="absolute left-[47.5%] top-[36px] -translate-x-1/2 flex items-center gap-1.5 z-20 pointer-events-none">
              <span className="w-5 h-5 rounded bg-white border border-[#8C7F76] text-[10px] font-mono font-bold text-[#F6F0E9] flex items-center justify-center shadow-xs">
                N
              </span>
              <span className="w-5 h-5 rounded bg-white border border-[#8C7F76] text-[10px] font-mono font-bold text-[#F6F0E9] flex items-center justify-center shadow-xs">
                M
              </span>
            </div>

            {/* 1:N between PRD & ORD */}
            <div className="absolute left-[72.5%] top-[36px] -translate-x-1/2 flex items-center gap-1.5 z-20 pointer-events-none">
              <span className="w-5 h-5 rounded bg-white border border-[#8C7F76] text-[10px] font-mono font-bold text-[#F6F0E9] flex items-center justify-center shadow-xs">
                1
              </span>
              <span className="w-5 h-5 rounded bg-white border border-[#8C7F76] text-[10px] font-mono font-bold text-[#F6F0E9] flex items-center justify-center shadow-xs">
                N
              </span>
            </div>

            {/* [1] on MAT exit down to LINE */}
            <div className="absolute left-[36%] top-[102px] -translate-x-1/2 z-20 pointer-events-none">
              <span className="w-5 h-5 rounded bg-white border border-[#8C7F76] text-[10px] font-mono font-bold text-[#F6F0E9] flex items-center justify-center shadow-xs">
                1
              </span>
            </div>

            {/* [N] entering LINE from left */}
            <div className="absolute left-[38.5%] top-[173px] -translate-x-1/2 z-20 pointer-events-none">
              <span className="w-5 h-5 rounded bg-white border border-[#8C7F76] text-[10px] font-mono font-bold text-[#F6F0E9] flex items-center justify-center shadow-xs">
                N
              </span>
            </div>

            {/* [1] on LINE exit up to PRD */}
            <div className="absolute left-[54%] top-[102px] -translate-x-1/2 z-20 pointer-events-none">
              <span className="w-5 h-5 rounded bg-white border border-[#8C7F76] text-[10px] font-mono font-bold text-[#F6F0E9] flex items-center justify-center shadow-xs">
                1
              </span>
            </div>

          </div>
        </div>

      </div>

      {/* ── EXTERNAL DETAILS PANEL ("DETAILS OUTSIDE TO BE PUT IN IT") ── */}
      {/* All schema definitions, mapped input fields, and live compatible records are now organized here */}
      {selectedNode && currentEntityConfig && (
        <div className="bg-white border border-[#DFD5C6] rounded-2xl p-6 shadow-sm space-y-6 animate-fadeIn">
          
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#DFD5C6] gap-3">
            <div className="flex items-center gap-3">
              <div 
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-xs"
                style={{ backgroundColor: currentEntityConfig.color }}
              >
                <currentEntityConfig.icon className="w-5 h-5" />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-sm font-bold text-[#F6F0E9] uppercase tracking-wide">
                    {currentEntityConfig.fullName}
                  </h4>
                  <span className="px-2 py-0.5 bg-[#F6F0E9] border border-[#DFD5C6] text-[#685C54] text-[10px] font-mono font-bold rounded">
                    {selectedNode === 'SUP' && `${suppliers.length} records mapped`}
                    {selectedNode === 'MAT' && `${materials.length} records mapped`}
                    {selectedNode === 'PRD' && `${products.length} records mapped`}
                    {selectedNode === 'ORD' && `${orders.length} records mapped`}
                    {selectedNode === 'LINE' && `${productionLines.length} records mapped`}
                  </span>
                  <span className="px-2 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-semibold rounded flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Data Compatible & Connected
                  </span>
                </div>
                <p className="text-xs text-[#685C54] mt-0.5">
                  {currentEntityConfig.description}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedNode(null)}
              className="text-[#8C7F76] hover:text-[#110300] p-1.5 rounded-lg hover:bg-[#ECE2D2] transition-colors self-start sm:self-center cursor-pointer"
              title="Close details panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 1. SCHEMA DETAILS OUTSIDE THE BOX (What feeds into this entity box) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold uppercase tracking-wider text-[#DFD5C6] flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-[#685C54]" />
                <span>Entity Schema &amp; Data Fields Put Into Box</span>
              </div>
              <span className="text-[11px] text-[#685C54]">
                {currentEntityConfig.schemaFields.length} active attributes feeding digital twin
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
              {currentEntityConfig.schemaFields.map((field, fIdx) => (
                <div key={fIdx} className="p-3 bg-[#F6F0E9] border border-[#DFD5C6] rounded-xl hover:border-[#DFD5C6] transition-all">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-mono font-bold text-[#F6F0E9] truncate">
                      {field.name}
                    </span>
                    {field.keyType ? (
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 bg-[#F6F0E9] text-white rounded">
                        {field.keyType}
                      </span>
                    ) : (
                      <span className="text-[9px] font-mono px-1 py-0.2 bg-white border border-[#DFD5C6] text-[#685C54] rounded">
                        {field.type}
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-[#685C54] mt-1.5 leading-snug">
                    {field.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 2. LIVE COMPATIBLE RECORDS LIST */}
          <div className="space-y-2.5 pt-2 border-t border-[#DFD5C6]">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold uppercase tracking-wider text-[#DFD5C6] flex items-center gap-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#685C54]" />
                <span>Live Mapped Records In Entity ({
                  selectedNode === 'SUP' ? suppliers.length :
                  selectedNode === 'MAT' ? materials.length :
                  selectedNode === 'PRD' ? products.length :
                  selectedNode === 'ORD' ? orders.length : productionLines.length
                })</span>
              </div>
              <span className="text-[11px] text-[#685C54] font-mono">
                Auto-synchronized with Step 3 &amp; Step 4 inputs
              </span>
            </div>

            {/* Record Cards */}
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              
              {/* SUP Records */}
              {selectedNode === 'SUP' && (
                suppliers.map((rawItem, idx) => {
                  const item = getSupplierProps(rawItem, idx);
                  return (
                    <div key={idx} className="p-3 bg-white border border-[#DFD5C6] rounded-xl flex items-center justify-between hover:border-[#8C7F76] transition-all shadow-xs">
                      <div className="space-y-0.5">
                        <span className="font-bold text-xs text-[#F6F0E9] block">
                          {item.name}
                        </span>
                        <span className="text-[11px] text-[#685C54] font-mono">
                          Code: {item.code} · Lead Time: {item.leadTime} · Hub: {item.location}
                        </span>
                      </div>
                      <span className="px-2.5 py-1 rounded text-[10px] font-bold bg-teal-50 text-teal-700 border border-teal-200">
                        {item.status}
                      </span>
                    </div>
                  );
                })
              )}

              {/* MAT Records */}
              {selectedNode === 'MAT' && (
                materials.map((rawItem, idx) => {
                  const item = getMaterialProps(rawItem, idx);
                  return (
                    <div key={idx} className="p-3 bg-white border border-[#DFD5C6] rounded-xl flex items-center justify-between hover:border-[#8C7F76] transition-all shadow-xs">
                      <div className="space-y-0.5">
                        <span className="font-bold text-xs text-[#F6F0E9] block">
                          {item.name}
                        </span>
                        <span className="text-[11px] text-[#685C54] font-mono">
                          Code: {item.code} · Category: {item.category} · UOM: {item.uom}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#F6F0E9] bg-amber-50 px-2.5 py-1 rounded border border-amber-200">
                          {item.stock} Available
                        </span>
                      </div>
                    </div>
                  );
                })
              )}

              {/* PRD Records */}
              {selectedNode === 'PRD' && (
                products.map((rawItem, idx) => {
                  const item = getProductProps(rawItem, idx);
                  return (
                    <div key={idx} className="p-3 bg-white border border-[#DFD5C6] rounded-xl flex items-center justify-between hover:border-[#8C7F76] transition-all shadow-xs">
                      <div className="space-y-0.5">
                        <span className="font-bold text-xs text-[#F6F0E9] block">
                          {item.name}
                        </span>
                        <span className="text-[11px] text-[#685C54] font-mono">
                          Code: {item.code} · UOM: {item.uom}
                        </span>
                      </div>
                      <span className="px-2.5 py-1 rounded text-[10px] font-bold bg-slate-100 text-slate-800 border border-slate-300">
                        {item.active}
                      </span>
                    </div>
                  );
                })
              )}

              {/* ORD Records */}
              {selectedNode === 'ORD' && (
                orders.map((rawItem, idx) => {
                  const item = getOrderProps(rawItem, idx);
                  return (
                    <div key={idx} className="p-3 bg-white border border-[#DFD5C6] rounded-xl flex items-center justify-between hover:border-[#8C7F76] transition-all shadow-xs">
                      <div className="space-y-0.5">
                        <span className="font-bold text-xs text-[#F6F0E9] block">
                          {item.customer}
                        </span>
                        <span className="text-[11px] text-[#685C54] font-mono">
                          Ref: {item.code} · Product: {item.product} · Volume: {item.quantity} · Due: {item.date}
                        </span>
                      </div>
                      <span className="px-2.5 py-1 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {item.status}
                      </span>
                    </div>
                  );
                })
              )}

              {/* LINE Records */}
              {selectedNode === 'LINE' && (
                productionLines.map((rawItem, idx) => {
                  const item = getLineProps(rawItem, idx);
                  return (
                    <div key={idx} className="p-3 bg-white border border-[#DFD5C6] rounded-xl flex items-center justify-between hover:border-[#8C7F76] transition-all shadow-xs">
                      <div className="space-y-0.5">
                        <span className="font-bold text-xs text-[#F6F0E9] block">
                          {item.name}
                        </span>
                        <span className="text-[11px] text-[#685C54] font-mono">
                          Machine ID: {item.code} · Output Capacity: {item.capacity}
                        </span>
                      </div>
                      <span className="px-2.5 py-1 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                        {item.status}
                      </span>
                    </div>
                  );
                })
              )}

            </div>
          </div>

        </div>
      )}

    </div>
  );
};
