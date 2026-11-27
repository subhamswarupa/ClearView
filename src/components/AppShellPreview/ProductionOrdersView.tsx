import React, { useState } from 'react';
import { 
  Cpu, 
  ShoppingBag, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Search, 
  Layers,
  ArrowRight
} from 'lucide-react';
import { ProductionLineItem, CustomerOrderItem, PurchaseOrderItem } from '../../types';
import { Button } from '../common/Button';

interface ProductionOrdersViewProps {
  productionLines: ProductionLineItem[];
  customerOrders: CustomerOrderItem[];
  purchaseOrders: PurchaseOrderItem[];
  onNavigateToUpload?: () => void;
  onNavigateTab?: (tab: string) => void;
}

export const ProductionOrdersView: React.FC<ProductionOrdersViewProps> = ({
  productionLines,
  customerOrders,
  purchaseOrders,
  onNavigateToUpload,
  onNavigateTab
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'lines' | 'customer' | 'purchase'>('lines');

  const ordersAtRisk = customerOrders.filter(o => o.status === 'At Risk');

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#E6EDF7] tracking-tight">Operations · Production & Orders</h2>
          <p className="text-xs sm:text-sm text-[#9FB0C9] mt-0.5">
            Monitor shopfloor extrusion and moulding lines, customer fulfillment SLAs, and active purchase orders.
          </p>
        </div>

        {onNavigateToUpload && (
          <Button
            variant="secondary"
            onClick={onNavigateToUpload}
            className="text-xs py-1.5 px-3 self-start sm:self-auto"
          >
            + Upload Orders / Line Data
          </Button>
        )}
      </div>

      {/* Exposure Banner */}
      <div className="p-4 bg-[#16223A] border border-[#EF4444]/40 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
        <div>
          <span className="font-bold text-sm text-[#E6EDF7] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#EF4444]" />
            Customer Commitments at Risk: 3 Orders Exposed (₹28.5 Lakhs)
          </span>
          <span className="text-xs text-[#9FB0C9] mt-0.5 block">
            Extrusion Line 2 faces raw material shortage on Day 9. Customer fulfillment deadlines: Tata Consumer (14d), Marico (18d), Haldiram (22d).
          </span>
        </div>

        {onNavigateTab && (
          <Button
            variant="primary"
            onClick={() => onNavigateTab('impact-recommendations')}
            className="text-xs py-1.5 px-3 shrink-0"
          >
            Review Protective Actions →
          </Button>
        )}
      </div>

      {/* Sub-tab Navigation */}
      <div className="flex items-center gap-1.5 bg-[#111A2E] p-1.5 rounded-xl border border-[#24324D] max-w-md">
        <button
          onClick={() => setActiveSubTab('lines')}
          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors ${
            activeSubTab === 'lines' ? 'bg-[#2563EB] text-white shadow-sm' : 'text-[#7A8BA8] hover:text-[#E6EDF7]'
          }`}
        >
          Production Lines ({productionLines.length})
        </button>
        <button
          onClick={() => setActiveSubTab('customer')}
          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors ${
            activeSubTab === 'customer' ? 'bg-[#2563EB] text-white shadow-sm' : 'text-[#7A8BA8] hover:text-[#E6EDF7]'
          }`}
        >
          Customer Orders ({customerOrders.length})
        </button>
        <button
          onClick={() => setActiveSubTab('purchase')}
          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors ${
            activeSubTab === 'purchase' ? 'bg-[#2563EB] text-white shadow-sm' : 'text-[#7A8BA8] hover:text-[#E6EDF7]'
          }`}
        >
          Inbound POs ({purchaseOrders.length})
        </button>
      </div>

      {/* 1. PRODUCTION LINES VIEW */}
      {activeSubTab === 'lines' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {productionLines.map((line) => {
            const isAtRisk = line.status === 'Risk of Stoppage';
            return (
              <div 
                key={line.id} 
                className={`p-5 rounded-xl border shadow-lg space-y-3 ${
                  isAtRisk ? 'bg-[#16223A] border-[#EF4444]/60' : 'bg-[#111A2E] border-[#24324D]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#E6EDF7]">{line.name}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border font-mono font-bold ${
                    isAtRisk
                      ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30'
                      : 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30'
                  }`}>
                    {line.status}
                  </span>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-[#7A8BA8]">
                    <span>Output SKU:</span>
                    <span className="text-[#E6EDF7] font-medium">{line.product}</span>
                  </div>
                  <div className="flex justify-between text-[#7A8BA8]">
                    <span>Planned Output:</span>
                    <span className="font-mono text-[#E6EDF7]">{line.plannedOutput}</span>
                  </div>
                  <div className="flex justify-between text-[#7A8BA8]">
                    <span>Critical Feedstock:</span>
                    <span className="text-[#60A5FA] font-medium">{line.criticalMaterial}</span>
                  </div>
                </div>

                {/* Utilization */}
                <div className="pt-2 border-t border-[#24324D]">
                  <div className="flex justify-between text-[11px] text-[#7A8BA8] mb-1 font-mono">
                    <span>Capacity Load</span>
                    <span className="text-[#E6EDF7]">{line.capacityUtilization}</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#0B1220] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${isAtRisk ? 'bg-[#EF4444]' : 'bg-[#2563EB]'}`}
                      style={{ width: line.capacityUtilization }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 2. CUSTOMER ORDERS VIEW */}
      {activeSubTab === 'customer' && (
        <div className="bg-[#111A2E] border border-[#24324D] rounded-card p-5 shadow-xl space-y-3">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#24324D] text-[#7A8BA8]">
                  <th className="py-2.5 font-medium">Order ID</th>
                  <th className="py-2.5 font-medium">Customer Enterprise</th>
                  <th className="py-2.5 font-medium">Committed Product</th>
                  <th className="py-2.5 font-medium">Quantity</th>
                  <th className="py-2.5 font-medium">Commercial Value</th>
                  <th className="py-2.5 font-medium">Due Date</th>
                  <th className="py-2.5 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#24324D]/60 font-mono">
                {customerOrders.map((order) => {
                  const isAtRisk = order.status === 'At Risk';
                  return (
                    <tr key={order.orderId} className="hover:bg-[#16223A]/50 transition-colors">
                      <td className="py-3 font-bold text-[#60A5FA]">{order.orderId}</td>
                      <td className="py-3 font-sans font-medium text-[#E6EDF7]">{order.customer}</td>
                      <td className="py-3 font-sans text-[#9FB0C9]">{order.product}</td>
                      <td className="py-3 text-[#E6EDF7]">{order.quantity}</td>
                      <td className="py-3 text-[#22C55E] font-bold">{order.value}</td>
                      <td className="py-3 text-[#7A8BA8]">{order.dueDate}</td>
                      <td className="py-3 text-right font-sans">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                          isAtRisk
                            ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30'
                            : 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30'
                        }`}>
                          {isAtRisk ? <AlertTriangle className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. PURCHASE ORDERS VIEW */}
      {activeSubTab === 'purchase' && (
        <div className="bg-[#111A2E] border border-[#24324D] rounded-card p-5 shadow-xl space-y-3">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#24324D] text-[#7A8BA8]">
                  <th className="py-2.5 font-medium">PO Number</th>
                  <th className="py-2.5 font-medium">Vendor / Supplier</th>
                  <th className="py-2.5 font-medium">Material Code</th>
                  <th className="py-2.5 font-medium">Quantity</th>
                  <th className="py-2.5 font-medium">Order Date</th>
                  <th className="py-2.5 font-medium">Expected Arrival</th>
                  <th className="py-2.5 font-medium">Amount</th>
                  <th className="py-2.5 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#24324D]/60 font-mono">
                {purchaseOrders.map((po) => (
                  <tr key={po.id} className="hover:bg-[#16223A]/50 transition-colors">
                    <td className="py-3 font-bold text-[#60A5FA]">{po.poNumber}</td>
                    <td className="py-3 font-sans font-medium text-[#E6EDF7]">{po.supplierName}</td>
                    <td className="py-3 text-[#A78BFA]">{po.materialCode}</td>
                    <td className="py-3 text-[#E6EDF7]">{po.quantity}</td>
                    <td className="py-3 text-[#7A8BA8]">{po.orderDate}</td>
                    <td className="py-3 text-[#E6EDF7]">{po.expectedDelivery}</td>
                    <td className="py-3 text-[#22C55E] font-bold">{po.amount}</td>
                    <td className="py-3 text-right font-sans">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                        po.status === 'In Transit'
                          ? 'bg-[#60A5FA]/15 text-[#60A5FA] border-[#60A5FA]/30'
                          : 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30'
                      }`}>
                        {po.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};
