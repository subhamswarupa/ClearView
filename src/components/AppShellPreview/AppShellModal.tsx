import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { EvidenceDrawer } from './EvidenceDrawer';
import { DashboardOverview } from './DashboardOverview';
import { SupplyChainView } from './SupplyChainView';
import { WarehouseView } from './WarehouseView';
import { MaterialsInventoryView } from './MaterialsInventoryView';
import { ProductionOrdersView } from './ProductionOrdersView';
import { DataManagementView } from './DataManagementView';
import { IntelligenceView } from './IntelligenceView';
import { ImpactRecommendationsView } from './ImpactRecommendationsView';
import { DecisionHistoryView } from './DecisionHistoryView';
import { ReportsFinanceView } from './ReportsFinanceView';
import { PrivacySettingsView } from './PrivacySettingsView';
import { AssistantDrawer, AssistantFab } from '../../features/assistant';

import { 
  initialSuppliers, 
  initialMaterials, 
  initialWarehouses,
  initialProductionLines, 
  initialCustomerOrders, 
  initialPurchaseOrders,
  initialFinancialSummary,
  initialIntelligenceEvents, 
  primaryRecommendation, 
  initialDecisions, 
  initialUploadedFiles, 
  defaultConstraints 
} from '../../data/mockData';
import { 
  Supplier, 
  MaterialInventoryItem, 
  WarehouseLocationItem, 
  ProductionLineItem, 
  CustomerOrderItem, 
  PurchaseOrderItem, 
  FinancialMetric,
  DecisionRecord, 
  UploadedDataFile, 
  BusinessDataCategory, 
  OperationalConstraints 
} from '../../types';

interface AppShellModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: string;
  user?: { name: string; email: string } | null;
}

