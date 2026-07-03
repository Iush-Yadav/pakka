import React from 'react';
import { ShieldCheck, ArrowRight, RefreshCw, Layers } from 'lucide-react';
import { CardCorners } from './BackgroundGrid';

interface StakeLockedProps {
  amount: number;
  onGoToDashboard: () => void;
}

export default function StakeLocked({ amount, onGoToDashboard }: StakeLockedProps) {
  // Generate mock technical IDs
  const txId = `TXN_PX_${Math.floor(1000 + Math.random() * 9000)}`;
  const timeStr = new Date().toUTCString().slice(17, 25) + " UTC";

  return (
    <div className="flex-1 overflow-y-auto no-scrollbar pb-24 relative z-10 px-5 pt-4">
      
      {/* Title Header Block */}
      <div className="mb-4">
        <span className="font-mono text-[9px] text-brand-orange uppercase tracking-[0.2em] font-extrabold">
          SYSTEM_EVENT
        </span>
        <h2 className="font-sans font-black text-2xl text-black tracking-tight leading-none">
          STAKE_LOCKED_V1.0
        </h2>
      </div>

      {/* Cyberpunk WebGL Canvas visual placeholder matching screen */}
      <div className="w-full aspect-[4/3] bg-black rounded-3xl relative border-[3px] border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden mb-6 flex flex-col justify-between p-4">
        
        {/* Animated matrix dots blueprint grid in green or red */}
        <div className="absolute inset-0 blueprint-grid opacity-25 bg-[#00E5FF]/10" />

        {/* 3D abstract geometric wireframes with glowing vector brackets */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-32 h-32 border-4 border-[#B4FF39] rounded-2xl transform rotate-45 animate-spin shadow-[0_0_30px_rgba(180,255,57,0.3)]" style={{ animationDuration: '4s' }} />
          <div className="w-20 h-20 border-4 border-[#FF90E8] rounded-full absolute transform -rotate-12 animate-pulse shadow-[0_0_30px_rgba(255,144,232,0.4)]" />
          <ShieldCheck className="w-12 h-12 text-[#fff] animate-bounce absolute drop-shadow-2xl" />
        </div>

        {/* Floating tech readouts overlay */}
        <div className="font-mono text-[10px] font-bold text-[#B4FF39] uppercase tracking-widest flex justify-between z-10 select-none bg-black/50 p-2 rounded-lg border border-[#B4FF39]/30">
          <span>ESCROW_LOCKED // 100%</span>
          <span>SYS_READY</span>
        </div>

        {/* Technical Frame stats in bottom left corner matching mockup */}
        <div className="font-mono text-[8px] text-[#00E5FF] leading-relaxed z-10 select-none text-left bg-black/50 inline-block self-start p-2 rounded-lg mt-auto border border-[#00E5FF]/30">
          <p>VERIFICATION_PROTOCOL: ONLINE</p>
          <p>STAKE: SECURED</p>
        </div>
      </div>

      {/* Invoice Receipt Detail Panel */}
      <div className="duo-card p-6 relative mb-8">
        <CardCorners color="border-brand-orange/30" />

        {/* Header with red indicator tick bubble */}
        <div className="flex justify-between items-center pb-4 border-b border-black/[0.04] mb-5">
          <span className="font-mono text-[10px] text-black/50 uppercase tracking-widest font-extrabold">
            TRANSACTION_RECEIPT
          </span>
          <div className="w-6 h-6 rounded-full bg-brand-orange text-[#fff] flex items-center justify-center">
            <ShieldCheck className="w-4 h-4 text-[#fff]" />
          </div>
        </div>

        {/* Total amount */}
        <h3 className="font-sans font-black text-5xl text-black tracking-tighter mb-1 tabular-nums text-left">
          ₹{amount}
        </h3>
        <p className="font-sans text-xs text-black/50 text-left font-medium mb-6">
          Commitment Deposit Confirmed
        </p>

        {/* Receipt sub table */}
        <div className="space-y-3.5 font-mono text-[10px] text-black/50 uppercase border-t border-black/[0.04] pt-4">
          
          <div className="flex justify-between items-baseline">
            <span className="text-black/40">TXN_ID:</span>
            <span className="bg-black/5 px-2 py-0.5 rounded text-black font-semibold tracking-wider font-mono text-[9px]">
              {txId}
            </span>
          </div>

          <div className="flex justify-between items-baseline">
            <span className="text-black/40">TIMESTAMP:</span>
            <span className="font-semibold text-black tracking-wider">
              {timeStr}
            </span>
          </div>

        </div>
      </div>

      {/* Confirm release action button */}
      <button
        onClick={onGoToDashboard}
        className="w-full py-4 duo-btn flex items-center justify-center gap-2 font-bold uppercase tracking-wider"
      >
        GO TO DASHBOARD <ArrowRight className="w-4 h-4" />
      </button>

    </div>
  );
}
