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
  X
} from 'lucide-react';
import { Supplier, MaterialInventoryItem, ProductionLineItem, CustomerOrderItem } from '../../types';

interface DigitalTwinNodeData {
  id: string;
  type: 'SUP' | 'MAT' | 'PRD' | 'ORD' | 'LINE';
  label: string;
  count: number;
  colorBg: string;
  colorBorder: string;
  colorText: string;
  records: any[];
  description: string;
}

interface BusinessDigitalTwinGraphProps {
  supplierCount?: number;
  materialCount?: number;
  productCount?: number;
  orderCount?: number;
  productionLineCount?: number;
  suppliersList?: any[];
  materialsList?: any[];
  productsList?: any[];
  ordersList?: any[];
  linesList?: any[];
}

export const BusinessDigitalTwinGraph: React.FC<BusinessDigitalTwinGraphProps> = ({
  supplierCount = 4,
  materialCount = 4,
  productCount = 3,
  orderCount = 4,
  productionLineCount = 3,
  suppliersList = [],
  materialsList = [],
  productsList = [],
  ordersList = [],
  linesList = []
}) => {
  const [selectedNode, setSelectedNode] = useState<'SUP' | 'MAT' | 'PRD' | 'ORD' | 'LINE' | null>('MAT');

  // Node details & items based on actual profile data or fallback list
  const suppliers = suppliersList.length > 0 ? suppliersList : [
    { name: 'Supplier Y (Paradip Polymers)', id: 'SUP-Y', location: 'Paradip Hub, Odisha', leadTime: '8d', status: 'At Risk' },
    { name: 'Supplier Z (Apex Polymers)', id: 'SUP-Z', location: 'Bhubaneswar Corridor, Odisha', leadTime: '4d', status: 'Active' },
    { name: 'Kalinga Resins & Additives', id: 'SUP-A', location: 'Cuttack Industrial Estate', leadTime: '3d', status: 'Active' },
    { name: 'Reliance Eastern Terminal', id: 'SUP-B', location: 'Haldia Terminal, WB', leadTime: '7d', status: 'Active' }
  ];

  const materials = materialsList.length > 0 ? materialsList : [
    { name: 'HDPE 500 Virgin Polymer', id: 'RM-HDPE-500', stock: '4.3 t', capacity: '50 t', status: 'Low Stock' },
    { name: 'PP Copolymer High Flow', id: 'RM-PP-200', stock: '24.0 t', capacity: '30 t', status: 'Healthy' },
    { name: 'LDPE Extrusion Granules', id: 'RM-LDPE-04', stock: '5.0 t', capacity: '15 t', status: 'Warning' },
    { name: 'Black Masterbatch Concentrates', id: 'RM-MB-BLK', stock: '16.5 t', capacity: '25 t', status: 'Healthy' }
  ];

  const products = productsList.length > 0 ? productsList : [
    { name: 'HDPE Corrugated Conduit 90mm', id: 'PRD-COND-90', line: 'Extrusion Line 2', orders: 2 },
    { name: 'Rigid 50mm Conduit Spools', id: 'PRD-COND-50', line: 'Extrusion Line 1', orders: 1 },
    { name: 'Industrial Heavy Tote Bins', id: 'PRD-TOTE-BIN', line: 'Injection Line 3', orders: 1 }
  ];

  const orders = ordersList.length > 0 ? ordersList : [
    { id: 'PO#4401', customer: 'Tata Consumer Packaging', product: '50mm Conduit Spools', qty: '15,000 m', status: 'At Risk' },
    { id: 'PO#4409', customer: 'Marico Agro-Industrial Supply', product: 'HDPE Conduit 90mm', qty: '12,000 m', status: 'At Risk' },
    { id: 'PO#4412', customer: 'Haldiram Snacks Logistics', product: 'Rigid Containers', qty: '8,000 units', status: 'At Risk' },
    { id: 'PO#4398', customer: 'JSW Steel Plant Maintenance', product: 'Heavy Tote Bins', qty: '500 units', status: 'On Schedule' }
  ];

  const productionLines = linesList.length > 0 ? linesList : [
    { name: 'Extrusion Line 1 (Single-Wall Conduit)', id: 'LINE-01', capacity: '1,200 kg/day', status: 'Running' },
    { name: 'Extrusion Line 2 (Heavy-Duty Double-Wall)', id: 'LINE-02', capacity: '1,410 kg/day', status: 'Risk of Stoppage' },
    { name: 'Injection Line 3 (Fittings & Bins)', id: 'LINE-03', capacity: '950 kg/day', status: 'Running' }
  ];

  return (
    <div className="space-y-4">
      
      {/* Heading matching user prompt */}
      <div>
        <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider">
          Your Business Digital Twin
        </h3>
        <p className="text-xs text-[#4B5563] mt-0.5">
          ClearView maps the relationships between your suppliers, materials, products, production lines and orders. This graph updates as you add more data.
        </p>
      </div>

      {/* Main Graphical Container matching exact screenshot */}
      <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 shadow-sm">
        
        {/* Top Graphical Pipeline */}
        <div className="flex flex-col items-center">
          
          {/* Main Horizontal Flow: SUPPLIERS -> MATERIALS -> PRODUCTS -> ORDERS */}
          <div className="w-full max-w-2xl flex items-center justify-between relative py-4">
            
            {/* 1. NODE: SUP (Suppliers) - Turquoise Circular Node */}
            <div className="flex flex-col items-center z-10 group">
              <button
                onClick={() => setSelectedNode(selectedNode === 'SUP' ? null : 'SUP')}
                className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex flex-col items-center justify-center transition-all duration-200 cursor-pointer ${
                  selectedNode === 'SUP'
                    ? 'ring-4 ring-[#5BB8BC]/40 shadow-lg scale-105'
                    : 'hover:scale-105 hover:shadow-md'
                }`}
                style={{ backgroundColor: '#2DD4BF', color: '#0F172A' }}
              >
                <span className="text-xs sm:text-sm font-bold tracking-tight">SUP</span>
                <span className="text-[10px] font-semibold opacity-85">Suppliers</span>
              </button>
              <span className="mt-2 text-xs font-bold text-[#111827] font-mono">
                {supplierCount} {supplierCount === 1 ? 'Supplier' : 'Suppliers'}
              </span>
              <span className="text-[10px] text-[#6B7280]">Tier 1 Vendors</span>
            </div>

            {/* Connecting Arrow: SUP -> MAT */}
            <div className="flex-1 flex items-center justify-center px-1 sm:px-3 text-[#111827]">
              <div className="w-full h-0.5 bg-[#111827] relative">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-l-6 border-l-[#111827]" />
              </div>
            </div>

            {/* 2. NODE: MAT (Materials) - Yellow Circular Node */}
            <div className="flex flex-col items-center z-10 group">
              <button
                onClick={() => setSelectedNode(selectedNode === 'MAT' ? null : 'MAT')}
                className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex flex-col items-center justify-center transition-all duration-200 cursor-pointer ${
                  selectedNode === 'MAT'
                    ? 'ring-4 ring-[#FDE047]/60 shadow-lg scale-105'
                    : 'hover:scale-105 hover:shadow-md'
                }`}
                style={{ backgroundColor: '#FACC15', color: '#0F172A' }}
              >
                <span className="text-xs sm:text-sm font-bold tracking-tight">MAT</span>
                <span className="text-[10px] font-semibold opacity-85">Materials</span>
              </button>
              <span className="mt-2 text-xs font-bold text-[#111827] font-mono">
                {materialCount} {materialCount === 1 ? 'Material' : 'Materials'}
              </span>
              <span className="text-[10px] text-[#6B7280]">Resins & Silos</span>
            </div>

            {/* Connecting Arrow: MAT -> PRD */}
            <div className="flex-1 flex items-center justify-center px-1 sm:px-3 text-[#111827]">
              <div className="w-full h-0.5 bg-[#111827] relative">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-l-6 border-l-[#111827]" />
              </div>
            </div>

            {/* 3. NODE: PRD (Products) - Black Circular Node */}
            <div className="flex flex-col items-center z-10 group">
              <button
                onClick={() => setSelectedNode(selectedNode === 'PRD' ? null : 'PRD')}
                className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex flex-col items-center justify-center transition-all duration-200 cursor-pointer ${
                  selectedNode === 'PRD'
                    ? 'ring-4 ring-[#111827]/30 shadow-lg scale-105'
                    : 'hover:scale-105 hover:shadow-md'
                }`}
                style={{ backgroundColor: '#111827', color: '#FFFFFF' }}
              >
                <span className="text-xs sm:text-sm font-bold tracking-tight">PRD</span>
                <span className="text-[10px] font-semibold opacity-85">Products</span>
              </button>
              <span className="mt-2 text-xs font-bold text-[#111827] font-mono">
                {productCount} {productCount === 1 ? 'Product' : 'Products'}
              </span>
              <span className="text-[10px] text-[#6B7280]">SKUs Produced</span>
            </div>

            {/* Connecting Arrow: PRD -> ORD */}
            <div className="flex-1 flex items-center justify-center px-1 sm:px-3 text-[#111827]">
              <div className="w-full h-0.5 bg-[#111827] relative">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-l-6 border-l-[#111827]" />
              </div>
            </div>

            {/* 4. NODE: ORD (Orders) - Green Circular Node */}
            <div className="flex flex-col items-center z-10 group">
              <button
                onClick={() => setSelectedNode(selectedNode === 'ORD' ? null : 'ORD')}
                className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex flex-col items-center justify-center transition-all duration-200 cursor-pointer ${
                  selectedNode === 'ORD'
                    ? 'ring-4 ring-[#22C55E]/40 shadow-lg scale-105'
                    : 'hover:scale-105 hover:shadow-md'
                }`}
                style={{ backgroundColor: '#22C55E', color: '#0F172A' }}
              >
                <span className="text-xs sm:text-sm font-bold tracking-tight">ORD</span>
                <span className="text-[10px] font-semibold opacity-85">Orders</span>
              </button>
              <span className="mt-2 text-xs font-bold text-[#111827] font-mono">
                {orderCount} {orderCount === 1 ? 'Order' : 'Orders'}
              </span>
              <span className="text-[10px] text-[#6B7280]">Customer Commitments</span>
            </div>

          </div>

          {/* Dotted Vertical Connector between PRD and LINE */}
          <div className="w-full max-w-2xl flex justify-center -mt-2 mb-1">
            <div className="w-16 sm:w-20 flex flex-col items-center">
              <div className="w-0.5 h-10 border-l-2 border-dashed border-[#111827]" />
              <div className="w-0 h-0 border-l-4 border-l-transparent border-r-4 border-r-transparent border-t-6 border-t-[#111827]" />
            </div>
          </div>

          {/* 5. NODE: LINE (Production Lines) - Grey Circular Node */}
          <div className="flex flex-col items-center z-10 group">
            <button
              onClick={() => setSelectedNode(selectedNode === 'LINE' ? null : 'LINE')}
              className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex flex-col items-center justify-center transition-all duration-200 cursor-pointer ${
                selectedNode === 'LINE'
                  ? 'ring-4 ring-[#9CA3AF]/60 shadow-lg scale-105'
                  : 'hover:scale-105 hover:shadow-md'
              }`}
              style={{ backgroundColor: '#9CA3AF', color: '#111827' }}
            >
              <span className="text-xs sm:text-sm font-bold tracking-tight">LINE</span>
              <span className="text-[10px] font-semibold opacity-85">Lines</span>
            </button>
            <span className="mt-2 text-xs font-bold text-[#111827] font-mono">
              {productionLineCount} {productionLineCount === 1 ? 'Production Line' : 'Production Lines'}
            </span>
            <span className="text-[10px] text-[#6B7280]">Factory Machines</span>
          </div>

        </div>

        {/* Dynamic Detail Inspection Drawer when a node is clicked */}
        {selectedNode && (
          <div className="mt-6 pt-5 border-t border-[#E5E7EB] bg-[#F9FAFB] rounded-xl p-4 transition-all animate-fadeIn">
            <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#E5E7EB]">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#111827]">
                  {selectedNode === 'SUP' && 'Supplier Network Records'}
                  {selectedNode === 'MAT' && 'Raw Materials & Usable Stock Records'}
                  {selectedNode === 'PRD' && 'Manufactured Product Portfolio'}
                  {selectedNode === 'ORD' && 'Customer Order Commitments'}
                  {selectedNode === 'LINE' && 'Production Lines & Daily Capacity'}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-white border border-[#D1D5DB] text-[#4B5563]">
                  {selectedNode === 'SUP' && `${suppliers.length} records`}
                  {selectedNode === 'MAT' && `${materials.length} records`}
                  {selectedNode === 'PRD' && `${products.length} records`}
                  {selectedNode === 'ORD' && `${orders.length} records`}
                  {selectedNode === 'LINE' && `${productionLines.length} records`}
                </span>
              </div>

              <button 
                onClick={() => setSelectedNode(null)}
                className="text-[#9CA3AF] hover:text-[#111827] p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Records List for selected Node */}
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1 text-xs">
              
              {/* Suppliers List */}
              {selectedNode === 'SUP' && suppliers.map((s, idx) => (
                <div key={idx} className="p-2.5 bg-white rounded-lg border border-[#E5E7EB] flex items-center justify-between">
                  <div>
                    <span className="font-bold text-[#111827] block">{s.name}</span>
                    <span className="text-[#6B7280] text-[11px] font-mono">{s.location} · Lead Time: {s.leadTime}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                    s.status === 'At Risk' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  }`}>
                    {s.status}
                  </span>
                </div>
              ))}

              {/* Materials List */}
              {selectedNode === 'MAT' && materials.map((m, idx) => (
                <div key={idx} className="p-2.5 bg-white rounded-lg border border-[#E5E7EB] flex items-center justify-between">
                  <div>
                    <span className="font-bold text-[#111827] block">{m.name}</span>
                    <span className="text-[#6B7280] text-[11px] font-mono">Code: {m.id} · Capacity: {m.capacity}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold font-mono text-[#111827] block">{m.stock}</span>
                    <span className={`text-[10px] font-semibold ${
                      m.status === 'Low Stock' ? 'text-red-600' : 'text-emerald-600'
                    }`}>{m.status}</span>
                  </div>
                </div>
              ))}

              {/* Products List */}
              {selectedNode === 'PRD' && products.map((p, idx) => (
                <div key={idx} className="p-2.5 bg-white rounded-lg border border-[#E5E7EB] flex items-center justify-between">
                  <div>
                    <span className="font-bold text-[#111827] block">{p.name}</span>
                    <span className="text-[#6B7280] text-[11px] font-mono">SKU: {p.id} · Assigned Line: {p.line}</span>
                  </div>
                  <span className="text-[11px] font-mono font-semibold text-[#111827]">
                    {p.orders} Active Orders
                  </span>
                </div>
              ))}

              {/* Orders List */}
              {selectedNode === 'ORD' && orders.map((o, idx) => (
                <div key={idx} className="p-2.5 bg-white rounded-lg border border-[#E5E7EB] flex items-center justify-between">
                  <div>
                    <span className="font-bold text-[#111827] block">{o.id} · {o.customer}</span>
                    <span className="text-[#6B7280] text-[11px] font-mono">{o.product} · Qty: {o.qty}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                    o.status === 'At Risk' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  }`}>
                    {o.status}
                  </span>
                </div>
              ))}

              {/* Production Lines List */}
              {selectedNode === 'LINE' && productionLines.map((l, idx) => (
                <div key={idx} className="p-2.5 bg-white rounded-lg border border-[#E5E7EB] flex items-center justify-between">
                  <div>
                    <span className="font-bold text-[#111827] block">{l.name}</span>
                    <span className="text-[#6B7280] text-[11px] font-mono">Rate: {l.capacity}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                    l.status === 'Risk of Stoppage' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  }`}>
                    {l.status}
                  </span>
                </div>
              ))}

            </div>
          </div>
        )}

      </div>

    </div>
  );
};
