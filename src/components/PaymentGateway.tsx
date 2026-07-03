import React, { useState } from 'react';
import { ArrowLeft, Smartphone, CreditCard, ShieldCheck, Loader2, CheckCircle2 } from 'lucide-react';

interface PaymentGatewayProps {
  amount: number;
  onBack: () => void;
  onSuccess: () => void;
}

export default function PaymentGateway({ amount, onBack, onSuccess }: PaymentGatewayProps) {
  const [method, setMethod] = useState<'upi' | 'card'>('upi');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handlePay = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);
      setTimeout(() => {
        onSuccess();
      }, 1000);
    }, 2500);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 relative z-20">
      {/* Header */}
      <header className="px-5 pt-7 pb-4 bg-white/95 backdrop-blur-md border-b-2 border-black/10 flex items-center gap-3">
        <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-black/5 active:scale-95 transition-all">
          <ArrowLeft className="w-5 h-5 text-black" />
        </button>
        <h1 className="font-sans font-bold text-lg text-black">Deposit to Escrow</h1>
      </header>

      <div className="flex-1 overflow-y-auto px-5 py-6">
        {/* Amount Box */}
        <div className="duo-card p-8 mb-6 text-center bg-[#B4FF39] border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-20 transform rotate-12">
            <ShieldCheck className="w-24 h-24 text-black" />
          </div>
          <span className="font-mono text-xs text-black/70 uppercase tracking-widest font-bold block mb-2 relative z-10">Escrow Deposit</span>
          <div className="font-sans font-black text-6xl text-black relative z-10 tracking-tighter">₹{amount}</div>
          <div className="flex items-center justify-center gap-1.5 mt-4 text-black bg-white border-2 border-black py-2 px-4 rounded-full inline-flex mx-auto relative z-10 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <ShieldCheck className="w-4 h-4" />
            <span className="font-sans text-[10px] font-bold uppercase tracking-wider">100% SECURE ESCROW</span>
          </div>
        </div>

        {/* Payment Methods */}
        <h3 className="font-mono text-[10px] text-black/50 font-bold uppercase tracking-widest mb-3 px-1">
          Select Payment Method
        </h3>
        
        <div className="space-y-3 mb-8">
          <div 
            onClick={() => setMethod('upi')}
            className={`duo-card p-4 cursor-pointer flex items-center justify-between transition-all ${method === 'upi' ? 'border-brand-orange border-l-4 border-l-brand-orange bg-brand-orange/5' : 'hover:bg-black/5'}`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${method === 'upi' ? 'bg-brand-orange text-[#fff]' : 'bg-black/5 text-black/60'}`}>
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-sans font-bold text-sm text-black">UPI Apps</h4>
                <p className="font-mono text-[9px] text-black/40 mt-0.5 uppercase tracking-wider">GPay, PhonePe, Paytm</p>
              </div>
            </div>
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${method === 'upi' ? 'border-brand-orange bg-brand-orange' : 'border-black/20'}`}>
              {method === 'upi' && <div className="w-2 h-2 bg-white rounded-full" />}
            </div>
          </div>

          <div 
            onClick={() => setMethod('card')}
            className={`duo-card p-4 cursor-pointer flex items-center justify-between transition-all ${method === 'card' ? 'border-brand-orange border-l-4 border-l-brand-orange bg-brand-orange/5' : 'hover:bg-black/5'}`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${method === 'card' ? 'bg-brand-orange text-[#fff]' : 'bg-black/5 text-black/60'}`}>
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-sans font-bold text-sm text-black">Credit / Debit Card</h4>
                <p className="font-mono text-[9px] text-black/40 mt-0.5 uppercase tracking-wider">Visa, Mastercard, RuPay</p>
              </div>
            </div>
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${method === 'card' ? 'border-brand-orange bg-brand-orange' : 'border-black/20'}`}>
              {method === 'card' && <div className="w-2 h-2 bg-white rounded-full" />}
            </div>
          </div>
        </div>

      </div>

      {/* Footer Action */}
      <div className="px-5 pb-8 pt-4 bg-white border-t-2 border-black/10">
        <button
          onClick={handlePay}
          disabled={isProcessing || isSuccess}
          className="w-full py-4 duo-btn flex items-center justify-center gap-2 font-bold uppercase tracking-wider disabled:opacity-70"
        >
          {isProcessing ? (
            <><Loader2 className="w-5 h-5 animate-spin" /> PROCESSING...</>
          ) : isSuccess ? (
            <><CheckCircle2 className="w-5 h-5" /> PAYMENT SUCCESSFUL</>
          ) : (
            <>PAY ₹{amount} NOW</>
          )}
        </button>
        <p className="text-center font-mono text-[9px] text-black/40 mt-3 uppercase tracking-widest">
          Secured by Pakka Protocol
        </p>
      </div>
    </div>
  );
}
