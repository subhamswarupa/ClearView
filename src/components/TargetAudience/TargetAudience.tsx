import React from 'react';
import { Factory, Briefcase, ShoppingCart, Cog, LineChart } from 'lucide-react';

export const TargetAudience: React.FC = () => {
  const audiences = [
    {
      title: 'Manufacturing SMEs',
      role: 'Packaging & Component Makers',
      icon: Factory,
      description: 'Affordable resource planning and inventory intelligence tailored to Indian manufacturing realities.'
    },
    {
      title: 'Business Owners & Directors',
      role: 'Executive Decision Makers',
      icon: Briefcase,
      description: 'A single conversational point of access to view operational risks, cash flow impact, and evidence-backed choices.'
    },
    {
      title: 'Procurement Teams',
      role: 'Sourcing & Supply Chain',
      icon: ShoppingCart,
      description: 'Supplier lead-time monitoring, landed quote normalization, alternative sourcing, and replenishment alerts.'
    },
    {
      title: 'Operations & Production Teams',
      role: 'Plant & Line Supervisors',
      icon: Cog,
      description: 'Material availability forecasts, line capacity balancing, and protection against sudden assembly stoppages.'
    },
    {
      title: 'Finance & Planning Teams',
      role: 'Working Capital Controllers',
      icon: LineChart,
      description: 'Budget utilization tracking, avoidance of locked-up overstock, and enforcement of minimum cash reserves.'
    }
  ];

  return (
    <section className="py-16 md:py-24 border-t border-[#DFD5C6] bg-[#F6F0E9]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs uppercase tracking-wider font-semibold text-[#611609] bg-[#FFFFFF] px-3 py-1 rounded-pill border border-[#DFD5C6]">
            Target Users & Roles
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#110300] mt-3 tracking-tight">
            Built for the people who run the business.
          </h2>
          <p className="text-sm sm:text-base text-[#685C54] mt-3">
            Designed for non-technical operators and experienced business heads alike, accessible via ordinary language and clear metrics.
          </p>
        </div>

        {/* 5 Audience Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {audiences.map((aud, index) => {
            const Icon = aud.icon;
            return (
              <div
                key={index}
                className="bg-[#ECE2D2] border border-[#DFD5C6] rounded-card p-5 flex flex-col justify-between hover:border-[#611609]/40 hover:-translate-y-1 transition-all duration-200 group"
              >
                <div>
                  <div className="w-10 h-10 rounded-lg bg-[#FFFFFF] border border-[#DFD5C6] flex items-center justify-center text-[#611609] mb-4 group-hover:scale-105 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>
                  
                  <span className="text-[11px] font-mono text-[#685C54] block">
                    {aud.role}
                  </span>
                  <h3 className="text-base font-bold text-[#110300] mt-1 group-hover:text-white transition-colors">
                    {aud.title}
                  </h3>
                  
                  <p className="text-xs text-[#685C54] mt-2.5 leading-relaxed">
                    {aud.description}
                  </p>
                </div>

                <div className="pt-3 mt-4 border-t border-[#DFD5C6]/60 text-[11px] text-[#685C54]">
                  Operational role
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
