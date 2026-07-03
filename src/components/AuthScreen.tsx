import React, { useState } from 'react';
import Logo from './Logo';
import { ArrowRight, ShieldCheck, Mail, Lock, User } from 'lucide-react';
import BackgroundGrid from './BackgroundGrid';
import BorderGlow from './BorderGlow';
import MagicBento from './MagicBento';
import { GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';

export default function AuthScreen({ onLogin, onRegister }: { onLogin: () => void, onRegister: () => void }) {
  const [loading, setLoading] = useState(false);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const initializeUserStats = async (uid: string) => {
    const userStatsRef = doc(db, 'userStats', uid);
    const docSnap = await getDoc(userStatsRef);
    if (!docSnap.exists()) {
      await setDoc(userStatsRef, {
        userId: uid,
        reliabilityDays: 0,
        forfeitedAmount: 0,
        updatedAt: serverTimestamp()
      });
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      alert('Please fill all fields');
      return;
    }
    
    setLoading(true);
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      if (result.user) {
        await initializeUserStats(result.user.uid);
        // onAuthStateChanged in App.tsx will handle routing
      }
    } catch (error: any) {
      console.error("Auth error:", error);
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password') {
        alert("Invalid email or password. If you registered using Google, please click 'Continue with Google' below.");
      } else {
        alert(error.message || "Authentication failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      
      if (result.user) {
        await initializeUserStats(result.user.uid);
        // onAuthStateChanged in App.tsx will handle routing
      }
    } catch (error: any) {
      console.error("Auth error:", error);
      if (error?.code !== 'auth/popup-closed-by-user') {
        alert("Failed to authenticate with Google. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="absolute inset-0 bg-white z-[90] flex flex-col items-center justify-start overflow-y-auto no-scrollbar py-12 px-6 animate-fade-in-delayed">
      <BackgroundGrid />
      
      {/* Outer Flex Container for Dual-Pane SaaS Presentation */}
      <div className="w-full max-w-6xl relative z-10 flex flex-col lg:grid lg:grid-cols-12 gap-8 lg:gap-12 items-center my-auto">
        
        {/* LEFT COLUMN: GORGEOUS BENTO FEATURES PANEL (Takes up 7 cols on large screens) */}
        <div className="w-full lg:col-span-7 flex flex-col justify-center text-left order-2 lg:order-1 mt-10 lg:mt-0">
          <div className="max-w-xl mb-6">
            <span className="font-mono text-[10px] text-brand-orange font-bold tracking-[0.25em] uppercase px-3 py-1 bg-brand-orange/5 rounded-full inline-block mb-3 border border-brand-orange/10 animate-pulse">
              TRUST ARCHITECTURE v2.4
            </span>
            <h2 className="font-sans font-black text-3xl lg:text-4xl text-black tracking-tighter leading-none">
              Commitment Escrow, Simplified.
            </h2>
            <p className="font-sans text-sm text-black/60 mt-3 leading-relaxed">
              Unlock the power of social commitments. Pakka enforces squad check-ins, locks real financial stakes, and redirects forfeits to world-changing charity protocols.
            </p>
          </div>

          {/* GSAP-Powered Interactive Magic Bento Grid */}
          <div className="w-full">
            <MagicBento 
              enableStars={true}
              enableSpotlight={true}
              enableBorderGlow={true}
              enableTilt={true}
              enableMagnetism={true}
              clickEffect={true}
              glowColor="255, 77, 0"
            />
          </div>
        </div>

        {/* RIGHT COLUMN: REQUISITE AUTH CONTAINER (Takes up 5 cols on large screens) */}
        <div className="w-full lg:col-span-5 flex justify-center order-1 lg:order-2">
          {/* Game-like glowing snake border */}
          <div className="w-full max-w-md shadow-2xl rounded-[28px] overflow-hidden relative p-[3px]">
            <svg className="absolute inset-0 w-full h-full z-0 pointer-events-none" style={{ overflow: 'visible' }}>
              <defs>
                <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="6" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>
              <rect 
                x="1.5" y="1.5" 
                width="calc(100% - 3px)" height="calc(100% - 3px)" 
                rx="26" ry="26" 
                fill="none" 
                stroke="#ff4d00" 
                strokeWidth="4" 
                strokeDasharray="100 3000" 
                strokeLinecap="round"
                filter="url(#glow)"
                className="animate-snake" 
              />
              <rect 
                x="1.5" y="1.5" 
                width="calc(100% - 3px)" height="calc(100% - 3px)" 
                rx="26" ry="26" 
                fill="none" 
                stroke="#ffffff" 
                strokeWidth="2" 
                strokeDasharray="100 3000" 
                strokeLinecap="round"
                className="animate-snake" 
              />
            </svg>
            
            <div className="bg-white w-full h-full rounded-[25px] p-8 sm:p-10 flex flex-col relative z-10 border border-black/[0.04]">
              <div className="flex flex-col items-center mb-8">
                <Logo className="w-14 h-14 mb-3 animate-pulse" />
                <h1 className="font-sans font-black text-2xl tracking-tighter text-black text-center">
                  Authenticate Identity
                </h1>
                <p className="font-mono text-[9px] text-black/40 font-bold tracking-widest uppercase mt-1.5">
                  INITIALIZE SOCIAL PROTOCOL
                </p>
              </div>

              <form onSubmit={handleEmailAuth} className="space-y-4 mb-4">
                <div>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
                    <input 
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email Address"
                      className="w-full bg-black/5 border border-black/10 rounded-xl py-3 pl-10 pr-4 text-sm text-black font-sans font-medium focus:outline-none focus:border-brand-orange focus:bg-white transition-all placeholder:text-black/30"
                      required
                    />
                  </div>
                </div>
                <div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
                    <input 
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password"
                      className="w-full bg-black/5 border border-black/10 rounded-xl py-3 pl-10 pr-4 text-sm text-black font-sans font-medium focus:outline-none focus:border-brand-orange focus:bg-white transition-all placeholder:text-black/30"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 py-4 duo-btn-outline font-sans font-bold text-sm tracking-widest uppercase flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Processing...' : 'Sign In'} <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="flex items-center justify-center my-4">
                <div className="h-px bg-black/10 flex-1"></div>
                <span className="font-mono text-[9px] font-bold text-black/30 uppercase tracking-widest mx-4">Or</span>
                <div className="h-px bg-black/10 flex-1"></div>
              </div>

              <div className="space-y-4">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                  className="w-full py-4 duo-btn font-sans font-bold text-sm tracking-widest uppercase flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Authenticating...' : 'Continue with Google'} <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-6 text-center">
                <button 
                  type="button"
                  onClick={() => onRegister()}
                  className="font-mono text-[10px] font-bold text-black/50 hover:text-brand-orange uppercase tracking-widest transition-colors"
                >
                  Don't have an account? Sign Up
                </button>
              </div>

              <div className="mt-6 flex items-center justify-center gap-2 font-mono text-[9px] font-bold text-black/30 uppercase tracking-widest">
                <ShieldCheck className="w-3.5 h-3.5 text-brand-orange/50" />
                <span>End-to-End Encrypted Escrow</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
