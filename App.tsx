import React, { useState, useEffect, useRef } from 'react';
import Layout from './components/Layout';
import StatusBadge from './components/StatusBadge';
import { GameSession, FinalScore } from './types';
import * as gameService from './services/gameService';
import { MAX_TURNS } from './constants';

// --- Screen Components ---

// 1. Home Screen
const HomeScreen: React.FC<{ onStart: () => void; loading: boolean }> = ({ onStart, loading }) => (
  <div className="flex flex-col items-center justify-center h-full p-8 text-center space-y-8 flex-1">
    <div>
      <h1 className="text-4xl font-bold text-amber-500 mb-2 tracking-widest">漂流記</h1>
      <p className="text-stone-400 text-sm">ISLAND SURVIVOR AI</p>
    </div>
    
    <div className="space-y-4 text-stone-300 text-sm leading-relaxed">
      <p>気がつくと、あなたは無人島の砂浜にいた。</p>
      <p>手元にあるのはわずかな記憶と、生き残る意志だけ。</p>
      <p>AIゲームマスターとの対話で、<br/>過酷な20ターンを生き延びろ。</p>
    </div>

    <button
      onClick={onStart}
      disabled={loading}
      className="w-full py-4 bg-amber-700 hover:bg-amber-600 disabled:bg-stone-600 text-white font-bold rounded-lg transition-all shadow-lg active:scale-95 flex justify-center items-center"
    >
      {loading ? (
        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      ) : "物語を始める"}
    </button>
  </div>
);

