
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { RoomState, Player, Role, FIBONACCI_DECK, SyncMessage, Story } from './types';
import { syncService } from './services/sync';
import { PokerCard } from './components/PokerCard';
import { AgileCoachPanel } from './components/AgileCoachPanel';
import { PhysicalDeckSpecs } from './components/PhysicalDeckSpecs';
import { HelpModal } from './components/HelpModal';

const App: React.FC = () => {
  const [userId] = useState(() => `u-${Math.random().toString(36).substr(2, 9)}`);
  const [userName, setUserName] = useState('');
  const [userRole, setUserRole] = useState<Role>('developer');
  const [hasJoined, setHasJoined] = useState(false);
  const [view, setView] = useState<'poker' | 'specs'>('poker');
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  const [state, setState] = useState<RoomState>({
    roomId: 'default-room',
    status: 'voting',
    currentStory: {
      id: 's-1',
      title: 'Initial Feature Discussion',
      description: 'Define the scope for the next sprint iteration.',
      estimate: null,
      createdAt: Date.now()
    },
    players: [],
    history: []
  });

  // Ref to hold the latest state for the sync listener to avoid stale closures
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Persistent Subscription Logic
  useEffect(() => {
    const cleanup = syncService.subscribe((msg: SyncMessage) => {
      // Ignore messages from self
      if (msg.senderId === userId) return;

      console.log('Received message:', msg.type, msg.payload);

      switch (msg.type) {
        case 'STATE_UPDATE':
          setState(msg.payload);
          break;
        case 'REQUEST_STATE':
          // If we have other players or have joined, share our current state
          if (stateRef.current.players.length > 0) {
            syncService.broadcastState(stateRef.current, userId);
          }
          break;
        case 'JOIN':
          setState(prev => {
            const exists = prev.players.find(p => p.id === msg.payload.id);
            if (exists) return prev;
            const newState = { ...prev, players: [...prev.players, msg.payload] };
            // Broadcast the updated state to everyone, including the joiner
            syncService.broadcastState(newState, userId);
            return newState;
          });
          break;
        case 'VOTE':
          setState(prev => {
            const newState = {
              ...prev,
              players: prev.players.map(p => p.id === msg.payload.userId ? { ...p, vote: msg.payload.vote } : p)
            };
            return newState;
          });
          break;
        case 'REVEAL':
          setState(prev => ({ ...prev, status: 'revealed' }));
          break;
        case 'RESET':
          setState(prev => ({
            ...prev,
            status: 'voting',
            players: prev.players.map(p => ({ ...p, vote: null }))
          }));
          break;
        case 'UPDATE_STORY':
          setState(msg.payload);
          break;
      }
    });

    // Request current state from other tabs immediately on mount
    syncService.publish({ type: 'REQUEST_STATE', payload: null, senderId: userId });

    return cleanup;
  }, [userId]); // Only depend on userId

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName) return;
    const newPlayer: Player = { id: userId, name: userName, role: userRole, vote: null, connected: true };
    
    setState(prev => {
      const newState = { ...prev, players: [...prev.players, newPlayer] };
      // Notify others that we've joined
      syncService.publish({ type: 'JOIN', payload: newPlayer, senderId: userId });
      return newState;
    });
    setHasJoined(true);
  };

  const submitVote = (voteValue: string) => {
    setState(prev => {
      const newState = {
        ...prev,
        players: prev.players.map(p => p.id === userId ? { ...p, vote: voteValue } : p)
      };
      // Broadcast specific vote action
      syncService.publish({ type: 'VOTE', payload: { userId, vote: voteValue }, senderId: userId });
      return newState;
    });
  };

  const revealVotes = () => {
    setState(prev => {
      const newState: RoomState = { ...prev, status: 'revealed' };
      syncService.publish({ type: 'REVEAL', payload: null, senderId: userId });
      return newState;
    });
  };

  const resetVotes = () => {
    setState(prev => {
      const newState: RoomState = {
        ...prev,
        status: 'voting',
        players: prev.players.map(p => ({ ...p, vote: null }))
      };
      syncService.publish({ type: 'RESET', payload: null, senderId: userId });
      return newState;
    });
  };

  const nextStory = () => {
    const title = prompt("Enter next story title:");
    if (!title) return;
    
    setState(prev => {
      const historyEntry = prev.currentStory ? [{ ...prev.currentStory, estimate: calculateAverage(prev.players) }] : [];
      const newState: RoomState = {
        ...prev,
        status: 'voting',
        players: prev.players.map(p => ({ ...p, vote: null })),
        currentStory: {
          id: `s-${Date.now()}`,
          title,
          description: '',
          estimate: null,
          createdAt: Date.now()
        },
        history: [...historyEntry, ...prev.history]
      };
      syncService.publish({ type: 'UPDATE_STORY', payload: newState, senderId: userId });
      return newState;
    });
  };

  const calculateAverage = (players: Player[]) => {
    const numericVotes = players.map(p => parseInt(p.vote || '0')).filter(v => !isNaN(v) && v > 0);
    if (numericVotes.length === 0) return '0';
    return (numericVotes.reduce((a, b) => a + b, 0) / numericVotes.length).toFixed(1);
  };

  const currentPlayer = state.players.find(p => p.id === userId);
  const everyoneVoted = state.players.length > 0 && state.players.every(p => p.vote !== null);
  const activeVotes = state.players.map(p => p.vote).filter((v): v is string => v !== null);

  if (!hasJoined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-10 border border-slate-100">
          <div className="text-center mb-8">
            <h1 className="text-5xl font-accent text-indigo-600 mb-2">ZENPOKER</h1>
            <p className="text-slate-500 font-medium">Professional Agile Estimation</p>
          </div>
          <form onSubmit={handleJoin} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Your Name</label>
              <input 
                type="text" 
                value={userName}
                onChange={e => setUserName(e.target.value)}
                placeholder="Enter display name..."
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Role</label>
              <div className="grid grid-cols-2 gap-4">
                <button 
                  type="button"
                  onClick={() => setUserRole('developer')}
                  className={`py-3 px-4 rounded-xl border-2 transition-all font-medium ${userRole === 'developer' ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-100 text-slate-500'}`}
                >
                  Developer
                </button>
                <button 
                  type="button"
                  onClick={() => setUserRole('facilitator')}
                  className={`py-3 px-4 rounded-xl border-2 transition-all font-medium ${userRole === 'facilitator' ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-100 text-slate-500'}`}
                >
                  Scrum Master
                </button>
              </div>
            </div>
            <button 
              type="submit"
              className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
            >
              Enter Session
            </button>
          </form>
          <div className="mt-8 p-4 bg-indigo-50 rounded-2xl text-center">
            <p className="text-xs text-indigo-700 font-semibold mb-1">PRO TIP</p>
            <p className="text-[11px] text-indigo-600 leading-relaxed">
              Open this URL in a <b>new tab</b> or another window to simulate multiple team members.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
      
      {/* Header */}
      <header className="no-print bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <h1 className="text-3xl font-accent text-indigo-600 cursor-pointer" onClick={() => setView('poker')}>ZENPOKER</h1>
            <nav className="hidden md:flex items-center gap-6">
              <button 
                onClick={() => setView('poker')}
                className={`text-sm font-semibold transition-colors ${view === 'poker' ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}
              >
                Poker Board
              </button>
              <button 
                onClick={() => setView('specs')}
                className={`text-sm font-semibold transition-colors ${view === 'specs' ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}
              >
                Physical Deck Specs
              </button>
            </nav>
          </div>
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setIsHelpOpen(true)}
              className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 transition-colors group"
              title="How to use"
            >
              <span className="text-[10px] uppercase font-bold tracking-widest hidden lg:block opacity-0 group-hover:opacity-100 transition-opacity">Guide</span>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </button>
            <div className="flex items-center gap-4 border-l border-slate-100 pl-6">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-bold text-slate-900">{userName}</p>
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">{userRole}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-indigo-100 border-2 border-indigo-600 flex items-center justify-center text-indigo-700 font-bold uppercase">
                {userName[0]}
              </div>
            </div>
          </div>
        </div>
      </header>

      {view === 'specs' ? (
        <PhysicalDeckSpecs />
      ) : (
        <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
          <div className="grid lg:grid-cols-12 gap-10">
            {/* Left Column: Board */}
            <div className="lg:col-span-8 space-y-8">
              {/* Story Banner */}
              <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="inline-block px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-[10px] font-bold uppercase tracking-wider mb-2">Current Story</span>
                    <h2 className="text-3xl font-bold text-slate-900">{state.currentStory?.title}</h2>
                  </div>
                  {userRole === 'facilitator' && (
                    <button 
                      onClick={nextStory}
                      className="px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-semibold hover:bg-slate-800 transition-colors"
                    >
                      New Story
                    </button>
                  )}
                </div>
                <p className="text-slate-500 leading-relaxed max-w-2xl">
                  {state.currentStory?.description || 'Facilitator hasn\'t provided a detailed description yet. Ready to estimate based on the title.'}
                </p>
                
                <AgileCoachPanel 
                  title={state.currentStory?.title || ''}
                  description={state.currentStory?.description || ''}
                  votes={activeVotes}
                  active={state.status === 'revealed'}
                />
              </div>

              {/* Table / Players */}
              <div className="bg-indigo-900 rounded-[3rem] p-12 min-h-[400px] relative shadow-2xl overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none">
                  <div className="absolute top-0 left-0 w-64 h-64 bg-indigo-400 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2"></div>
                  <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-500 rounded-full blur-[120px] translate-x-1/3 translate-y-1/3"></div>
                </div>

                <div className="relative z-10 flex flex-wrap justify-center gap-10">
                  {state.players.length === 0 && (
                    <p className="text-indigo-300 font-medium italic mt-20">Waiting for players to join the table...</p>
                  )}
                  {state.players.map(player => (
                    <div key={player.id} className="flex flex-col items-center gap-4">
                      <div className="relative">
                        <PokerCard 
                          value={player.vote || ''} 
                          isRevealed={state.status === 'revealed'} 
                          isHidden={player.vote === null}
                          size="md"
                        />
                        {player.id === userId && (
                          <div className="absolute -top-2 -right-2 bg-indigo-500 text-white text-[10px] px-2 py-1 rounded-full font-bold shadow-lg">YOU</div>
                        )}
                      </div>
                      <div className="text-center">
                        <p className="text-white font-bold text-sm tracking-wide">{player.name}</p>
                        <p className={`text-[10px] font-bold uppercase tracking-widest ${player.vote ? 'text-emerald-400' : 'text-indigo-400'}`}>
                          {player.vote ? 'Voted' : 'Thinking...'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Table Center Controls */}
                {userRole === 'facilitator' && state.players.length > 0 && (
                  <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-4">
                    {state.status === 'voting' ? (
                      <button 
                        onClick={revealVotes}
                        disabled={!everyoneVoted}
                        className={`px-8 py-4 rounded-2xl font-bold transition-all shadow-xl ${everyoneVoted ? 'bg-white text-indigo-900 scale-105' : 'bg-white/10 text-white/40 cursor-not-allowed'}`}
                      >
                        Reveal All Cards
                      </button>
                    ) : (
                      <button 
                        onClick={resetVotes}
                        className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-500 transition-all shadow-xl"
                      >
                        Start Next Round
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Card Deck Selector */}
              {userRole === 'developer' && state.status === 'voting' && (
                <div className="bg-white p-10 rounded-[2.5rem] shadow-lg border border-slate-100">
                  <h3 className="text-xl font-bold text-slate-800 mb-8 text-center uppercase tracking-widest">Select Your Estimate</h3>
                  <div className="flex flex-wrap justify-center gap-4">
                    {FIBONACCI_DECK.map(val => (
                      <PokerCard 
                        key={val} 
                        value={val} 
                        isSelected={currentPlayer?.vote === val}
                        onClick={() => submitVote(val)}
                        size="md"
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: History & Stats */}
            <div className="lg:col-span-4 space-y-8">
              <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
                <h3 className="text-lg font-bold text-slate-900 mb-6">Session Stats</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-2xl">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Players</p>
                    <p className="text-2xl font-accent text-slate-900">{state.players.length}</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Status</p>
                    <p className={`text-sm font-bold capitalize ${state.status === 'voting' ? 'text-amber-500' : 'text-emerald-500'}`}>{state.status}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 max-h-[500px] overflow-y-auto">
                <h3 className="text-lg font-bold text-slate-900 mb-6">Recent Estimates</h3>
                <div className="space-y-4">
                  {state.history.length === 0 ? (
                    <div className="text-center py-10">
                      <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 opacity-50">
                        <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <p className="text-sm text-slate-400">No history yet</p>
                    </div>
                  ) : (
                    state.history.map(item => (
                      <div key={item.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-colors cursor-help group">
                        <div className="overflow-hidden">
                          <p className="text-sm font-bold text-slate-900 truncate pr-2">{item.title}</p>
                          <p className="text-[10px] text-slate-400">{new Date(item.createdAt).toLocaleTimeString()}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-accent text-indigo-600 shadow-sm group-hover:border-indigo-300">
                          {item.estimate}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* Footer / Info */}
      <footer className="no-print bg-white border-t border-slate-200 py-10 mt-20">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-sm text-slate-400 font-medium mb-4">ZENPOKER v1.1 • Agile Collaboration Engine</p>
          <div className="flex justify-center gap-8">
             <a href="#" className="text-xs font-bold text-indigo-600 hover:text-indigo-800 uppercase tracking-widest">Feedback</a>
             <a href="#" className="text-xs font-bold text-indigo-600 hover:text-indigo-800 uppercase tracking-widest">Documentation</a>
             <a href="#" className="text-xs font-bold text-indigo-600 hover:text-indigo-800 uppercase tracking-widest">Team Settings</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
