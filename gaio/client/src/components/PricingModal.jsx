import React from 'react';
import { Check, X } from 'lucide-react';
import { TIERS } from '../constants/tiers';

const PricingModal = ({ isOpen, onClose, currentTierId, onUpgrade }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-6 border-b flex justify-between items-center bg-gray-50">
           <div>
               <h2 className="text-2xl font-bold text-gray-800">Upgrade your Plan</h2>
               <p className="text-gray-500 text-sm">Unlock more boards, storage, and features.</p>
           </div>
           <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full text-gray-500">
             <X size={24} />
           </button>
        </div>

        <div className="p-6 overflow-y-auto bg-gray-50">
            <div className="grid md:grid-cols-3 gap-6">
                {/* Free Tier */}
                <TierCard 
                    tier={TIERS.FREE} 
                    currentTierId={currentTierId} 
                    features={[
                        "3 Boards Limit",
                        "50 MB Storage",
                        "1 MB Max Upload",
                        "PNG Export (Low Res)",
                        "No History"
                    ]}
                    onUpgrade={onUpgrade}
                />
                 {/* Pro Tier */}
                 <TierCard 
                    tier={TIERS.PRO} 
                    currentTierId={currentTierId} 
                    isPopular
                    features={[
                        "Unlimited Boards",
                        "2 GB Storage",
                        "10 MB Max Upload",
                        "PDF, SVG, PNG HD",
                        "30 Days History"
                    ]}
                    onUpgrade={onUpgrade}
                />
                 {/* Team Tier */}
                 <TierCard 
                    tier={TIERS.TEAM} 
                    currentTierId={currentTierId} 
                    features={[
                        "Unlimited Boards",
                        "10 GB Storage",
                        "25 MB Max Upload",
                        "All Formats + JSON Backup",
                        "Unlimited History"
                    ]}
                    onUpgrade={onUpgrade}
                />
            </div>
        </div>
      </div>
    </div>
  );
};

const TierCard = ({ tier, currentTierId, features, isPopular, onUpgrade }) => {
    const isCurrent = currentTierId === tier.id;
    const isFree = tier.id === 'free';
    
    return (
        <div className={`relative bg-white rounded-xl p-6 border-2 flex flex-col ${isPopular ? 'border-blue-500 shadow-xl scale-105 z-10' : 'border-gray-200'}`}>
            {isPopular && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-blue-500 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                    Most Popular
                </div>
            )}
            
            <div className="mb-6 text-center">
                <h3 className="text-lg font-bold text-gray-700 uppercase tracking-wider">{tier.name}</h3>
                <div className="mt-2 flex items-baseline justify-center gap-1">
                    <span className="text-3xl font-extrabold text-gray-900">
                        {tier.price === 0 ? 'Free' : `R$ ${(tier.price / 100).toFixed(2).replace('.', ',')}`}
                    </span>
                    {tier.price > 0 && <span className="text-sm text-gray-500">/mo</span>}
                </div>
            </div>

            <ul className="flex-1 space-y-3 mb-8">
                {features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-gray-600">
                        <Check size={16} className="text-green-500 mt-0.5 shrink-0" />
                        <span>{feature}</span>
                    </li>
                ))}
            </ul>

            <button
                disabled={isCurrent}
                onClick={() => !isCurrent && onUpgrade(tier.id)}
                className={`w-full py-2.5 rounded-lg font-semibold transition-colors ${
                    isCurrent 
                        ? 'bg-gray-100 text-gray-400 cursor-default'
                        : isPopular 
                            ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md'
                            : 'bg-white border-2 border-blue-600 text-blue-600 hover:bg-blue-50'
                }`}
            >
                {isCurrent ? 'Current Plan' : (isFree ? 'Downgrade' : 'Upgrade')}
            </button>
        </div>
    );
}

export default PricingModal;

