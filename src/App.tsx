import React, { useState, useEffect } from 'react';
import { LanguageProvider } from './hooks/useLanguage';
import { AppShellModal } from './components/AppShellPreview/AppShellModal';
import { OnboardingFlow, BusinessProfileData } from './components/Onboarding/OnboardingFlow';
import { LoggedInUser } from './components/Auth/LoginPage';
import { onboardingApi } from './services/onboardingApi';
import { getActiveWorkspaceId } from './services/workspaceApi';

export const AppContent: React.FC = () => {
  // Navigation states: 'onboarding' (The complete 5-page entry experience), 'workspace' (active ClearView workspace)
  const [view, setView] = useState<'onboarding' | 'workspace'>('onboarding');
  const [user, setUser] = useState<LoggedInUser | null>(null);
  const [isWorkspaceOpen, setIsWorkspaceOpen] = useState(false);
  const [workspaceTab, setWorkspaceTab] = useState('overview');
  const [businessProfile, setBusinessProfile] = useState<BusinessProfileData | null>(null);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('clearview_user');
      if (savedUser) setUser(JSON.parse(savedUser));
      const savedProfile = localStorage.getItem('clearview_business_profile');
      if (savedProfile) {
        setBusinessProfile(JSON.parse(savedProfile));
      }
    } catch { /* ignore */ }

    // Restore saved business information from PostgreSQL (the source of truth).
    const workspaceId = getActiveWorkspaceId();
    if (!workspaceId) return;

    onboardingApi
      .get(workspaceId)
      .then(({ data }) => {
        let stagedDatasets: BusinessProfileData['uploadedDatasets'] = [];
        try {
          const cached = localStorage.getItem('clearview_business_profile');
          stagedDatasets = cached ? JSON.parse(cached).uploadedDatasets ?? [] : [];
        } catch { /* ignore */ }

        const profile = data.business_profile;
        const hydrated: BusinessProfileData = {
          businessName: profile.business_name,
          businessType: profile.business_type ?? '',
          manufacturingCategory:
            profile.manufacturing_category ?? profile.manufacturing_sector ?? '',
          manufacturingSubtype: profile.manufacturing_subtype ?? '',
          businessLocation: profile.business_location ?? '',
          website: profile.website ?? '',
          productsManufactured: profile.products_manufactured ?? '',
          numFacilities: profile.manufacturing_facilities ?? 0,
          businessSize:
            profile.company_size === 'Small' || profile.company_size === 'Large'
              ? profile.company_size
              : 'Medium',
          numProductionLines: profile.production_lines ?? 0,
          numSuppliers: profile.number_of_suppliers ?? 0,
          majorRawMaterials: profile.major_raw_materials ?? '',
          manufacturingProcess: profile.manufacturing_process ?? '',
          uploadedDatasets: stagedDatasets,
        };
        setBusinessProfile(hydrated);
        localStorage.setItem('clearview_business_profile', JSON.stringify(hydrated));
      })
      .catch(() => {
        /* Backend unreachable: keep the local copy and do not block the UI. */
      });
  }, []);

  const openWorkspace = (tab = 'overview') => {
    setWorkspaceTab(tab);
    setIsWorkspaceOpen(true);
  };

  const handleCompleteOnboarding = (profile: BusinessProfileData) => {
    setBusinessProfile(profile);

    const orgDomain = profile.website 
      ? profile.website.replace(/^https?:\/\//i, '').replace(/^www\./i, '').split('/')[0]
      : `${profile.businessName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'company'}.com`;

    const activeUser: LoggedInUser = {
      name: profile.businessName || 'Operations Manager',
      email: `operations@${orgDomain}`,
      organization: profile.businessName || 'Manufacturing Enterprise',
      loggedInAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setUser(activeUser);

    try {
      localStorage.setItem('clearview_business_profile', JSON.stringify(profile));
      localStorage.setItem('clearview_user', JSON.stringify(activeUser));

      // Only datasets confirmed by a real ingestion module may reach the
      // dashboard's stored records. Phase 2 stages uploads without importing
      // them, so staged files are deliberately not treated as inventory data.
      const ingestedDatasets = (profile.uploadedDatasets || []).filter(
        (dataset) => dataset.status === 'Imported & Stored'
      );

      if (ingestedDatasets.length > 0) {
        // Warehouse datasets
        const whDatasets = ingestedDatasets.filter(d => d.datasetType === 'Warehouse & Storage Information');
        if (whDatasets.length > 0) {
          const currentWarehouses = JSON.parse(localStorage.getItem('clearview_warehouses') || '[]');
          whDatasets.forEach(ds => {
            ds.mappedRows.forEach((r, idx) => {
              const name = String(r.name || `Silo ${idx + 1}`);
              const cap = Number(r.capacityTonnes) || 50;
              const util = Number(r.utilizedTonnes) || 30;
              const existingIdx = currentWarehouses.findIndex((w: any) => w.name.toLowerCase() === name.toLowerCase());
              const updatedWh = {
                id: `wh_${name.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
                name,
                zone: r.zone || 'Zone B',
                address: 'Central Complex, Cuttack',
                capacityTonnes: cap,
                utilizedTonnes: util,
                totalReceivedTonnes: Math.round(util * 1.15 * 10) / 10,
                utilizationPercent: cap > 0 ? Math.round((util / cap) * 100) : 0,
                temperatureControlled: true,
                activeBatches: 4,
                status: (util / cap <= 0.3 ? 'low-stock' : util / cap <= 0.7 ? 'medium-stock' : 'high-stock')
              };
              if (existingIdx >= 0) {
                currentWarehouses[existingIdx] = updatedWh;
              } else {
                currentWarehouses.push(updatedWh);
              }
            });
          });
          localStorage.setItem('clearview_warehouses', JSON.stringify(currentWarehouses));
        }

        // Supplier datasets
        const suppDatasets = ingestedDatasets.filter(d => d.datasetType === 'Supplier Information' || (d.datasetType as string) === 'Supplier Data');
        if (suppDatasets.length > 0) {
          const currentSuppliers = JSON.parse(localStorage.getItem('clearview_suppliers') || '[]');
          suppDatasets.forEach(ds => {
            ds.mappedRows.forEach((r) => {
              if (r.name) {
                const existingIdx = currentSuppliers.findIndex((s: any) => s.name.toLowerCase() === r.name.toLowerCase());
                const updatedSup = {
                  id: r.id || `sup_${Date.now()}`,
                  name: r.name,
                  location: r.location || 'Odisha Hub',
                  leadTimeDays: Number(r.leadTimeDays) || 4,
                  reliabilityScore: Number(r.reliabilityScore) || 95,
                  status: 'active',
                  materialsSupplied: ['HDPE 500 Virgin', 'PP Granules'],
                  contactEmail: r.contactEmail || 'orders@vendor.in',
                  paymentTerms: 'Net 30'
                };
                if (existingIdx >= 0) {
                  currentSuppliers[existingIdx] = updatedSup;
                } else {
                  currentSuppliers.push(updatedSup);
                }
              }
            });
          });
          localStorage.setItem('clearview_suppliers', JSON.stringify(currentSuppliers));
        }

        // Inventory datasets
        const matDatasets = ingestedDatasets.filter(d => d.datasetType === 'Raw Materials & Inventory' || (d.datasetType as string) === 'Raw Materials and Inventory');
        if (matDatasets.length > 0) {
          const currentMaterials = JSON.parse(localStorage.getItem('clearview_materials') || '[]');
          matDatasets.forEach(ds => {
            ds.mappedRows.forEach((r) => {
              if (r.name || r.code) {
                const code = r.code || `RM-${Date.now()}`;
                const existingIdx = currentMaterials.findIndex((m: any) => m.code.toLowerCase() === code.toLowerCase());
                const updatedMat = {
                  id: `mat_${code.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
                  code,
                  name: r.name || 'Polymer Resin',
                  category: 'Thermoplastics',
                  usableStock: Number(r.usableStock) || 10,
                  reservedStock: 1.0,
                  blockedStock: 0.0,
                  safetyStock: Number(r.safetyStock) || 2.0,
                  dailyBurnRate: Number(r.dailyBurnRate) || 0.5,
                  daysOfCover: 20,
                  unit: r.unit || 'Tonnes',
                  statusType: 'healthy',
                  primarySupplierId: 'sup_y',
                  lineAssigned: 'Extrusion Line 2',
                  lastAudited: 'Today'
                };
                if (existingIdx >= 0) {
                  currentMaterials[existingIdx] = updatedMat;
                } else {
                  currentMaterials.push(updatedMat);
                }
              }
            });
          });
          localStorage.setItem('clearview_materials', JSON.stringify(currentMaterials));
        }
      }
    } catch { /* ignore */ }

    // Direct redirection into the ClearView workspace
    openWorkspace('overview');
  };

  return (
    <>
      {/* 
        NEW ENTRY EXPERIENCE (PART 1 & PART 2 & PART 3 & PART 4):
        Page 1: Let's understand your business.
        Page 2: Tell us about your business.
        Page 3: About your operations.
        Page 4: Connect your operational data (Single Unified Container).
        Page 5: Review your business profile.
      */}
      <OnboardingFlow 
        onComplete={handleCompleteOnboarding}
        onExitToHome={() => {
          localStorage.removeItem('clearview_onboarding_page');
          window.location.reload();
        }}
      />

      {/* Main ClearView Workspace Modal (Preserves all operations, warehouse, data management, intelligence, decisions) */}
      <AppShellModal
        isOpen={isWorkspaceOpen}
        onClose={() => setIsWorkspaceOpen(false)}
        initialTab={workspaceTab}
        user={user}
      />
    </>
  );
};

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}
