import React from 'react';
import { HeartHandshake, Globe, ExternalLink, ArrowRight, TrendingUp, ShieldCheck } from 'lucide-react';
import { CardCorners } from './BackgroundGrid';

interface CharityImpactProps {
  totalDonated: number;
  onBack: () => void;
}

export default function CharityImpact({ totalDonated, onBack }: CharityImpactProps) {
  const partners = [
    { id: 1, name: 'Akshaya Patra', category: 'Food Security', amount: 8450 },
    { id: 2, name: 'Goonj', category: 'Rural Development', amount: 6200 },
    { id: 3, name: 'Teach For India', category: 'Education', amount: 5900 },
    { id: 4, name: 'WWF India', category: 'Environment', amount: 4000 },
  ];

  return (
    <div className="flex-1 overflow-y-auto no-scrollbar pb-24 relative z-10 px-5 pt-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <HeartHandshake className="w-6 h-6 text-brand-orange" />
          <h1 className="font-sans font-black text-2xl tracking-tighter text-black">
            Charity Impact<span className="text-brand-orange">.</span>
          </h1>
        </div>
        <p className="font-sans text-xs text-black/60 max-w-[280px]">
          Every forfeited pact turns failure into positive social impact. See where the community's funds go.
        </p>
      </div>

      {/* Main Stats Card */}
      <div className="duo-card p-6 relative bg-gradient-to-br from-brand-orange/10 to-transparent border-brand-orange/20 overflow-hidden mb-8">
        <CardCorners color="border-brand-orange/30" />
        <div className="absolute top-0 right-0 p-6 opacity-10">
          <Globe className="w-32 h-32 text-brand-orange animate-pulse" />
        </div>
        
        <div className="relative z-10">
          <span className="font-mono text-[10px] text-brand-orange uppercase tracking-widest font-bold block mb-2">
            TOTAL COMMUNITY DONATION
          </span>
          <div className="flex items-baseline gap-1 mb-2">
            <span className="font-sans font-bold text-4xl text-black tracking-tighter">
              ₹{totalDonated.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-4">
            <span className="bg-brand-orange text-[#fff] text-[9px] font-bold px-2 py-1 rounded-sm uppercase tracking-wider flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> +12% THIS MONTH
            </span>
            <span className="font-mono text-[9px] text-black/50 font-bold flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> VERIFIED 80G
            </span>
          </div>
        </div>
      </div>

      {/* Partner Organizations */}
      <div>
        <h3 className="font-mono text-[10px] text-black/50 font-bold uppercase tracking-widest mb-4">
          Partner Organizations
        </h3>
        <div className="space-y-3">
          {partners.map((partner) => (
            <div key={partner.id} className="duo-card p-4 relative group hover:bg-black/5 transition-all cursor-pointer">
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="font-sans font-bold text-sm text-black mb-0.5 group-hover:text-brand-orange transition-colors">
                    {partner.name}
                  </h4>
                  <span className="font-mono text-[9px] text-black/40 font-bold uppercase tracking-wider">
                    {partner.category}
                  </span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="font-mono text-xs font-bold text-emerald-600">
                    ₹{partner.amount.toLocaleString()}
                  </span>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity mt-1">
                    <span className="font-mono text-[8px] text-brand-orange font-bold">VIEW IMPACT</span>
                    <ExternalLink className="w-3 h-3 text-brand-orange" />
                  </div>
                </div>
              </div>
              {/* Progress bar visualizer */}
              <div className="w-full h-1.5 bg-black/5 rounded-full overflow-hidden mt-3">
                <div 
                  className="h-full bg-brand-orange/60"
                  style={{ width: `${(partner.amount / totalDonated) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Footer Info */}
      <div className="mt-8 p-4 bg-black/5 rounded-xl border border-black/10 text-center">
        <p className="font-sans text-[10px] text-black/50 leading-relaxed">
          100% of forfeited pact funds are routed directly to our verified NGO partners. 
          Pakka does not take any commission on failed pacts.
        </p>
      </div>
    </div>
  );
}
