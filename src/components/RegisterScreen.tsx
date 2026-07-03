import React, { useState, useEffect } from 'react';
import { ArrowRight, User, Phone, AtSign, ShieldCheck, Mail, Lock, ArrowLeft } from 'lucide-react';
import Logo from './Logo';
import Mascot from './Mascot';
import BackgroundGrid, { CardCorners } from './BackgroundGrid';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';

interface RegisterScreenProps {
  onComplete: () => void;
  onBack: () => void;
}

export default function RegisterScreen({ onComplete, onBack }: RegisterScreenProps) {
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [upi, setUpi] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  // If currentUser is present, they likely signed in via Google but need to finish registration.
  const isGoogleAuth = !!auth.currentUser;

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !phone || !upi || (!isGoogleAuth && (!email || !password))) {
      alert("Please fill all required fields.");
      return;
    }
    
    setLoading(true);
    try {
      let user = auth.currentUser;
      
      // If not authenticated, create account with Email/Password
      if (!user) {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        user = cred.user;
        await updateProfile(user, { displayName: username });
      }

      // Initialize stats
      await initializeUserStats(user.uid);

      // Create user profile document
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: user.email || email,
        displayName: user.displayName || username,
        username,
        phone,
        upiId: upi,
        isRegistered: true,
        createdAt: serverTimestamp()
      });
      
      onComplete();
    } catch (error: any) {
      console.error("Registration error:", error);
      alert("Failed to complete registration: " + (error.message || "Unknown error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="absolute inset-0 bg-white z-[90] flex flex-col items-center justify-center overflow-y-auto no-scrollbar py-12 px-6 animate-fade-in">
      <BackgroundGrid />
      
      <button 
        onClick={onBack}
        className="absolute top-6 left-6 z-50 p-2 hover:bg-black/5 rounded-full transition-colors flex items-center justify-center group"
      >
        <ArrowLeft className="w-6 h-6 text-black/50 group-hover:text-black transition-colors" />
      </button>

      <div className="w-full max-w-md relative z-10 my-auto">
        <div className="flex flex-col items-center mb-8">
          <Mascot type="welcome" className="w-16 h-16 mb-4" />
          <h1 className="font-sans font-black text-2xl tracking-tighter text-black text-center">
            {isGoogleAuth ? 'Complete Profile' : 'Create Account'}
          </h1>
          <p className="font-mono text-[9px] text-black/40 font-bold tracking-widest uppercase mt-1.5">
            {isGoogleAuth ? 'STEP 2 OF 2 // VERIFICATION' : 'JOIN THE PROTOCOL'}
          </p>
        </div>

        <div className="glass-card rounded-3xl p-8 relative shadow-2xl backdrop-blur-xl border border-black/[0.03]">
          <CardCorners color="border-black/10" />
          
          <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
            {!isGoogleAuth && (
              <>
                <div>
                  <label className="font-mono text-[10px] text-black/50 uppercase tracking-widest font-bold mb-1.5 block">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
                    <input 
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full bg-black/5 border border-black/10 rounded-xl py-3 pl-10 pr-4 text-sm text-black font-sans font-medium focus:outline-none focus:border-brand-orange focus:bg-white transition-all placeholder:text-black/30"
                      required={!isGoogleAuth}
                    />
                  </div>
                </div>

                <div>
                  <label className="font-mono text-[10px] text-black/50 uppercase tracking-widest font-bold mb-1.5 block">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
                    <input 
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Secure password"
                      className="w-full bg-black/5 border border-black/10 rounded-xl py-3 pl-10 pr-4 text-sm text-black font-sans font-medium focus:outline-none focus:border-brand-orange focus:bg-white transition-all placeholder:text-black/30"
                      required={!isGoogleAuth}
                    />
                  </div>
                </div>
              </>
            )}
            <div>
              <label className="font-mono text-[10px] text-black/50 uppercase tracking-widest font-bold mb-2 block">
                Username
              </label>
              <div className="relative">
                <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
                <input 
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="alex_khanna"
                  className="w-full bg-black/5 border border-black/10 rounded-xl py-3 pl-10 pr-4 text-sm text-black font-sans font-medium focus:outline-none focus:border-brand-orange focus:bg-white transition-all placeholder:text-black/30"
                  required
                />
              </div>
            </div>

            <div>
              <label className="font-mono text-[10px] text-black/50 uppercase tracking-widest font-bold mb-2 block">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
                <input 
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full bg-black/5 border border-black/10 rounded-xl py-3 pl-10 pr-4 text-sm text-black font-sans font-medium focus:outline-none focus:border-brand-orange focus:bg-white transition-all placeholder:text-black/30"
                  required
                />
              </div>
            </div>

            <div>
              <label className="font-mono text-[10px] text-black/50 uppercase tracking-widest font-bold mb-2 block">
                UPI ID (For Escrow)
              </label>
              <div className="relative">
                <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
                <input 
                  type="text"
                  value={upi}
                  onChange={(e) => setUpi(e.target.value)}
                  placeholder="name@upi"
                  className="w-full bg-black/5 border border-black/10 rounded-xl py-3 pl-10 pr-4 text-sm text-black font-sans font-medium focus:outline-none focus:border-brand-orange focus:bg-white transition-all placeholder:text-black/30"
                  required
                />
              </div>
              <p className="font-mono text-[8px] text-black/40 mt-2">
                This is required for locking funds in pacts and receiving successful payouts.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-4 py-4 duo-btn font-sans font-bold text-sm tracking-widest uppercase flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Processing...' : 'Finalize Profile'} <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
