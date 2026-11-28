import React from 'react';

export const TrustValue: React.FC = () => {
  const pillars = [
    {
      num: '01',
      title: 'Unified Intelligence',
      description: 'Bring business data together into one clear operational view.'
    },
    {
      num: '02',
      title: 'Predictive Insights',
      description: 'Identify future trends and anticipate business requirements.'
    },
    {
      num: '03',
      title: 'AI Decision Support',
      description: 'Convert complex information into understandable recommendations.'
    },
    {
      num: '04',
      title: 'Operational Clarity',
      description: 'Connect financial performance, inventory, projects, and business activity.'
    }
  ];

  return (
    <section className="py-20 md:py-24 bg-[#110300] text-[#F6F0E9] border-y border-[#8C7F76]/30">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="max-w-2xl mb-14">
          <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[#ECE2D2]">
            VALUE ARCHITECTURE
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#F6F0E9] tracking-tight mt-2 leading-tight">
            Everything Your Business Needs to Move Forward.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {pillars.map((pillar) => (
            <div
              key={pillar.num}
              className="pt-5 border-t-2 border-[#ECE2D2]/25 hover:border-[#ECE2D2] transition-colors group"
            >
              <span className="text-xs font-mono font-semibold text-[#8C7F76] group-hover:text-[#ECE2D2] transition-colors">
                {pillar.num}
              </span>
              <h3 className="text-lg font-bold text-[#F6F0E9] mt-2">
                {pillar.title}
              </h3>
              <p className="text-sm text-[#ECE2D2]/80 mt-2 leading-relaxed">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