export const AppShellModal: React.FC<AppShellModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'overview',
  user
}) => {
  const [activeTab, setActiveTab] = useState<string>(initialTab);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isEvidenceOpen, setIsEvidenceOpen] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);

  // Application Data States (persisted in localStorage with initial fallback)
  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    const saved = localStorage.getItem('clearview_suppliers');
    return saved ? JSON.parse(saved) : initialSuppliers;
  });

  const [materials, setMaterials] = useState<MaterialInventoryItem[]>(() => {
    const saved = localStorage.getItem('clearview_materials');
    return saved ? JSON.parse(saved) : initialMaterials;
  });

  const [warehouses, setWarehouses] = useState<WarehouseLocationItem[]>(() => {
    const saved = localStorage.getItem('clearview_warehouses');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((w: WarehouseLocationItem, i: number) => ({
          ...w,
          totalReceivedTonnes: w.totalReceivedTonnes !== undefined ? w.totalReceivedTonnes : initialWarehouses[i]?.totalReceivedTonnes || Math.round(w.utilizedTonnes * 1.15 * 10) / 10
        }));
      } catch {
        return initialWarehouses;
      }
    }
    return initialWarehouses;
  });

  const [productionLines, setProductionLines] = useState<ProductionLineItem[]>(() => {
    const saved = localStorage.getItem('clearview_lines');
    return saved ? JSON.parse(saved) : initialProductionLines;
  });

  const [customerOrders, setCustomerOrders] = useState<CustomerOrderItem[]>(() => {
    const saved = localStorage.getItem('clearview_orders');
    return saved ? JSON.parse(saved) : initialCustomerOrders;
  });

  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrderItem[]>(() => {
    const saved = localStorage.getItem('clearview_pos');
    return saved ? JSON.parse(saved) : initialPurchaseOrders;
  });

  const [financials, setFinancials] = useState<FinancialMetric>(() => {
    const saved = localStorage.getItem('clearview_financials');
    return saved ? JSON.parse(saved) : initialFinancialSummary;
  });

  const [uploadedFiles, setUploadedFiles] = useState<UploadedDataFile[]>(() => {
    const saved = localStorage.getItem('clearview_files');
    return saved ? JSON.parse(saved) : initialUploadedFiles;
  });

  const [decisions, setDecisions] = useState<DecisionRecord[]>(() => {
    const saved = localStorage.getItem('clearview_decisions');
    return saved ? JSON.parse(saved) : initialDecisions;
  });

  const [constraints, setConstraints] = useState<OperationalConstraints>(defaultConstraints);
  const [events] = useState(initialIntelligenceEvents);
  const [recommendation] = useState(primaryRecommendation);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('clearview_suppliers', JSON.stringify(suppliers));
      localStorage.setItem('clearview_materials', JSON.stringify(materials));
      localStorage.setItem('clearview_warehouses', JSON.stringify(warehouses));
      localStorage.setItem('clearview_lines', JSON.stringify(productionLines));
      localStorage.setItem('clearview_orders', JSON.stringify(customerOrders));
      localStorage.setItem('clearview_pos', JSON.stringify(purchaseOrders));
      localStorage.setItem('clearview_financials', JSON.stringify(financials));
      localStorage.setItem('clearview_files', JSON.stringify(uploadedFiles));
      localStorage.setItem('clearview_decisions', JSON.stringify(decisions));
    } catch {
      // Storage error ignore
    }
  }, [suppliers, materials, warehouses, productionLines, customerOrders, purchaseOrders, financials, uploadedFiles, decisions]);

  // Connect uploaded data into ClearView modules
  const handleImportData = (cat: BusinessDataCategory, entities: any[], fileMeta: UploadedDataFile) => {
    if (cat === 'Suppliers') {
      setSuppliers(prev => {
        const updated = [...prev];
        entities.forEach((newSup: Supplier) => {
          const idx = updated.findIndex(s => s.name.toLowerCase() === newSup.name.toLowerCase() || s.id === newSup.id);
          if (idx >= 0) {
            updated[idx] = { ...updated[idx], ...newSup };
          } else {
            updated.unshift(newSup);
          }
        });
        return updated;
      });
    } else if (cat === 'Materials' || cat === 'Inventory') {
      setMaterials(prev => {
        const updated = [...prev];
        entities.forEach((newMat: MaterialInventoryItem) => {
          const idx = updated.findIndex(m => m.code.toLowerCase() === newMat.code.toLowerCase() || m.name.toLowerCase() === newMat.name.toLowerCase());
          if (idx >= 0) {
            updated[idx] = { ...updated[idx], ...newMat };
          } else {
            updated.unshift(newMat);
          }
        });
        return updated;
      });
    } else if (cat === 'Warehouse') {
      setWarehouses(prev => {
        const updated = [...prev];
        entities.forEach((newWh: WarehouseLocationItem) => {
          const idx = updated.findIndex(w => w.name.toLowerCase() === newWh.name.toLowerCase());
          if (idx >= 0) {
            updated[idx] = { ...updated[idx], ...newWh };
          } else {
            updated.unshift(newWh);
          }
        });
        return updated;
      });
    } else if (cat === 'Production') {
      setProductionLines(prev => {
        const updated = [...prev];
        entities.forEach((newLine: ProductionLineItem) => {
          const idx = updated.findIndex(l => l.name.toLowerCase() === newLine.name.toLowerCase());
          if (idx >= 0) {
            updated[idx] = { ...updated[idx], ...newLine };
          } else {
            updated.unshift(newLine);
          }
        });
        return updated;
      });
    } else if (cat === 'Customer Orders') {
      setCustomerOrders(prev => {
        const updated = [...prev];
        entities.forEach((newOrd: CustomerOrderItem) => {
          const idx = updated.findIndex(o => o.orderId.toLowerCase() === newOrd.orderId.toLowerCase());
          if (idx >= 0) {
            updated[idx] = { ...updated[idx], ...newOrd };
          } else {
            updated.unshift(newOrd);
          }
        });
        return updated;
      });
    } else if (cat === 'Purchase Orders') {
      setPurchaseOrders(prev => {
        const updated = [...prev];
        entities.forEach((newPo: PurchaseOrderItem) => {
          const idx = updated.findIndex(p => p.poNumber.toLowerCase() === newPo.poNumber.toLowerCase());
          if (idx >= 0) {
            updated[idx] = { ...updated[idx], ...newPo };
          } else {
            updated.unshift(newPo);
          }
        });
        return updated;
      });
    }

    // Add dataset record to Dataset Management table
    setUploadedFiles(prev => [fileMeta, ...prev]);
  };

  const handleDeleteFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const handleRecordDecision = (newDecision: DecisionRecord) => {
    setDecisions(prev => [newDecision, ...prev]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#F6F0E9] flex flex-col overflow-hidden animate-fadeIn">
      
      {/* Top Demo Banner & Return to Landing Button */}
      <div className="bg-[#ECE2D2] border-b border-[#DFD5C6] px-4 py-2 flex items-center justify-between text-xs text-[#685C54]">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#611609] animate-pulse" />
          <span className="font-semibold text-[#110300]">ClearView Operational Runtime</span>
          <span className="text-[#685C54]">· Enterprise Decision Intelligence (Connected Excel Ingestion Active)</span>
        </div>

        <button
          onClick={onClose}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-btn bg-white hover:bg-[#F6F0E9] text-[#110300] border border-[#DFD5C6] text-xs font-semibold transition-colors focus-ring cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Exit Workspace</span>
        </button>
      </div>

      {/* Main App Container */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* Left Navigation Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={(tab) => setActiveTab(tab)}
          isCollapsed={isSidebarCollapsed}
          setIsCollapsed={setIsSidebarCollapsed}
        />

        {/* Center Main Stage */}
        <div className="flex-1 flex flex-col overflow-hidden bg-[#F6F0E9]">
          
          {/* Top Bar */}
          <Topbar
            activeTab={activeTab}
            user={user}
            onToggleEvidence={() => setIsEvidenceOpen(!isEvidenceOpen)}
            isEvidenceOpen={isEvidenceOpen}
          />

          {/* Scrollable Main View Area */}
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            
            {/* 1. DASHBOARD */}
            {activeTab === 'overview' && (
              <DashboardOverview
                onOpenEvidence={() => setIsEvidenceOpen(true)}
                onNavigateTab={(tab) => setActiveTab(tab)}
              />
            )}

            {/* 2. OPERATIONS: SUPPLY CHAIN */}
            {activeTab === 'ops-supply-chain' && (
              <SupplyChainView
                suppliers={suppliers}
                onNavigateToUpload={() => setActiveTab('data-management')}
              />
            )}

            {/* 2. OPERATIONS: WAREHOUSE */}
            {activeTab === 'ops-warehouse' && (
              <WarehouseView
                warehouses={warehouses}
                onUpdateWarehouses={(updated) => setWarehouses(updated)}
                onAddUploadedFile={(fileMeta) => setUploadedFiles(prev => [fileMeta, ...prev])}
                onNavigateToUpload={() => setActiveTab('data-management')}
              />
            )}

            {/* 2. OPERATIONS: MATERIALS & INVENTORY */}
            {activeTab === 'ops-materials' && (
              <MaterialsInventoryView
                materials={materials}
                onNavigateToUpload={() => setActiveTab('data-management')}
                onNavigateTab={(tab) => setActiveTab(tab)}
              />
            )}

            {/* 2. OPERATIONS: PRODUCTION & ORDERS */}
            {activeTab === 'ops-production' && (
              <ProductionOrdersView
                productionLines={productionLines}
                customerOrders={customerOrders}
                purchaseOrders={purchaseOrders}
                onNavigateToUpload={() => setActiveTab('data-management')}
                onNavigateTab={(tab) => setActiveTab(tab)}
              />
            )}

            {/* 3. DATA MANAGEMENT (MAIN SECTION) */}
            {activeTab === 'data-management' && (
              <DataManagementView
                files={uploadedFiles}
                onImportData={handleImportData}
                onDeleteFile={handleDeleteFile}
              />
            )}

            {/* 4. DISRUPTION INTELLIGENCE */}
            {activeTab === 'intelligence' && (
              <IntelligenceView
                events={events}
                onNavigateTab={(tab) => setActiveTab(tab)}
              />
            )}

            {/* 5. DECISIONS & RECOMMENDATIONS */}
            {activeTab === 'impact-recommendations' && (
              <ImpactRecommendationsView
                recommendation={recommendation}
                onRecordDecision={handleRecordDecision}
                onNavigateTab={(tab) => setActiveTab(tab)}
              />
            )}

            {/* DECISION HISTORY (Accessible from recommendations or nav) */}
            {activeTab === 'decision-history' && (
              <DecisionHistoryView
                decisions={decisions}
                onNavigateTab={(tab) => setActiveTab(tab)}
              />
            )}

            {/* 6. REPORTS & FINANCE */}
            {activeTab === 'reports-finance' && (
              <ReportsFinanceView
                financials={financials}
                constraints={constraints}
                onNavigateToUpload={() => setActiveTab('data-management')}
                onNavigateTab={(tab) => setActiveTab(tab)}
              />
            )}

            {/* SETTINGS (Gear Icon at bottom) */}
            {activeTab === 'privacy-settings' && (
              <PrivacySettingsView
                constraints={constraints}
                onSaveConstraints={(updated) => setConstraints(updated)}
              />
            )}

          </main>

        </div>

        {/* Right-Hand Evidence Drawer */}
        <EvidenceDrawer
          isOpen={isEvidenceOpen}
          onClose={() => setIsEvidenceOpen(false)}
        />

      </div>

      {/* ClearView Assistant — floating launcher, available on every tab */}
      <AssistantFab
        isOpen={isAssistantOpen}
        onOpen={() => setIsAssistantOpen(true)}
      />

      {/* ClearView Assistant — right-hand drawer, available on every tab */}
      <AssistantDrawer
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
      />

    </div>
  );
};
