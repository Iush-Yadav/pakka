import React, { useState } from 'react';
import { User, Shield, CreditCard, ChevronRight, Fingerprint, Lock, CheckCircle2, Save, Sparkles, LogOut, HeartHandshake, Calendar, Moon, Flame } from 'lucide-react';
import { CardCorners } from './BackgroundGrid';
import Mascot from './Mascot';
import { AppSettings } from '../types';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import ImageEditor from './ImageEditor';

interface SettingsProps {
  settings: AppSettings;
  onUpdateSettings: (updates: Partial<AppSettings>) => void;
  streakPoints: number;
  onNavigateToTab: (tab: string) => void;
}

export default function Settings({ settings, onUpdateSettings, streakPoints, onNavigateToTab }: SettingsProps) {
  const [phone, setPhone] = useState(settings.phone);
  const [upiId, setUpiId] = useState(settings.upiId);
  const [isSaved, setIsSaved] = useState(false);
  
  const [isEditingImage, setIsEditingImage] = useState(false);
  const [editImageUrl, setEditImageUrl] = useState<string | null>(null);

  const user = auth.currentUser;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings({ phone, upiId });
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
    }, 2000);
  };

  const handleToggleBiometrics = () => {
    onUpdateSettings({ biometricLock: !settings.biometricLock });
  };

  const handleToggleTheme = () => {
    onUpdateSettings({ isDarkMode: !settings.isDarkMode });
  };

  const handleTogglePro = () => {
    onUpdateSettings({ isPro: !settings.isPro });
  };
  
  const handleSignOut = () => {
    signOut(auth);
  };

  return (
    <div className="flex-1 overflow-y-auto no-scrollbar pb-24 relative px-5 pt-2">
      
      {/* Settings Title */}
      <div className="mt-4 mb-6">
        <span className="font-mono text-[9px] text-brand-orange uppercase tracking-[0.2em] font-semibold">
          SYSTEM_CONFIG
        </span>
        <h2 className="font-sans font-black text-3xl text-black tracking-tight leading-none mt-1">
          Settings
        </h2>
      </div>

      {/* Section 1: Account Intel */}
      <div className="mb-6">
        <h3 className="font-mono text-[10px] text-black/50 font-bold uppercase tracking-widest mb-3">
          01 // ACCOUNT_INTEL
        </h3>

        <div className="duo-card p-5 relative mb-4">
          <CardCorners color="border-black/10" />

          <div className="flex flex-col items-center mb-6">
             <div className="w-16 h-16 rounded-full bg-black/5 overflow-hidden border border-black/10 mb-3 shadow-sm relative group cursor-pointer" onClick={() => {
                 setEditImageUrl(settings.customAvatarUrl || (settings.mascotId && settings.mascotId.startsWith('data:') ? settings.mascotId : `/mascots/${settings.mascotId || 'mascot1'}.png`));
                 setIsEditingImage(true);
             }}>
                <img 
                  src={settings.customAvatarUrl || (settings.mascotId && settings.mascotId.startsWith('data:') ? settings.mascotId : `/mascots/${settings.mascotId || 'mascot1'}.png`)} 
                  alt="Mascot Avatar" 
                  className="w-full h-full object-cover group-hover:opacity-50 transition-opacity" 
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="font-mono text-[8px] font-bold text-black uppercase bg-white/80 px-1 py-0.5 rounded">Edit</span>
                </div>
             </div>
             <h3 className="font-sans font-bold text-lg text-black tracking-tight leading-none">
                {user?.displayName || "Anonymous User"}
             </h3>
             <p className="font-mono text-[10px] text-black/50 mt-1">
                {user?.email || "No Email linked"}
             </p>
          </div>

          {/* Edit Profile expands/shows forms directly */}
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-black/[0.04]">
              <div className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center text-black/60">
                <User className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h4 className="font-sans font-bold text-sm text-black">
                  Edit Profile
                </h4>
                <p className="font-mono text-[8.5px] text-black/40 uppercase tracking-wider">
                  PHONE • UPI ID • AVATAR
                </p>
              </div>
            </div>

            {/* Phone Entry */}
            <div>
              <label className="font-mono text-[9px] text-black/50 uppercase block mb-1 font-bold">
                Phone Number
              </label>
              <input 
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-black/5 border border-black/10 rounded-lg py-2 px-3 text-xs text-black font-mono focus:outline-none focus:border-brand-orange focus:bg-white transition-all"
              />
            </div>

            {/* UPI ID Entry */}
            <div>
              <label className="font-mono text-[9px] text-black/50 uppercase block mb-1 font-bold">
                UPI Wallet ID
              </label>
              <input 
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="w-full bg-black/5 border border-black/10 rounded-lg py-2 px-3 text-xs text-black font-mono focus:outline-none focus:border-brand-orange focus:bg-white transition-all"
              />
            </div>

            {/* Save Button */}
            <button 
              type="submit"
              className="w-full py-3 duo-btn flex items-center justify-center gap-1.5 font-bold uppercase tracking-wider"
            >
              {isSaved ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Saved Successfully
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" /> Save Profile Details
                </>
              )}
            </button>
          </form>
        </div>

        {/* Subscription Tier Box */}
        <div 
          onClick={handleTogglePro}
          className="duo-card p-5 relative cursor-pointer hover:bg-black/5 transition-colors flex items-center justify-between"
        >
          <CardCorners color="border-brand-orange/10" />

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-brand-orange/5 text-brand-orange flex items-center justify-center">
              <Sparkles className="w-5 h-5 fill-brand-orange/10" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-sans font-bold text-sm text-black">
                  Subscription
                </h4>
                {settings.isPro ? (
                  <span className="font-mono text-[8px] font-bold text-[#fff] bg-brand-orange px-1.5 py-0.2 rounded">
                    PRO
                  </span>
                ) : (
                  <span className="font-mono text-[8px] font-bold text-black/50 bg-black/5 px-1.5 py-0.2 rounded">
                    BASIC
                  </span>
                )}
              </div>
              <p className="font-mono text-[9px] text-black/40 mt-0.5 uppercase tracking-wider">
                {settings.isPro ? 'ACTIVE UNTIL 2026-12-31' : 'TAP TO UPGRADE'}
              </p>
            </div>
          </div>

          <span className="font-mono text-[10px] text-brand-orange font-bold uppercase tracking-wider flex items-center gap-0.5 hover:opacity-80">
            MANAGE <ChevronRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>

      {/* Section 2: Milestone Badges */}
      <div className="mb-6">
        <h3 className="font-mono text-[10px] text-black/50 font-bold uppercase tracking-widest mb-3">
          02 // MILESTONE_CABINET
        </h3>
        <div className="duo-card p-5 relative">
          <CardCorners color="border-black/10" />
          <p className="font-sans text-xs text-black/60 mb-4">
            Badges earned for consistency and high stakes.
          </p>
          <div className="grid grid-cols-3 gap-3">
            {/* Badge 1 */}
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-emerald-500/20 transition-colors">
              <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center text-white shadow-lg mb-2">
                <Flame className="w-5 h-5" />
              </div>
              <span className="font-sans font-bold text-[10px] text-emerald-700 leading-tight">Iron Will</span>
              <span className="font-mono text-[8px] text-emerald-600/70 mt-1 uppercase">30 Days</span>
            </div>
            
            {/* Badge 2 */}
            <div className="bg-brand-orange/10 border border-brand-orange/20 rounded-xl p-3 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-brand-orange/20 transition-colors">
              <div className="w-10 h-10 rounded-full bg-brand-orange flex items-center justify-center text-white shadow-lg mb-2">
                <CreditCard className="w-5 h-5" />
              </div>
              <span className="font-sans font-bold text-[10px] text-brand-orange leading-tight">High Roller</span>
              <span className="font-mono text-[8px] text-brand-orange/70 mt-1 uppercase">₹5,000+ Pact</span>
            </div>
            
            {/* Badge 3 (Locked) */}
            <div className="bg-black/5 border border-black/10 rounded-xl p-3 flex flex-col items-center justify-center text-center opacity-60">
              <div className="w-10 h-10 rounded-full bg-black/10 flex items-center justify-center text-black/40 mb-2">
                <Lock className="w-4 h-4" />
              </div>
              <span className="font-sans font-bold text-[10px] text-black/60 leading-tight">Early Bird</span>
              <span className="font-mono text-[8px] text-black/40 mt-1 uppercase">Locked</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mascot Selection */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-mono text-[10px] text-black/50 font-bold uppercase tracking-widest">
            03 // MASCOT_IDENTITY
          </h3>
        </div>
        <div className="duo-card p-5 relative">
          <CardCorners color="border-black/10" />
          <p className="font-sans text-xs text-black/60 mb-4">
            Select your companion to guide you through the protocol. Unlock more for ₹50 each.
          </p>
          
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
            {[1, 2, 3, 4].map((num) => {
              const mId = `mascot${num}`;
              const isFree = num === 1;
              const isPurchased = isFree || (settings.purchasedMascots || []).includes(mId);
              const isSelected = !settings.customAvatarUrl && (settings.mascotId === mId || (!settings.mascotId && isFree));

              return (
                <div 
                  key={mId}
                  onClick={() => {
                    if (isPurchased) {
                      onUpdateSettings({ mascotId: mId, customAvatarUrl: undefined });
                    } else {
                      if (window.confirm(`Unlock Mascot ${num} for ₹50?`)) {
                        const newPurchased = [...(settings.purchasedMascots || []), mId];
                        onUpdateSettings({ 
                          purchasedMascots: newPurchased,
                          mascotId: mId,
                          customAvatarUrl: undefined
                        });
                      }
                    }
                  }}
                  className={`flex-shrink-0 cursor-pointer flex flex-col items-center gap-2 relative ${isPurchased ? 'hover:opacity-100' : 'opacity-70 hover:opacity-100'} ${isSelected ? 'opacity-100 scale-105' : (!isPurchased ? 'opacity-70' : '')}`}
                >
                  {!isPurchased && (
                    <div className="absolute -top-1 -right-1 bg-black text-white rounded-full p-1 z-10">
                      <Lock className="w-3 h-3" />
                    </div>
                  )}
                  <Mascot forceId={mId} className={`w-14 h-14 ${isSelected ? 'border-brand-orange ring-2 ring-brand-orange/30 bg-white' : 'border-black/10 bg-black/5'}`} />
                  <div className="flex flex-col items-center">
                    <span className="font-mono text-[9px] font-bold">MASCOT {num}</span>
                    {isPurchased ? (
                      <span className="font-mono text-[8px] text-emerald-600 font-bold">UNLOCKED</span>
                    ) : (
                      <span className="font-mono text-[8px] text-brand-orange font-bold">₹50</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Section: Additional Modules */}
      <div className="mb-6">
        <h3 className="font-mono text-[10px] text-black/50 font-bold uppercase tracking-widest mb-3">
          04 // MODULES
        </h3>
        <div className="space-y-3">
          <div 
            onClick={() => onNavigateToTab('charity')}
            className="duo-card p-5 relative cursor-pointer hover:bg-black/5 transition-colors flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-brand-orange/10 flex items-center justify-center text-brand-orange">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-sans font-bold text-sm text-black">Charity Impact</h4>
                <p className="font-mono text-[9px] text-black/40 mt-0.5 uppercase tracking-wider">VIEW DONATIONS</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-black/40" />
          </div>

          <div 
            onClick={() => onNavigateToTab('pacts')}
            className="duo-card p-5 relative cursor-pointer hover:bg-black/5 transition-colors flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-sans font-bold text-sm text-black">Manage Pacts</h4>
                <p className="font-mono text-[9px] text-black/40 mt-0.5 uppercase tracking-wider">VIEW PACTS</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-black/40" />
          </div>
        </div>
      </div>

      {/* Section 4: Security Protocol */}
      <div className="mb-6">
        <h3 className="font-mono text-[10px] text-black/50 font-bold uppercase tracking-widest mb-3">
          05 // SECURITY_PROTOCOL
        </h3>

        {/* Biometric Lock Toggle */}
        <div 
          onClick={handleToggleBiometrics}
          className="duo-card p-5 relative cursor-pointer hover:bg-black/5 transition-colors flex items-center justify-between"
        >
          <CardCorners color="border-black/10" />

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center text-black/60">
              <Fingerprint className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-sans font-bold text-sm text-black">
                Biometric Lock
              </h4>
              <p className="font-mono text-[9px] text-black/40 mt-0.5 uppercase tracking-wider">
                FACE_ID / TOUCH_ID
              </p>
            </div>
          </div>

          {/* Toggle Switch design */}
          <div className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-300
            ${settings.biometricLock ? 'bg-brand-orange' : 'bg-black/10'}
          `}>
            <div className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform duration-300
              ${settings.biometricLock ? 'translate-x-5' : 'translate-x-0'}
            `} />
          </div>
        </div>

        {/* Dark Mode Toggle */}
        <div 
          onClick={handleToggleTheme}
          className="duo-card p-5 relative cursor-pointer hover:bg-black/5 transition-colors flex items-center justify-between mt-3"
        >
          <CardCorners color="border-black/10" />

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center text-black/60">
              <Moon className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-sans font-bold text-sm text-black">
                Dark Mode
              </h4>
              <p className="font-mono text-[9px] text-black/40 mt-0.5 uppercase tracking-wider">
                INTERFACE THEME
              </p>
            </div>
          </div>

          {/* Toggle Switch design */}
          <div className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-300
            ${settings.isDarkMode ? 'bg-brand-orange' : 'bg-black/10'}
          `}>
            <div className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform duration-300
              ${settings.isDarkMode ? 'translate-x-5' : 'translate-x-0'}
            `} />
          </div>
        </div>
      </div>

      {/* Settings technical specification lines */}
      <div className="text-center font-mono text-[9px] text-black/25 uppercase tracking-widest mt-8 mb-4">
        <p>SECURE_SHELL // VERSION 1.1.4</p>
        <p className="mt-0.5">LOCAL_STORAGE ACTIVE & SYNCED</p>
      </div>

      {/* Sign Out Action */}
      <button 
        onClick={handleSignOut}
        className="w-full py-3 duo-btn-outline text-xs border-red-200/50 text-red-500 font-bold tracking-widest uppercase flex items-center justify-center gap-2 mb-8 hover:bg-red-50 dark:hover:bg-red-500/10"
      >
        <LogOut className="w-4 h-4" /> DISCONNECT PROTOCOL
      </button>

      {/* Image Editor Modal */}
      {isEditingImage && (
        <ImageEditor 
          imageUrl={editImageUrl}
          onClose={() => setIsEditingImage(false)}
          onSave={(dataUrl) => {
            onUpdateSettings({ customAvatarUrl: dataUrl });
            setIsEditingImage(false);
          }}
        />
      )}

    </div>
  );
}
