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
          <h2 className="text-xl sm:text-2xl font-bold text-[#110300] tracking-tight">Operations · Production & Orders</h2>
          <p className="text-xs sm:text-sm text-[#685C54] mt-0.5">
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
      <div className="p-4 bg-[#FFFFFF] border border-[#8F1D14]/40 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
        <div>
          <span className="font-bold text-sm text-[#110300] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#8F1D14]" />
            Customer Commitments at Risk: 3 Orders Exposed (₹28.5 Lakhs)
          </span>
          <span className="text-xs text-[#685C54] mt-0.5 block">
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
      <div className="flex items-center gap-1.5 bg-[#ECE2D2] p-1.5 rounded-xl border border-[#DFD5C6] max-w-md">
        <button
          onClick={() => setActiveSubTab('lines')}
          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors ${
            activeSubTab === 'lines' ? 'bg-[#611609] text-white shadow-sm' : 'text-[#685C54] hover:text-[#110300]'
          }`}
        >
          Production Lines ({productionLines.length})
        </button>
        <button
          onClick={() => setActiveSubTab('customer')}
          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors ${
            activeSubTab === 'customer' ? 'bg-[#611609] text-white shadow-sm' : 'text-[#685C54] hover:text-[#110300]'
          }`}
        >
          Customer Orders ({customerOrders.length})
        </button>
        <button
          onClick={() => setActiveSubTab('purchase')}
          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors ${
            activeSubTab === 'purchase' ? 'bg-[#611609] text-white shadow-sm' : 'text-[#685C54] hover:text-[#110300]'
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
                  isAtRisk ? 'bg-[#FFFFFF] border-[#8F1D14]/60' : 'bg-[#ECE2D2] border-[#DFD5C6]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#110300]">{line.name}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border font-mono font-bold ${
                    isAtRisk
                      ? 'bg-[#8F1D14]/15 text-[#8F1D14] border-[#8F1D14]/30'
                      : 'bg-[#1E5E3A]/15 text-[#1E5E3A] border-[#1E5E3A]/30'
                  }`}>
                    {line.status}
                  </span>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-[#685C54]">
                    <span>Output SKU:</span>
                    <span className="text-[#110300] font-medium">{line.product}</span>
                  </div>
                  <div className="flex justify-between text-[#685C54]">
                    <span>Planned Output:</span>
                    <span className="font-mono text-[#110300]">{line.plannedOutput}</span>
                  </div>
                  <div className="flex justify-between text-[#685C54]">
                    <span>Critical Feedstock:</span>
                    <span className="text-[#611609] font-medium">{line.criticalMaterial}</span>
                  </div>
                </div>

                {/* Utilization */}
                <div className="pt-2 border-t border-[#DFD5C6]">
                  <div className="flex justify-between text-[11px] text-[#685C54] mb-1 font-mono">
                    <span>Capacity Load</span>
                    <span className="text-[#110300]">{line.capacityUtilization}</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#F6F0E9] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${isAtRisk ? 'bg-[#8F1D14]' : 'bg-[#611609]'}`}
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
        <div className="bg-[#ECE2D2] border border-[#DFD5C6] rounded-card p-5 shadow-xl space-y-3">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#DFD5C6] text-[#685C54]">
                  <th className="py-2.5 font-medium">Order ID</th>
                  <th className="py-2.5 font-medium">Customer Enterprise</th>
                  <th className="py-2.5 font-medium">Committed Product</th>
                  <th className="py-2.5 font-medium">Quantity</th>
                  <th className="py-2.5 font-medium">Commercial Value</th>
                  <th className="py-2.5 font-medium">Due Date</th>
                  <th className="py-2.5 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DFD5C6]/60 font-mono">
                {customerOrders.map((order) => {
                  const isAtRisk = order.status === 'At Risk';
                  return (
                    <tr key={order.orderId} className="hover:bg-[#FFFFFF]/50 transition-colors">
                      <td className="py-3 font-bold text-[#611609]">{order.orderId}</td>
                      <td className="py-3 font-sans font-medium text-[#110300]">{order.customer}</td>
                      <td className="py-3 font-sans text-[#685C54]">{order.product}</td>
                      <td className="py-3 text-[#110300]">{order.quantity}</td>
                      <td className="py-3 text-[#1E5E3A] font-bold">{order.value}</td>
                      <td className="py-3 text-[#685C54]">{order.dueDate}</td>
                      <td className="py-3 text-right font-sans">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                          isAtRisk
                            ? 'bg-[#8F1D14]/15 text-[#8F1D14] border-[#8F1D14]/30'
                            : 'bg-[#1E5E3A]/15 text-[#1E5E3A] border-[#1E5E3A]/30'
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
        <div className="bg-[#ECE2D2] border border-[#DFD5C6] rounded-card p-5 shadow-xl space-y-3">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#DFD5C6] text-[#685C54]">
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
              <tbody className="divide-y divide-[#DFD5C6]/60 font-mono">
                {purchaseOrders.map((po) => (
                  <tr key={po.id} className="hover:bg-[#FFFFFF]/50 transition-colors">
                    <td className="py-3 font-bold text-[#611609]">{po.poNumber}</td>
                    <td className="py-3 font-sans font-medium text-[#110300]">{po.supplierName}</td>
                    <td className="py-3 text-[#611609]">{po.materialCode}</td>
                    <td className="py-3 text-[#110300]">{po.quantity}</td>
                    <td className="py-3 text-[#685C54]">{po.orderDate}</td>
                    <td className="py-3 text-[#110300]">{po.expectedDelivery}</td>
                    <td className="py-3 text-[#1E5E3A] font-bold">{po.amount}</td>
                    <td className="py-3 text-right font-sans">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                        po.status === 'In Transit'
                          ? 'bg-[#611609]/15 text-[#611609] border-[#611609]/30'
                          : 'bg-[#1E5E3A]/15 text-[#1E5E3A] border-[#1E5E3A]/30'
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
