import React from 'react';
import { Building2, ClipboardList, Factory, MapPin, Package, Truck, User } from 'lucide-react';
import { BusinessProfile } from '../types';

interface BusinessProfilePanelProps {
  profile: BusinessProfile;
}

const Row: React.FC<{ icon: React.ElementType; label: string; value?: string }> = ({
  icon: Icon,
  label,
  value,
}) => (
  <div className="flex items-start gap-2 py-1.5 border-b border-[#24324D]/50 last:border-0">
    <Icon className="w-3.5 h-3.5 text-[#7A8BA8] mt-0.5 shrink-0" />
    <div className="min-w-0">
      <div className="text-[10px] uppercase tracking-wider font-mono text-[#7A8BA8]">{label}</div>
      <div className={`text-[11px] leading-snug break-words ${value ? 'text-[#E6EDF7]' : 'text-[#526870] italic'}`}>
        {value || 'Not provided'}
      </div>
    </div>
  </div>
);

export const BusinessProfilePanel: React.FC<BusinessProfilePanelProps> = ({ profile }) => (
  <aside className="flex flex-col gap-3 min-h-0">
    <div className="bg-[#111A2E] border border-[#24324D] rounded-xl p-3.5">
      <div className="flex items-center gap-2 mb-2">
        <Building2 className="w-4 h-4 text-[#60A5FA]" />
        <h3 className="text-xs font-semibold text-[#E6EDF7]">Business context</h3>
      </div>
      <p className="text-[10px] text-[#7A8BA8] leading-relaxed mb-2">
        Answers are shaped by these onboarding details. Stored in this browser only.
      </p>
      <div>
        <Row icon={User} label="Contact" value={profile.userName} />
        <Row icon={Building2} label="Company" value={profile.companyName} />
        <Row icon={Factory} label="Manufactures" value={profile.productFocus} />
        <Row icon={ClipboardList} label="Sector" value={profile.sector} />
        <Row icon={MapPin} label="Location" value={profile.location} />
        <Row
          icon={Package}
          label="Raw materials"
          value={profile.rawMaterials?.length ? profile.rawMaterials.join(', ') : undefined}
        />
        <Row icon={Truck} label="Suppliers" value={profile.supplierCount} />
      </div>
    </div>

    <div className="bg-[#0B1220] border border-[#24324D] rounded-xl p-3.5">
      <span className="text-[10px] font-mono uppercase tracking-wider text-[#F59E0B]">
        Demo mode
      </span>
      <p className="text-[10px] text-[#7A8BA8] leading-relaxed mt-1.5">
        Responses are generated locally from your onboarding answers. No supplier directory, market
        feed, news source, inventory system or LLM is connected in this prototype.
      </p>
    </div>
  </aside>
);
