import React, { useState, useEffect } from 'react';
import { Menu, Bell, Users, User, ArrowRight, CheckCircle2, ChevronRight, Award, Flame, TrendingUp, Gift } from 'lucide-react';
import { Pact } from '../types';
import Logo from './Logo';
import Mascot from './Mascot';
import { CardCorners } from './BackgroundGrid';

interface DashboardProps {
  pacts: Pact[];
  onSelectPact: (pact: Pact) => void;
  onCheckInPact: (pactId: string) => void;
  onNavigateToTab: (tab: string) => void;
  reliabilityDays: number;
  forfeitedAmount: number;
  pactCoins: number;
  gamePlaysToday: number;
  onGameComplete: (coinsWon: number) => void;
  onBuyStreakFreeze: () => void;
}

export default function Dashboard({
  pacts,
  onSelectPact,
  onCheckInPact,
  onNavigateToTab,
  reliabilityDays,
  forfeitedAmount,
  pactCoins,
  gamePlaysToday,
  onGameComplete,
  onBuyStreakFreeze
}: DashboardProps) {
  
  const [animatedDays, setAnimatedDays] = useState(0);
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [hasStreakFreeze, setHasStreakFreeze] = useState(false);
  const [isBuyingFreeze, setIsBuyingFreeze] = useState(false);

  // Minigame states for Habit-Whack
  const [gameActive, setGameActive] = useState(false);
  const [habitPosition, setHabitPosition] = useState(-1);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [isGameOver, setIsGameOver] = useState(false);
  const [whackedId, setWhackedId] = useState(-1);
  const [coinsWonThisRound, setCoinsWonThisRound] = useState(0);

  const canPlayGame = gamePlaysToday < 2;

  // Habit-Whack game loop
  useEffect(() => {
    let timer: NodeJS.Timeout;
    let moleTimer: NodeJS.Timeout;

    if (gameActive && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);

      moleTimer = setInterval(() => {
        setWhackedId(-1);
        setHabitPosition(Math.floor(Math.random() * 9));
      }, 500 + Math.random() * 400); // Random speed 0.5s - 0.9s
    } else if (timeLeft === 0 && gameActive) {
      setGameActive(false);
      setIsGameOver(true);
      setHabitPosition(-1);
      const earned = Math.min(score, 8); // Max 8 per round
      setCoinsWonThisRound(earned);
      onGameComplete(earned);
    }

    return () => {
      clearInterval(timer);
      clearInterval(moleTimer);
    };
  }, [gameActive, timeLeft, score, onGameComplete]);

  const startGame = () => {
    if (!canPlayGame) return;
    setScore(0);
    setTimeLeft(15);
    setGameActive(true);
    setIsGameOver(false);
    setCoinsWonThisRound(0);
    setHabitPosition(Math.floor(Math.random() * 9));
  };

  const whackHabit = (index: number) => {
    if (gameActive && index === habitPosition && whackedId !== index) {
      setScore((prev) => prev + 1);
      setWhackedId(index);
    }
  };
  
  // Calculate if the user is in danger of losing their streak (e.g. hasn't checked in recently)
  // For simulation, we'll pretend they are in danger if reliabilityDays is > 0 and no pacts checked in today.
  const hasActivePacts = pacts.some(p => p.status === 'active');
  const needsCheckIn = pacts.some(p => p.status === 'active' && p.isSolo && p.completionRate < 100);
  const isInDanger = needsCheckIn && reliabilityDays > 0;
  
  // Determine Mascot emotion based on streak status
  const mascotType = isCheckingIn ? 'done' : (isInDanger ? 'sad' : 'motivate');
  const mascotAnim = isCheckingIn ? 'animate-bounce' : (isInDanger ? 'animate-pulse opacity-80' : 'animate-bounce');

  const handleCheckIn = (pactId: string) => {
    setIsCheckingIn(true);
    onCheckInPact(pactId);
    setTimeout(() => {
      setIsCheckingIn(false);
    }, 800);
  };
  
  const handleBuyStreakFreezeAction = () => {
    if (pactCoins >= 200 && !hasStreakFreeze) {
      setIsBuyingFreeze(true);
      onBuyStreakFreeze();
      setTimeout(() => {
        setHasStreakFreeze(true);
        setIsBuyingFreeze(false);
      }, 600);
    }
  };

  
  useEffect(() => {
    let start = 0;
    const duration = 1500; // ms
    const increment = reliabilityDays / (duration / 16); // 60fps
    
    if (reliabilityDays === 0) {
      setAnimatedDays(0);
      return;
    }
    
    const timer = setInterval(() => {
      start += increment;
      if (start >= reliabilityDays) {
        clearInterval(timer);
        setAnimatedDays(reliabilityDays);
      } else {
        setAnimatedDays(Math.floor(start));
      }
    }, 16);
    
    return () => clearInterval(timer);
  }, [reliabilityDays]);

  // Calculate active and past pacts
  const activePacts = pacts.filter(p => p.status === 'active' || p.status === 'locked');
  const pastPacts = pacts.filter(p => p.status === 'completed' || p.status === 'forfeited');

  return (
    <div className="flex-1 overflow-y-auto no-scrollbar pb-24 relative z-10 px-5">
      {/* Global Score Circular Meter Section */}
      <div className="flex flex-col items-center justify-center my-8 relative">
        <div className="relative w-32 h-32 flex items-center justify-center mb-2">
          {/* Internal App Logo with simple Welcome-style animation */}
          <div className="flex flex-col items-center justify-center text-center z-10">
            <Mascot type="welcome" className="w-28 h-28" />
          </div>
        </div>

        {/* Floating background coordinates for tech look */}
        <div className="absolute -bottom-2 text-[8px] font-mono text-black/25">
          SYS_CALIBRATION_COEF // ACTIVE.02
        </div>
      </div>

      {/* Gamification / 60-Day Streak Section */}
      <div className="mb-8 mt-2">
        <div className={`duo-card p-5 relative overflow-hidden bg-brand-orange/5 ${isCheckingIn ? 'animate-spark-growth' : ''} ${isInDanger ? 'border-red-500/30' : ''}`}>
          <div className="absolute top-4 right-4 z-0">
             <div className="w-16 h-16 rounded-full bg-brand-orange/10 flex items-center justify-center animate-pulse">
               <Gift className="w-8 h-8 text-brand-orange animate-bounce" />
             </div>
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-1">
              <span className={`font-mono text-[10px] ${isInDanger ? 'text-red-500' : 'text-brand-orange'} uppercase tracking-widest font-bold`}>
                {isInDanger ? 'STREAK IN DANGER' : 'Daily Pact Challenge'}
              </span>
              {!isInDanger && (
                <span className="bg-brand-orange text-[#fff] text-[9px] font-bold px-1.5 py-0.5 rounded-sm uppercase tracking-wider">
                  PROMO
                </span>
              )}
            </div>
            
            <h3 className="font-sans font-bold text-lg text-black mb-1">60-Day Protocol</h3>
            <p className="font-sans text-[11px] text-black/60 mb-4 max-w-[75%] leading-snug">
              {isInDanger 
                ? 'Check in now or use a Streak Freeze to save your protocol!' 
                : 'Pact daily for 60 consecutive days and earn exclusive Pakka Company goodies like T-shirts, premium water bottles, and more!'}
            </p>
            
            {/* Progress visualization */}
            <div className="w-full">
              <div className="flex justify-between font-mono text-[9px] text-black/50 mb-1.5 font-bold">
                <span>{animatedDays} DAYS</span>
                <span>60 DAYS</span>
              </div>
              <div className="w-full h-3 bg-black/10 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-1000 relative ${isInDanger ? 'bg-red-500' : 'bg-brand-orange'}`}
                  style={{ width: `${Math.min((animatedDays / 60) * 100, 100)}%` }}
                >
                  <div className="absolute inset-0 bg-white/20 w-full animate-[shimmer_2s_infinite]" />
                </div>
              </div>
              {reliabilityDays >= 60 ? (
                <p className="font-sans text-[10px] text-emerald-600 font-bold mt-2 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Challenge Complete! Check notifications to claim.
                </p>
              ) : (
                <p className={`font-sans text-[10px] font-bold mt-2 ${isInDanger ? 'text-red-500 animate-pulse' : 'text-brand-orange'}`}>
                  {60 - animatedDays} days left to claim your reward.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Analytics Summary Panels */}
      {pacts.length > 0 ? (
        <div className="space-y-4 mb-8">
          <div className="grid grid-cols-2 gap-4">
            {/* Card 1: Reliability Days */}
            <div 
              className="duo-card relative p-4"
            >
              <CardCorners color="border-black/10" />
              <span className="font-mono text-[10px] text-black/50 uppercase tracking-widest block mb-1">
                Reliability
              </span>
              <div className="flex items-baseline gap-1 mt-2">
                <span className="font-sans font-bold text-3xl text-black tracking-tight">
                  {animatedDays}
                </span>
                <span className="font-mono text-xs text-black/40 font-medium">DAYS</span>
              </div>
              <div className="absolute top-3 right-3 text-emerald-600">
                <Flame className="w-4 h-4 fill-emerald-500/20" />
              </div>
            </div>

            {/* Card 2: Pact Coins */}
            <div 
              className="bg-blue-500/5 border border-blue-500/10 relative rounded-xl p-4 hover:bg-blue-500/10 transition-colors"
            >
              <CardCorners color="border-blue-500/30" />
              <span className="font-mono text-[10px] text-blue-500/70 uppercase tracking-widest block mb-1">
                Pact Coins
              </span>
              <div className="flex items-baseline gap-1 mt-2">
                <span className="font-sans font-bold text-3xl text-blue-600 tracking-tight">
                  {pactCoins}
                </span>
                <span className="font-mono text-xs text-blue-500/50 font-medium">COINS</span>
              </div>
              <div className="absolute top-3 right-3 text-blue-500">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                </svg>
              </div>
            </div>
          </div>
          
          {/* Streak Freeze Economy UI */}
          <div className="duo-card p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center border border-blue-200">
                <span className="text-xl">❄️</span>
              </div>
              <div>
                <h4 className="font-sans font-bold text-sm text-black">Streak Freeze</h4>
                <p className="font-sans text-[10px] text-black/60">Saves your streak if you miss 1 day.</p>
              </div>
            </div>
            
            <button
              onClick={handleBuyStreakFreezeAction}
              disabled={hasStreakFreeze || pactCoins < 200 || isBuyingFreeze}
              className={`px-4 py-2 rounded-xl font-bold text-xs uppercase tracking-widest transition-all
                ${hasStreakFreeze 
                  ? 'bg-blue-100 text-blue-700 opacity-80 cursor-default' 
                  : pactCoins >= 200 
                    ? 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95 shadow-md shadow-blue-600/20' 
                    : 'bg-black/5 text-black/30 cursor-not-allowed'
                }
              `}
            >
              {isBuyingFreeze ? (
                <span className="animate-pulse">Loading...</span>
              ) : hasStreakFreeze ? (
                'Equipped'
              ) : (
                <span className="flex items-center gap-1">
                  Buy for 200 <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 7l10 5 10-5-10-5z"/></svg>
                </span>
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="duo-card p-6 mb-8 relative overflow-hidden bg-white">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <TrendingUp className="w-24 h-24 text-brand-orange" />
          </div>
          <div className="relative z-10">
            <h3 className="font-sans font-bold text-lg text-black mb-2">Welcome to the Protocol</h3>
            <p className="font-sans text-sm text-black/60 mb-4 max-w-[85%]">
              Your reliability score and financial history will appear here once you draft your first pact.
            </p>
            <button 
              onClick={() => onNavigateToTab('create')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs duo-btn"
            >
              Start Your First Pact <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Habit-Whack Minigame */}
      <div className="mt-6 mb-8">
        <h3 className="font-sans font-bold text-xl text-black tracking-tight mb-4 flex items-center justify-between">
          Habit-Whack
          <span className="text-xs font-mono text-black/40 font-medium">Earn Coins</span>
        </h3>
        
        <div className="duo-card p-6 relative overflow-hidden flex flex-col items-center justify-center text-center">
          <CardCorners color="border-brand-orange/20" />
          
          <div className="mb-4">
            <span className="font-mono text-[10px] text-brand-orange uppercase tracking-[0.2em] font-semibold block mb-1">
              WHACK BAD HABITS
            </span>
            <p className="font-sans text-xs text-black/60 max-w-[80%] mx-auto">
              Tap on the bad habits as they appear. Quick reflexes earn you Pact Coins!
            </p>
          </div>

          {!gameActive && !isGameOver ? (
            <div className="py-8">
               {canPlayGame ? (
                 <button 
                  onClick={startGame}
                  className="px-6 py-3 duo-btn rounded-xl font-bold uppercase tracking-widest text-sm flex items-center gap-2"
                 >
                   <Flame className="w-4 h-4" /> Start Game ({2 - gamePlaysToday} left)
                 </button>
               ) : (
                 <div className="text-center">
                   <p className="font-sans font-bold text-sm text-black/60 mb-2">Come back tomorrow!</p>
                   <p className="font-sans text-xs text-black/40">You've played your 2 daily rounds.</p>
                 </div>
               )}
            </div>
          ) : (
            <div className="w-full max-w-[280px] mx-auto mt-2">
               <div className="flex justify-between items-center mb-4 px-2 font-mono text-sm">
                 <div className="text-brand-orange font-bold">Time: {timeLeft}s</div>
                 <div className="text-emerald-600 font-bold">Score: {score}</div>
               </div>
               
               <div className="grid grid-cols-3 gap-3 aspect-square bg-black/5 p-3 rounded-2xl">
                 {Array.from({ length: 9 }).map((_, index) => (
                   <button
                     key={index}
                     disabled={!gameActive}
                     onClick={() => whackHabit(index)}
                     className={`w-full h-full rounded-xl flex items-center justify-center transition-all ${
                       index === habitPosition && !isGameOver
                         ? 'bg-red-100 hover:bg-red-200 border-2 border-red-500 scale-105 shadow-md shadow-red-500/20' 
                         : 'bg-white border border-black/10'
                     }`}
                   >
                     {index === habitPosition && !isGameOver && (
                       <div className="animate-bounce">
                         {whackedId === index ? (
                           <div className="relative">
                             <Mascot type="cheer" className="w-12 h-12" />
                             <div className="absolute inset-0 flex items-center justify-center">
                               <span className="text-xl font-bold text-red-500 transform -rotate-12 drop-shadow-md">WHACK!</span>
                             </div>
                           </div>
                         ) : (
                           <Mascot type="sad" className="w-12 h-12" />
                         )}
                       </div>
                     )}
                   </button>
                 ))}
               </div>

               {isGameOver && (
                 <div className="mt-6 flex flex-col items-center animate-fade-in">
                   <p className="font-sans text-sm text-emerald-600 font-bold mb-3">
                     Game Over! You earned {coinsWonThisRound} Coins.
                   </p>
                   {canPlayGame ? (
                     <button 
                      onClick={startGame}
                      className="px-4 py-2 duo-btn rounded-xl font-bold uppercase tracking-widest text-xs"
                     >
                       Play Again ({2 - gamePlaysToday} left)
                     </button>
                   ) : (
                     <p className="font-sans font-bold text-xs text-black/40">Daily limit reached.</p>
                   )}
                 </div>
               )}
            </div>
          )}
        </div>
      </div>

      {/* Quick interactive feature suggestion card */}
      <div className="mt-8 bg-black text-white rounded-xl p-5 relative overflow-hidden">
        <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-radial-gradient from-brand-orange/30 to-transparent opacity-60 pointer-events-none" />
        <span className="font-mono text-[9px] text-brand-orange uppercase tracking-[0.2em] font-semibold">
          SYSTEM ALERT // MULTIPLAYER
        </span>
        <h4 className="font-sans font-bold text-base mt-1 text-white tracking-tight">
          Want higher stakes?
        </h4>
        <p className="font-sans text-xs text-white/60 mt-1 leading-relaxed max-w-[80%]">
          Create a social squad, lock capital, and get automated GPS or QR validation protocols.
        </p>
        <button 
          onClick={() => onNavigateToTab('create')}
          className="mt-4 px-4 py-2.5 text-xs duo-btn-outline flex items-center gap-1 font-bold tracking-widest uppercase border-white/20 text-white hover:bg-white/10"
        >
          Draft Protocol <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