// 2. Play Screen
const PlayScreen: React.FC<{ 
  session: GameSession; 
  onAction: (input: string) => void; 
  loading: boolean;
}> = ({ session, onAction, loading }) => {
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [session.logs]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    onAction(input);
    setInput("");
  };

  const lastLog = session.logs[session.logs.length - 1];
  const { player } = session;

  return (
    <div className="flex flex-col h-full absolute inset-0">
      {/* Header Stats */}
      <div className="bg-stone-900 p-4 border-b border-stone-700 shadow-md z-10">
        <div className="flex justify-between items-end mb-2">
          <div className="text-xs text-stone-400">TURN <span className="text-xl font-bold text-stone-100">{player.turn}</span>/{MAX_TURNS}</div>
          <div className="text-xs text-stone-400">{player.currentTime}</div>
        </div>
        
        {/* Bars */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 text-xs font-bold text-red-400">HP</span>
            <div className="flex-1 h-2 bg-stone-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-red-600 transition-all duration-500" 
                style={{ width: `${Math.max(0, player.hp)}%` }}
              />
            </div>
            <span className="w-8 text-xs text-right">{player.hp}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-8 text-xs font-bold text-blue-400">SAN</span>
            <div className="flex-1 h-2 bg-stone-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-600 transition-all duration-500" 
                style={{ width: `${Math.max(0, player.san)}%` }}
              />
            </div>
            <span className="w-8 text-xs text-right">{player.san}</span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-6 bg-stone-800 scroll-smooth"
      >
        {session.logs.length === 0 ? (
           <div className="text-stone-400 italic text-center mt-10">
             <p className="mb-4">目が覚めると、潮の香りが鼻をついた。</p>
             <p>波の音が絶え間なく響いている。</p>
             <p>さて、どうする？</p>
           </div>
        ) : (
          session.logs.map((log, idx) => (
            <div key={idx} className="space-y-2 fade-in">
              <div className="flex justify-end">
                <div className="bg-stone-700 text-stone-200 px-3 py-2 rounded-l-xl rounded-tr-xl text-sm max-w-[80%] shadow-sm">
                  {log.userInput}
                </div>
              </div>
              <div className="flex justify-start">
                <div className="bg-stone-900/50 border border-stone-700 text-stone-300 rounded-r-xl rounded-tl-xl text-sm leading-relaxed shadow-sm w-full overflow-hidden">
                  {log.imageUrl && (
                    <img 
                      src={log.imageUrl} 
                      alt="Scene" 
                      className="w-full h-48 sm:h-64 object-cover object-center border-b border-stone-700/50 opacity-90" 
                    />
                  )}
                  <div className="px-4 py-3">
                    <p>{log.description}</p>
                    {(log.hpChange !== 0 || log.sanChange !== 0) && (
                      <div className="mt-2 flex gap-3 text-xs font-mono opacity-80 border-t border-stone-700/50 pt-2">
                        {log.hpChange !== 0 && (
                          <span className={log.hpChange > 0 ? 'text-green-400' : 'text-red-400'}>
                            HP {log.hpChange > 0 ? '+' : ''}{log.hpChange}
                          </span>
                        )}
                        {log.sanChange !== 0 && (
                          <span className={log.sanChange > 0 ? 'text-blue-400' : 'text-purple-400'}>
                            SAN {log.sanChange > 0 ? '+' : ''}{log.sanChange}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
        
        {/* Current Status/Items List at bottom of log area */}
        <div className="pt-4 border-t border-stone-700/50">
           <div className="flex flex-wrap">
             {player.statusLabels.map((s, i) => <StatusBadge key={`s-${i}`} label={s} type="status" />)}
             {player.items.map((it, i) => <StatusBadge key={`i-${i}`} label={it} type="item" />)}
           </div>
        </div>
        
        {/* Spacer for sticky footer */}
        <div className="h-20"></div>
      </div>

      {/* Input Footer */}
      <div className="absolute bottom-0 left-0 right-0 bg-stone-900 border-t border-stone-700 p-3">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            placeholder="どうする？（例：辺りを調べる、水を飲む）"
            className="flex-1 bg-stone-800 border border-stone-600 text-stone-100 rounded-lg px-4 py-3 focus:outline-none focus:border-amber-600 placeholder-stone-500 text-sm"
            autoFocus
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="bg-amber-700 hover:bg-amber-600 disabled:bg-stone-700 text-white font-bold rounded-lg px-4 transition-colors text-sm whitespace-nowrap"
          >
            {loading ? "..." : "行動"}
          </button>
        </form>
      </div>
    </div>
  );
};

// 3. Result Screen
const ResultScreen: React.FC<{ 
  result: GameSession['result']; 
  onRetry: () => void; 
}> = ({ result, onRetry }) => {
  if (!result) return null;

  const getScoreColor = (score: FinalScore) => {
    if (score.includes('s') || score.includes('a')) return 'text-amber-400';
    if (score.includes('b')) return 'text-blue-400';
    return 'text-stone-400';
  };

  return (
    <div className="flex flex-col items-center justify-between h-full p-6 text-center animate-fade-in bg-stone-900/95">
      <div className="flex-1 flex flex-col justify-center items-center space-y-6 w-full">
        <div>
          <h2 className="text-stone-500 text-sm font-bold tracking-widest mb-2">RESULT</h2>
          <div className={`text-6xl font-black ${getScoreColor(result.score)}`}>
            {result.score.toUpperCase()}
          </div>
        </div>

        <div className="w-full border-t border-b border-stone-700 py-6 my-4">
          <h3 className="text-xl font-bold text-stone-200 mb-4">{result.endingTitle}</h3>
          <p className="text-stone-400 text-sm leading-7 text-justify px-2">
            {result.endingDescription}
          </p>
        </div>

        <div className="bg-stone-800/50 rounded p-4 w-full">
          <h4 className="text-xs text-stone-500 font-bold mb-2 uppercase">Score Reason</h4>
          <p className="text-stone-300 text-xs">{result.scoreReason}</p>
        </div>
      </div>

      <button
        onClick={onRetry}
        className="w-full py-4 bg-stone-700 hover:bg-stone-600 text-stone-200 font-bold rounded-lg transition-all mt-4"
      >
        タイトルへ戻る
      </button>
    </div>
  );
};


// --- Main App Logic ---

type Screen = 'home' | 'play' | 'result';

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [session, setSession] = useState<GameSession | null>(null);
  const [loading, setLoading] = useState(false);

  // Start new game
  const handleStart = async () => {
    setLoading(true);
    try {
      const newSession = await gameService.startGame();
      setSession(newSession);
      setScreen('play');
    } catch (e) {
      console.error(e);
      alert("開始できませんでした");
    } finally {
      setLoading(false);
    }
  };

  // Handle turn action
  const handleAction = async (input: string) => {
    if (!session) return;
    setLoading(true);
    try {
      const updatedSession = await gameService.processTurn(session.sessionId, input);
      setSession(updatedSession);
      
      if (updatedSession.player.isFinished) {
        setScreen('result');
      }
    } catch (e) {
      console.error(e);
      // In a real app, handle error gracefully
    } finally {
      setLoading(false);
    }
  };

  // Retry (Reset)
  const handleRetry = () => {
    setSession(null);
    setScreen('home');
  };

  return (
    <Layout>
      {screen === 'home' && (
        <HomeScreen onStart={handleStart} loading={loading} />
      )}
      
      {screen === 'play' && session && (
        <PlayScreen 
          session={session} 
          onAction={handleAction} 
          loading={loading} 
        />
      )}
      
      {screen === 'result' && session && session.result && (
        <ResultScreen 
          result={session.result} 
          onRetry={handleRetry} 
        />
      )}
    </Layout>
  );
}