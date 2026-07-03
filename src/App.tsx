import React, { useState, useEffect } from 'react';
import { 
  Home as HomeIcon, 
  Users as UsersIcon, 
  Plus, 
  BarChart2, 
  User as UserIcon, 
  Menu, 
  Bell, 
  Settings as SettingsIcon, 
  HelpCircle,
  TrendingUp,
  ShieldAlert,
  Flame,
  X,
  AlertTriangle,
  Target,
  ClipboardList,
  HeartHandshake,
  Calendar
} from 'lucide-react';
import { auth, db } from './lib/firebase';
import { collection, query, where, onSnapshot, addDoc, doc, updateDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import confetti from 'canvas-confetti';

// Components
import BackgroundGrid from './components/BackgroundGrid';
import Logo from './components/Logo';
import WelcomeScreen from './components/WelcomeScreen';
import AuthScreen from './components/AuthScreen';
import Dashboard from './components/Dashboard';
import LivePact from './components/LivePact';
import Scanner from './components/Scanner';
import SplitBill from './components/SplitBill';
import Confirmation from './components/Confirmation';
import CreatePact from './components/CreatePact';
import CharityConsequence from './components/CharityConsequence';
import Groups from './components/Groups';
import Settings from './components/Settings';
import CharityImpact from './components/CharityImpact';
import StakeLocked from './components/StakeLocked';
import RegisterScreen from './components/RegisterScreen';
import Mascot from './components/Mascot';
import PactsScreen from './components/PactsScreen';
import PaymentGateway from './components/PaymentGateway';

// Types
import { Pact, AppSettings } from './types';

export default function App() {
  // App Entry State
  const [appState, setAppState] = useState<'welcome' | 'auth' | 'register' | 'app'>('welcome');
  const [userId, setUserId] = useState<string | null>(null);

  // Navigation States
  const [currentTab, setCurrentTab] = useState<string>('home'); // 'home' | 'groups' | 'create' | 'stats' | 'profile' | 'charity' | 'history' | 'pacts'
  const [activeScreen, setActiveScreen] = useState<string>('dashboard_home'); // 'dashboard_home' | 'live_pact' | 'split_bill' | 'confirmation' | 'consequence' | 'stake_locked'
  
  const [notificationOpen, setNotificationOpen] = useState(false);
  
  // Data States
  const [pacts, setPacts] = useState<Pact[]>([]);

  const [selectedPact, setSelectedPact] = useState<Pact | null>(null);
  const [reliabilityDays, setReliabilityDays] = useState(14);
  const [forfeitedAmount, setForfeitedAmount] = useState(25);
  const [pactCoins, setPactCoins] = useState(350);
  const [gamePlaysToday, setGamePlaysToday] = useState(0);
  const [lastGamePlayDate, setLastGamePlayDate] = useState('');
  const [lastCheckInDate, setLastCheckInDate] = useState('');
  
  const [billData, setBillData] = useState({ amount: 150, recipient: 'Dharpur Dhaba', payor: 'Alex Khanna' });
  const [draftedPactAmount, setDraftedPactAmount] = useState(50);
  const [pendingPactData, setPendingPactData] = useState<Partial<Pact> | null>(null);
  
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  const handleGlobalPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    const isBox = target.closest('.duo-card, .duo-btn, button, input');
    
    if (!isBox) {
      const id = Date.now() + Math.random();
      setRipples(prev => [...prev, { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => {
        setRipples(prev => prev.filter(r => r.id !== id));
      }, 800);
    }
  };

  const [settings, setSettings] = useState<AppSettings>({
    phone: '+91 98765 43210',
    upiId: 'alex@ybl',
    avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
    isPro: true,
    biometricLock: true
  });

  // Load from local storage if available
  useEffect(() => {
    const savedSettings = localStorage.getItem('pakka_settings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  }, []);

  useEffect(() => {
    if (settings.isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.isDarkMode]);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUserId(user.uid);
        
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists() && userDoc.data().isRegistered) {
            setAppState(prevState => (prevState !== 'app' ? 'app' : prevState));
          } else {
            // If they are halfway registered and they reloaded the page (appState is welcome),
            // log them out so they go through the normal flow.
            setAppState(prevState => {
              if (prevState === 'welcome') {
                auth.signOut();
                return 'welcome';
              }
              return 'register';
            });
          }
        } catch(e) {
          console.error("Error fetching user status", e);
          setAppState(prevState => {
            if (prevState === 'welcome') {
              auth.signOut();
              return 'welcome';
            }
            return 'register';
          });
        }
      } else {
        setUserId(null);
        setAppState(prevState => (prevState === 'app' ? 'welcome' : prevState));
      }
    });

    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (!userId) return;

    // Listen to user stats
    const unsubscribeStats = onSnapshot(doc(db, 'userStats', userId), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setReliabilityDays(data.reliabilityDays || 0);
        setForfeitedAmount(data.forfeitedAmount || 0);
        setPactCoins(data.pactCoins ?? 350);
        setGamePlaysToday(data.gamePlaysToday || 0);
        setLastGamePlayDate(data.lastGamePlayDate || '');
        setLastCheckInDate(data.lastCheckInDate || '');
      }
    });

    // Listen to pacts
    const q = query(collection(db, 'pacts'), where('ownerId', '==', userId));
    const unsubscribePacts = onSnapshot(q, (snapshot) => {
      const fetchedPacts: Pact[] = [];
      snapshot.forEach((doc) => {
        fetchedPacts.push({ id: doc.id, ...doc.data() } as Pact);
      });
      setPacts(fetchedPacts);
    });

    return () => {
      unsubscribeStats();
      unsubscribePacts();
    };
  }, [userId]);

  // Sync to local storage for settings
  const handleUpdateSettings = (updates: Partial<AppSettings>) => {
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    localStorage.setItem('pakka_settings', JSON.stringify(newSettings));
    window.dispatchEvent(new Event('pakka_settings_updated'));
  };

  // Check In Solo Pact from Dashboard
  const handleCheckInPact = async (pactId: string) => {
    if (!userId) return;
    try {
      await updateDoc(doc(db, 'pacts', pactId), {
        completionRate: 100
      });
      
      const today = new Date().toISOString().split('T')[0];
      const newReliabilityDays = lastCheckInDate !== today ? reliabilityDays + 1 : reliabilityDays;
      
      await updateDoc(doc(db, 'userStats', userId), {
        reliabilityDays: newReliabilityDays,
        lastCheckInDate: today,
        pactCoins: pactCoins + 50,
        updatedAt: serverTimestamp()
      });
      
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#ff4d00', '#ff7300', '#ffffff']
      });
    } catch (e) {
      console.error(e);
    }
  };

  // User Check-In completed from Geolocation radar
  const handleLiveCheckedIn = async () => {
    if (selectedPact && userId) {
      try {
        await updateDoc(doc(db, 'pacts', selectedPact.id), {
          successRate: 100,
          completionRate: 100
        });
        
        const today = new Date().toISOString().split('T')[0];
        const newReliabilityDays = lastCheckInDate !== today ? reliabilityDays + 1 : reliabilityDays;
        
        await updateDoc(doc(db, 'userStats', userId), {
          reliabilityDays: newReliabilityDays,
          lastCheckInDate: today,
          pactCoins: pactCoins + 50,
          updatedAt: serverTimestamp()
        });
        
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#ff4d00', '#ff7300', '#ffffff']
        });
      } catch (e) {
        console.error(e);
      }
    }
  };
  
  const handleGameComplete = async (coinsWon: number) => {
    if (!userId) return;
    try {
      const today = new Date().toISOString().split('T')[0];
      const newPlays = lastGamePlayDate !== today ? 1 : gamePlaysToday + 1;
      
      await updateDoc(doc(db, 'userStats', userId), {
        pactCoins: pactCoins + coinsWon,
        gamePlaysToday: newPlays,
        lastGamePlayDate: today,
        updatedAt: serverTimestamp()
      });
    } catch (e) {
      console.error(e);
    }
  };
  
  const handleBuyStreakFreeze = async () => {
    if (!userId || pactCoins < 200) return;
    try {
      // Maintaining 1 day streak
      const today = new Date().toISOString().split('T')[0];
      const newReliabilityDays = lastCheckInDate !== today ? reliabilityDays + 1 : reliabilityDays;
      
      await updateDoc(doc(db, 'userStats', userId), {
        pactCoins: pactCoins - 200,
        reliabilityDays: newReliabilityDays,
        lastCheckInDate: today, // Treat as check-in for streak purposes
        updatedAt: serverTimestamp()
      });
    } catch (e) {
      console.error(e);
    }
  };

  // Final Bill Settlement release trigger
  const handleConfirmReleaseBill = (amount: number, recipient: string, payor: string) => {
    setBillData({ amount, recipient, payor });
    setActiveScreen('confirmation');
  };

  // Proceed to Payment Gateway for a newly drafted pact
  const handleLockNewPact = (newPactData: Partial<Pact>) => {
    setPendingPactData(newPactData);
    setDraftedPactAmount(newPactData.stakeAmount || 50);
    setActiveScreen('payment_gateway');
  };

  const finalizePactCreation = async () => {
    if (!userId || !pendingPactData) return;
    
    const newPact = {
      title: pendingPactData.title || 'Untitled Commitment',
      membersCount: 1,
      endsInDays: pendingPactData.endsInDays || 7,
      successRate: 100,
      completionRate: 0,
      isSolo: true,
      frequency: 'Daily',
      stakeAmount: pendingPactData.stakeAmount || 50,
      consequenceType: pendingPactData.consequenceType || 'anti-charity',
      status: 'locked',
      date: pendingPactData.date || new Date().toISOString(),
      time: pendingPactData.time || '08:00',
      locationName: pendingPactData.locationName || 'Designated Target Radius',
      locationCoords: pendingPactData.locationCoords || { lat: 0, lng: 0 },
      ownerId: userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    try {
      await addDoc(collection(db, 'pacts'), newPact);
      setActiveScreen('stake_locked');
      setPendingPactData(null);
    } catch (e) {
      console.error(e);
      alert('Failed to create pact');
    }
  };

  // Handle Tab Switch Actions
  const handleTabClick = (tab: string) => {
    setCurrentTab(tab);
    
    if (tab === 'home') {
      setActiveScreen('dashboard_home');
    } else if (tab === 'stats') {
      setActiveScreen('scanner');
    } else if (tab === 'create') {
      setActiveScreen('create_pact');
    } else {
      setActiveScreen('sub_page');
    }
  };

  // Simulated missed commitment trigger to view Screen 7 (Donation/Consequence results page)
  const triggerSimulatedForfeit = async () => {
    if (userId) {
      try {
        await updateDoc(doc(db, 'userStats', userId), {
          forfeitedAmount: forfeitedAmount + 600,
          reliabilityDays: 0,
          updatedAt: serverTimestamp()
        });
      } catch (e) {
        console.error(e);
      }
    }
    setActiveScreen('consequence');
  };

  return (
    <div 
      className="min-h-screen bg-neutral-100 flex items-center justify-center py-0 sm:py-6 relative overflow-hidden font-sans select-none antialiased"
      onPointerDown={handleGlobalPointerDown}
    >
      {/* Render Ripples */}
      {ripples.map(ripple => (
        <div 
          key={ripple.id}
          className="ripple-glow"
          style={{ top: ripple.y, left: ripple.x }}
        />
      ))}
      
      {/* Smartphone Outer Bezel chassis design */}
      <div 
        className="w-full max-w-[480px] h-screen sm:h-[860px] sm:rounded-[40px] sm:shadow-[0_24px_80px_rgba(0,0,0,0.18)] bg-white relative flex flex-col overflow-hidden border border-black/5"
        style={{ transform: 'translateZ(0)' }}
      >
        
        {/* Notch details on smartphone */}
        <div className="hidden sm:block absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-black rounded-b-2xl z-50 pointer-events-none" />

        {appState === 'welcome' && (
          <WelcomeScreen onComplete={() => setAppState('auth')} />
        )}

        {appState === 'auth' && (
          <AuthScreen 
            onLogin={() => setAppState('app')} 
            onRegister={() => setAppState('register')} 
          />
        )}

        {appState === 'register' && (
          <RegisterScreen 
            onComplete={() => setAppState('app')} 
            onBack={() => setAppState('welcome')}
          />
        )}

        {appState === 'app' && (
          <>
            {/* Technical Background Dots grid */}
            <BackgroundGrid />

            {/* Top Navbar Header bar (always visible except in live check in or full screen Receipts) */}
            {activeScreen !== 'live_pact' && activeScreen !== 'stake_locked' && activeScreen !== 'consequence' && (
              <header className="px-5 pt-7 pb-4 bg-white/95 backdrop-blur-md border-b-2 border-black/10 flex items-center justify-between relative z-40">
                {/* Pakka logo (Left) */}
                <div className="flex items-center gap-1.5 cursor-pointer" onClick={() => handleTabClick('home')}>
                  <Logo className="w-8 h-8" />
                  <span className="font-sans font-black text-2xl tracking-tighter text-black hidden sm:inline-block">
                    Pakka<span className="text-brand-orange font-black">.</span>
                  </span>
                </div>

                {/* Middle: Streak and Gems */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center gap-1.5 bg-brand-orange/10 px-3 py-1.5 rounded-xl cursor-pointer hover:bg-brand-orange/20 transition-colors border-2 border-brand-orange/20">
                    <Flame className="w-5 h-5 text-brand-orange" />
                    <span className="font-sans font-bold text-sm text-brand-orange">{reliabilityDays}</span>
                  </div>
                  
                  <div className="flex items-center justify-center gap-1.5 bg-blue-500/10 px-3 py-1.5 rounded-xl cursor-pointer hover:bg-blue-500/20 transition-colors border-2 border-blue-500/20">
                    <svg className="w-4 h-4 text-blue-500" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                    </svg>
                    <span className="font-sans font-bold text-sm text-blue-600">350</span>
                  </div>
                </div>

                {/* Right side: Mascot and Notification bell */}
                <div className="flex items-center gap-3">
                  {settings.mascotId && (
                    <div 
                      onClick={() => handleTabClick('profile')} 
                      className="cursor-pointer hover:scale-105 active:scale-95 transition-transform"
                    >
                      <Mascot type={settings.mascotId as any} className="w-12 h-12" />
                    </div>
                  )}
                  <button 
                    onClick={() => setNotificationOpen(!notificationOpen)}
                    className="w-10 h-10 rounded-xl bg-white hover:bg-black/5 active:scale-95 transition-all flex items-center justify-center border-2 border-black/10 text-black/60 relative"
                  >
                    <Bell className="w-5 h-5" />
                    {/* Alert indicator dot */}
                    <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-brand-orange animate-pulse" />
                  </button>
                </div>
              </header>
            )}

            {/* Floating notifications panel */}
            {notificationOpen && (
              <div className="absolute top-20 right-6 w-72 duo-card p-4 shadow-xl z-50">
                <div className="flex justify-between items-center pb-2 border-b border-black/[0.04] mb-2">
                  <span className="font-mono text-[9px] text-black/50 font-bold uppercase tracking-widest">
                    SYSTEM EVENTS
                  </span>
                  <button onClick={() => setNotificationOpen(false)} className="text-black/40 hover:text-black">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-2">
                  <div className="bg-black/5 p-4 rounded-lg text-center">
                    <p className="font-mono text-[10px] text-black/50 font-medium tracking-widest uppercase">No new notifications</p>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Content Router Panels */}
            <main className="flex-1 flex flex-col relative overflow-hidden">
              
              {/* SCREEN: HOME - Dashboard overview */}
              {currentTab === 'home' && activeScreen === 'dashboard_home' && (
                <Dashboard 
                  pacts={pacts}
                  onSelectPact={(p) => {
                    setSelectedPact(p);
                    setActiveScreen('live_pact');
                  }}
                  onCheckInPact={handleCheckInPact}
                  onNavigateToTab={handleTabClick}
                  reliabilityDays={reliabilityDays}
                  forfeitedAmount={forfeitedAmount}
                  pactCoins={pactCoins}
                  gamePlaysToday={lastGamePlayDate === new Date().toISOString().split('T')[0] ? gamePlaysToday : 0}
                  onGameComplete={handleGameComplete}
                  onBuyStreakFreeze={handleBuyStreakFreeze}
                />
              )}

              {/* SCREEN: LIVE PACT - Countdown and check in radar */}
              {activeScreen === 'live_pact' && selectedPact && (
                <LivePact 
                  pact={selectedPact}
                  onClose={() => setActiveScreen('dashboard_home')}
                  onUserCheckedIn={handleLiveCheckedIn}
                />
              )}

              {/* SCREEN: STATS / SCANNER - QR Code checkout viewfinder */}
              {currentTab === 'stats' && activeScreen === 'scanner' && (
                <Scanner 
                  onEnterIdManually={() => setActiveScreen('split_bill')}
                />
              )}

              {/* SCREEN: SPLIT BILL - Dharpur Dhaba settle details */}
              {activeScreen === 'split_bill' && (
                <SplitBill 
                  onBack={() => setActiveScreen('scanner')}
                  onConfirmRelease={handleConfirmReleaseBill}
                />
              )}

              {/* SCREEN: CONFIRMATION - Receipt checkout release screen */}
              {activeScreen === 'confirmation' && (
                <Confirmation 
                  amount={billData.amount}
                  recipient={billData.recipient}
                  payor={billData.payor}
                  onDone={() => {
                    setActiveScreen('dashboard_home');
                    setCurrentTab('home');
                  }}
                  onViewPacts={() => {
                    setActiveScreen('dashboard_home');
                    setCurrentTab('home');
                  }}
                />
              )}

              {/* SCREEN: CREATE PACT - Lock contract slider */}
              {currentTab === 'create' && activeScreen === 'create_pact' && (
                <CreatePact 
                  onBack={() => {
                    setCurrentTab('home');
                    setActiveScreen('dashboard_home');
                  }}
                  onLockPact={handleLockNewPact}
                />
              )}

              {/* SCREEN: PAYMENT GATEWAY */}
              {activeScreen === 'payment_gateway' && pendingPactData && (
                <PaymentGateway
                  amount={pendingPactData.stakeAmount || 50}
                  onBack={() => setActiveScreen('create_pact')}
                  onSuccess={finalizePactCreation}
                />
              )}

              {/* SCREEN: STAKE LOCKED - Technical receipt layout */}
              {activeScreen === 'stake_locked' && (
                <StakeLocked 
                  amount={draftedPactAmount}
                  onGoToDashboard={() => {
                    setActiveScreen('dashboard_home');
                    setCurrentTab('home');
                  }}
                />
              )}

              {/* SCREEN: GROUPS - Social invites active lists */}
              {currentTab === 'groups' && (
                <Groups 
                  onNavigateToCreate={() => handleTabClick('create')}
                />
              )}

              {/* SCREEN: PACTS */}
              {currentTab === 'pacts' && (
                <PactsScreen 
                  onBack={() => handleTabClick('home')}
                  pacts={pacts}
                  onNavigateToCreate={() => handleTabClick('create')}
                />
              )}

              {/* SCREEN: CHARITY IMPACT */}
              {currentTab === 'charity' && (
                <CharityImpact 
                  totalDonated={24550} 
                  onBack={() => handleTabClick('home')}
                />
              )}

              {/* SCREEN: PROFILE / SETTINGS - Config values */}
              {currentTab === 'profile' && (
                <Settings 
                  settings={settings}
                  onUpdateSettings={handleUpdateSettings}
                  streakPoints={reliabilityDays * 10}
                  onNavigateToTab={handleTabClick}
                />
              )}

              {/* SCREEN: CONSEQUENCE - Failed charity payout screen */}
              {activeScreen === 'consequence' && (
                <CharityConsequence 
                  onClose={() => {
                    setActiveScreen('dashboard_home');
                    setCurrentTab('home');
                  }}
                  onShareToStories={() => {
                    alert('Shared status packet to social platforms successfully!');
                    setActiveScreen('dashboard_home');
                    setCurrentTab('home');
                  }}
                />
              )}

            </main>

            {/* Global Bottom Tab Bar matching Duolingo flat styling */}
            {activeScreen !== 'live_pact' && activeScreen !== 'stake_locked' && activeScreen !== 'consequence' && activeScreen !== 'payment_gateway' && (
              <nav className="absolute bottom-0 inset-x-0 h-20 bg-white border-t-[2px] border-black/5 flex items-center justify-around px-3 pb-5 pt-2 z-40">
                {/* Tab 1: Home Dashboard */}
                <button 
                  onClick={() => handleTabClick('home')}
                  className={`flex flex-col items-center justify-center w-12 h-12 rounded-2xl relative transition-all duration-200 mt-2 hover:-translate-y-0.5 active:translate-y-0.5
                    ${currentTab === 'home' ? 'text-brand-orange bg-brand-orange/10 border-2 border-brand-orange/20 shadow-sm' : 'text-black/40 hover:bg-black/5'}
                  `}
                >
                  <HomeIcon className={`w-6 h-6 ${currentTab === 'home' ? 'animate-bounce' : ''}`} strokeWidth={currentTab === 'home' ? 2.5 : 2} />
                </button>

                {/* Tab 2: Pacts */}
                <button 
                  onClick={() => handleTabClick('pacts')}
                  className={`flex flex-col items-center justify-center w-12 h-12 rounded-2xl relative transition-all duration-200 mt-2 hover:-translate-y-0.5 active:translate-y-0.5
                    ${currentTab === 'pacts' ? 'text-brand-orange bg-brand-orange/10 border-2 border-brand-orange/20 shadow-sm' : 'text-black/40 hover:bg-black/5'}
                  `}
                >
                  <ClipboardList className={`w-6 h-6 ${currentTab === 'pacts' ? 'animate-bounce' : ''}`} strokeWidth={currentTab === 'pacts' ? 2.5 : 2} />
                </button>

                {/* Tab 3: Create */}
                <button 
                  onClick={() => handleTabClick('create')}
                  className={`w-14 h-14 rounded-2xl transition-all duration-300 active:scale-95 flex items-center justify-center mt-1
                    ${currentTab === 'create'
                      ? 'bg-black text-white shadow-lg border-b-[4px] border-black/70 translate-y-[-2px] active:border-b-2 active:translate-y-[0px]'
                      : 'bg-brand-orange text-[#fff] shadow-lg border-b-[4px] border-brand-orange/70 hover:brightness-110 translate-y-[-2px] active:border-b-2 active:translate-y-[0px]'
                    }
                  `}
                >
                  <Plus className={`w-6 h-6 transform transition-transform duration-300 ${currentTab === 'create' ? 'rotate-45' : ''}`} strokeWidth={3} />
                </button>

                {/* Tab 4: Groups/Squads */}
                <button 
                  onClick={() => handleTabClick('groups')}
                  className={`flex flex-col items-center justify-center w-12 h-12 rounded-2xl relative transition-all duration-200 mt-2 hover:-translate-y-0.5 active:translate-y-0.5
                    ${currentTab === 'groups' ? 'text-brand-orange bg-brand-orange/10 border-2 border-brand-orange/20 shadow-sm' : 'text-black/40 hover:bg-black/5'}
                  `}
                >
                  <UsersIcon className={`w-6 h-6 ${currentTab === 'groups' ? 'animate-bounce' : ''}`} strokeWidth={currentTab === 'groups' ? 2.5 : 2} />
                </button>

                {/* Tab 5: Profile/Settings */}
                <button 
                  onClick={() => handleTabClick('profile')}
                  className={`flex flex-col items-center justify-center w-12 h-12 rounded-2xl relative transition-all duration-200 mt-2 hover:-translate-y-0.5 active:translate-y-0.5
                    ${currentTab === 'profile' ? 'text-brand-orange bg-brand-orange/10 border-2 border-brand-orange/20 shadow-sm' : 'text-black/40 hover:bg-black/5'}
                  `}
                >
                  <UserIcon className={`w-6 h-6 ${currentTab === 'profile' ? 'animate-bounce' : ''}`} strokeWidth={currentTab === 'profile' ? 2.5 : 2} />
                </button>
              </nav>
            )}

            {/* Drawer Side Navigation Overlays */}
          </>
        )}

      </div>

    </div>
  );
}
