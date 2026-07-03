import React, { useState } from 'react';
import { ClipboardList, ArrowRight, User, Users, CheckCircle2, XCircle, Clock, Calendar } from 'lucide-react';
import { CardCorners } from './BackgroundGrid';
import { Pact } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

interface PactsScreenProps {
  onBack: () => void;
  pacts: Pact[];
  onNavigateToCreate: () => void;
}

export default function PactsScreen({ onBack, pacts, onNavigateToCreate }: PactsScreenProps) {
  const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');

  const activePacts = pacts.filter(p => p.status === 'active' || p.status === 'locked');
  const pastPacts = pacts.filter(p => p.status === 'completed' || p.status === 'forfeited');

  return (
    <div className="flex-1 flex flex-col bg-neutral-100 overflow-hidden relative z-10 pt-4">
      {/* Header */}
      <div className="px-5 mb-4 shrink-0">
        <div className="flex items-center gap-2 mb-2">
          <ClipboardList className="w-6 h-6 text-brand-orange" />
          <h1 className="font-sans font-black text-2xl tracking-tighter text-black">
            Pacts<span className="text-brand-orange">.</span>
          </h1>
        </div>
        <p className="font-sans text-xs text-black/60 max-w-[280px]">
          Manage your active commitments and review your past protocols.
        </p>
      </div>

      {/* Tabs */}
      <div className="px-5 mb-4 shrink-0">
        <div className="bg-black/5 p-1 rounded-2xl flex gap-1 relative">
          <button
            onClick={() => setActiveTab('active')}
            className={`flex-1 py-2 rounded-xl font-bold font-sans text-sm transition-colors relative z-10 ${
              activeTab === 'active' ? 'text-black' : 'text-black/50 hover:text-black/70'
            }`}
          >
            Active
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-2 rounded-xl font-bold font-sans text-sm transition-colors relative z-10 ${
              activeTab === 'history' ? 'text-black' : 'text-black/50 hover:text-black/70'
            }`}
          >
            History
          </button>
          
          {/* Animated Tab Background */}
          <motion.div
            className="absolute top-1 bottom-1 w-[calc(50%-6px)] bg-white rounded-xl shadow-sm border border-black/5 z-0"
            animate={{
              left: activeTab === 'active' ? '4px' : 'calc(50% + 2px)'
            }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          />
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: activeTab === 'active' ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: activeTab === 'active' ? 20 : -20 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            {activeTab === 'active' && (
              <>
                {activePacts.length === 0 ? (
                  <div className="bg-white border border-black/[0.04] rounded-2xl p-8 text-center flex flex-col items-center justify-center mt-8 shadow-sm">
                    <div className="w-16 h-16 bg-black/5 rounded-full flex items-center justify-center mb-4">
                      <Clock className="w-8 h-8 text-black/20" />
                    </div>
                    <h3 className="font-sans font-bold text-lg text-black mb-2">No Active Pacts</h3>
                    <p className="font-sans text-sm text-black/50 mb-6">You don't have any ongoing commitments right now.</p>
                    <button 
                      onClick={onNavigateToCreate}
                      className="duo-btn px-6 py-3 rounded-xl font-bold text-sm tracking-wide flex items-center gap-2"
                    >
                      <ClipboardList className="w-4 h-4" />
                      Create a Pact
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activePacts.map((pact, i) => (
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        key={pact.id} 
                        className="duo-card p-5 relative group overflow-hidden bg-white"
                      >
                        <CardCorners color="border-black/10" />
                        
                        {/* Status Indicator */}
                        <div className="absolute top-0 right-0 w-16 h-16 overflow-hidden">
                          <div className={`absolute top-0 right-0 w-2 h-2 rounded-full m-4 ${
                            pact.status === 'locked' ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'
                          }`} />
                        </div>

                        <div className="flex flex-col gap-4">
                          <div>
                            <span className="font-mono text-[10px] text-brand-orange uppercase tracking-widest font-bold mb-1 block">
                              {pact.status === 'locked' ? 'LOCKED & ACTIVE' : 'OPEN'}
                            </span>
                            <h4 className="font-sans font-black text-xl text-black tracking-tight">{pact.title}</h4>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <div className="bg-black/5 rounded-lg px-3 py-2 flex items-center gap-2">
                              {pact.isSolo ? <User className="w-4 h-4 text-black/50" /> : <Users className="w-4 h-4 text-black/50" />}
                              <span className="font-sans text-xs font-bold text-black/70">
                                {pact.isSolo ? 'Solo Pact' : `${pact.membersCount} Members`}
                              </span>
                            </div>
                            
                            <div className="bg-black/5 rounded-lg px-3 py-2 flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-black/50" />
                              <span className="font-sans text-xs font-bold text-black/70">
                                {pact.frequency}
                              </span>
                            </div>

                            <div className="bg-red-500/10 rounded-lg px-3 py-2 flex items-center gap-2">
                              <span className="font-sans text-xs font-bold text-red-600">
                                Stake: ₹{pact.stakeAmount}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Interactive overlay on hover */}
                        <div className="absolute inset-0 bg-black/0 hover:bg-black/5 transition-colors cursor-pointer flex items-center justify-end pr-5 opacity-0 group-hover:opacity-100">
                          <div className="w-10 h-10 bg-white shadow-md rounded-full flex items-center justify-center transform translate-x-4 group-hover:translate-x-0 transition-all">
                            <ArrowRight className="w-5 h-5 text-black" />
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </>
            )}

            {activeTab === 'history' && (
              <>
                {pastPacts.length === 0 ? (
                  <div className="bg-white border border-black/[0.04] rounded-2xl p-8 text-center flex flex-col items-center justify-center mt-8 shadow-sm">
                    <div className="w-16 h-16 bg-black/5 rounded-full flex items-center justify-center mb-4">
                      <Calendar className="w-8 h-8 text-black/20" />
                    </div>
                    <h3 className="font-sans font-bold text-lg text-black mb-2">No Past Pacts</h3>
                    <p className="font-sans text-sm text-black/50">Your completed and forfeited pacts will appear here.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pastPacts.map((pact, i) => {
                      const isSuccess = pact.status === 'completed';
                      return (
                        <motion.div 
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.1 }}
                          key={pact.id} 
                          className={`duo-card p-5 relative overflow-hidden ${
                            isSuccess ? 'bg-emerald-50/50 border-emerald-500/20' : 'bg-red-50/50 border-red-500/20'
                          }`}
                        >
                          <CardCorners color={isSuccess ? 'border-emerald-500/30' : 'border-red-500/30'} />
                          
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                {isSuccess ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                ) : (
                                  <XCircle className="w-4 h-4 text-red-600" />
                                )}
                                <span className={`font-mono text-[10px] font-bold uppercase tracking-widest ${
                                  isSuccess ? 'text-emerald-700' : 'text-red-700'
                                }`}>
                                  {isSuccess ? 'Successfully Completed' : 'Protocol Breached'}
                                </span>
                              </div>
                              <h4 className={`font-sans font-black text-lg tracking-tight ${
                                isSuccess ? 'text-emerald-900' : 'text-red-900'
                              }`}>{pact.title}</h4>
                            </div>
                            
                            <div className={`px-3 py-1.5 rounded-lg border flex flex-col items-end ${
                              isSuccess ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-red-500/10 border-red-500/20'
                            }`}>
                              <span className={`font-mono text-[10px] font-bold uppercase ${
                                isSuccess ? 'text-emerald-600' : 'text-red-600'
                              }`}>
                                {isSuccess ? 'Saved' : 'Lost'}
                              </span>
                              <span className={`font-sans font-black ${
                                isSuccess ? 'text-emerald-700' : 'text-red-700'
                              }`}>
                                ₹{pact.stakeAmount}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
