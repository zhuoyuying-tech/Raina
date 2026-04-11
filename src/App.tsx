/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  Diamond, 
  Club, 
  Spade, 
  RotateCcw, 
  Trophy, 
  User, 
  Cpu,
  Info,
  ChevronRight,
  PawPrint,
  Coffee,
  Moon,
  Sun,
  Wind
} from 'lucide-react';
import { Card, Suit, Rank, GameTurn, GameWinner, SUITS, RANKS } from './types';

// --- Utilities ---

const createDeck = (): Card[] => {
  const deck: Card[] = [];
  SUITS.forEach(suit => {
    RANKS.forEach(rank => {
      deck.push({ id: `${suit}-${rank}`, suit, rank });
    });
  });
  return deck;
};

const shuffle = (array: any[]) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

// --- Components ---

const SuitIcon = ({ suit, className = "" }: { suit: Suit, className?: string }) => {
  switch (suit) {
    case 'hearts': return <Heart className={`text-red-500 fill-red-500 ${className}`} />;
    case 'diamonds': return <Diamond className={`text-red-500 fill-red-500 ${className}`} />;
    case 'clubs': return <Club className={`text-slate-800 fill-slate-800 ${className}`} />;
    case 'spades': return <Spade className={`text-slate-800 fill-slate-800 ${className}`} />;
  }
};

interface CardComponentProps {
  card: Card;
  isFaceUp?: boolean;
  onClick?: () => void;
  isPlayable?: boolean;
  isSmall?: boolean;
  className?: string;
}

const CardComponent = ({ 
  card, 
  isFaceUp = true, 
  onClick, 
  isPlayable = false,
  isSmall = false,
  className = ""
}: CardComponentProps) => {
  const isRed = card.suit === 'hearts' || card.suit === 'diamonds';
  
  return (
    <motion.div
      layoutId={card.id}
      whileHover={isPlayable ? { y: -20, scale: 1.05 } : {}}
      whileTap={isPlayable ? { scale: 0.95 } : {}}
      onClick={isPlayable ? onClick : undefined}
      className={`
        relative rounded-xl shadow-lg border-2 flex flex-col items-center justify-center cursor-default select-none
        ${isSmall ? 'w-16 h-24' : 'w-24 h-36 md:w-32 md:h-48'}
        ${isFaceUp ? 'bg-white border-slate-200' : 'bg-blue-900 border-blue-700'}
        ${isPlayable ? 'cursor-pointer hover:border-yellow-400 ring-offset-2 hover:ring-2 ring-yellow-400' : ''}
        ${className}
      `}
    >
      {isFaceUp ? (
        <>
          <div className={`absolute top-2 left-2 flex flex-col items-center ${isRed ? 'text-red-500' : 'text-slate-800'}`}>
            <span className="text-lg font-bold leading-none">{card.rank}</span>
            <SuitIcon suit={card.suit} className="w-4 h-4" />
          </div>
          
          <div className="flex items-center justify-center">
            <SuitIcon suit={card.suit} className={isSmall ? 'w-8 h-8' : 'w-12 h-12 md:w-16 md:h-16'} />
          </div>
          
          <div className={`absolute bottom-2 right-2 flex flex-col items-center rotate-180 ${isRed ? 'text-red-500' : 'text-slate-800'}`}>
            <span className="text-lg font-bold leading-none">{card.rank}</span>
            <SuitIcon suit={card.suit} className="w-4 h-4" />
          </div>
        </>
      ) : (
        <div className="w-full h-full flex items-center justify-center overflow-hidden rounded-lg">
          <div className="w-full h-full opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-white/20 rounded-full flex items-center justify-center">
              <span className="text-white/40 font-black text-2xl">M</span>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

// --- Main Game Component ---

export default function App() {
  const [deck, setDeck] = useState<Card[]>([]);
  const [playerHand, setPlayerHand] = useState<Card[]>([]);
  const [aiHand, setAiHand] = useState<Card[]>([]);
  const [discardPile, setDiscardPile] = useState<Card[]>([]);
  const [currentTurn, setCurrentTurn] = useState<GameTurn>('player');
  const [currentSuit, setCurrentSuit] = useState<Suit | null>(null);
  const [winner, setWinner] = useState<GameWinner>(null);
  const [isSuitPickerOpen, setIsSuitPickerOpen] = useState(false);
  const [gameMessage, setGameMessage] = useState<string>("Welcome to Max Crazy Eights!");
  const [isDealing, setIsDealing] = useState(false);
  const [isCozyMode, setIsCozyMode] = useState(false);
  const [isWindy, setIsWindy] = useState(false);
  const [showRules, setShowRules] = useState(true);

  // Simulate wind blowing in occasionally
  useEffect(() => {
    const windInterval = setInterval(() => {
      if (Math.random() > 0.7) {
        setIsWindy(true);
        setTimeout(() => setIsWindy(false), 3000);
      }
    }, 10000);
    return () => clearInterval(windInterval);
  }, []);

  // Initialize Game
  const startNewGame = useCallback(() => {
    const fullDeck = shuffle(createDeck());
    const pHand = fullDeck.splice(0, 8);
    const aHand = fullDeck.splice(0, 8);
    
    // Find a non-8 card for the first discard
    let firstDiscardIndex = 0;
    while (fullDeck[firstDiscardIndex].rank === '8' && firstDiscardIndex < fullDeck.length - 1) {
      firstDiscardIndex++;
    }
    const firstDiscard = fullDeck.splice(firstDiscardIndex, 1)[0];

    setDeck(fullDeck);
    setPlayerHand(pHand);
    setAiHand(aHand);
    setDiscardPile([firstDiscard]);
    setCurrentSuit(firstDiscard.suit);
    setCurrentTurn('player');
    setWinner(null);
    setIsSuitPickerOpen(false);
    setGameMessage("Your turn! Match the suit or rank.");
    setIsDealing(true);
    setTimeout(() => setIsDealing(false), 1500);
  }, []);

  useEffect(() => {
    startNewGame();
  }, [startNewGame]);

  const topCard = discardPile[discardPile.length - 1];

  const isValidMove = (card: Card) => {
    if (!topCard) return false;
    if (card.rank === '8') return true;
    return card.suit === currentSuit || card.rank === topCard.rank;
  };

  const handleDrawCard = (turn: GameTurn) => {
    if (deck.length === 0) {
      setGameMessage("Draw pile is empty! Turn skipped.");
      setCurrentTurn(turn === 'player' ? 'ai' : 'player');
      return;
    }

    const newDeck = [...deck];
    const drawnCard = newDeck.pop()!;
    setDeck(newDeck);

    if (turn === 'player') {
      setPlayerHand(prev => [...prev, drawnCard]);
      setGameMessage("You drew a card.");
      // Check if drawn card is playable immediately
      if (!isValidMove(drawnCard)) {
        setTimeout(() => setCurrentTurn('ai'), 1000);
      }
    } else {
      setAiHand(prev => [...prev, drawnCard]);
      setGameMessage("AI drew a card.");
      // AI logic for drawn card will be handled in AI useEffect
    }
  };

  const playCard = (card: Card, turn: GameTurn, newSuit?: Suit) => {
    if (turn === 'player') {
      setPlayerHand(prev => prev.filter(c => c.id !== card.id));
    } else {
      setAiHand(prev => prev.filter(c => c.id !== card.id));
    }

    setDiscardPile(prev => [...prev, card]);
    
    if (card.rank === '8') {
      if (turn === 'player') {
        setIsSuitPickerOpen(true);
      } else {
        // AI picks a suit (usually its most frequent suit)
        const suitCounts: Record<Suit, number> = { hearts: 0, diamonds: 0, clubs: 0, spades: 0 };
        aiHand.forEach(c => {
          if (c.id !== card.id) suitCounts[c.suit]++;
        });
        const bestSuit = (Object.keys(suitCounts) as Suit[]).reduce((a, b) => suitCounts[a] > suitCounts[b] ? a : b);
        setCurrentSuit(bestSuit);
        setGameMessage(`AI played an 8 and chose ${bestSuit}!`);
        setCurrentTurn('player');
      }
    } else {
      setCurrentSuit(card.suit);
      setGameMessage(turn === 'player' ? "Nice move!" : "AI played a card.");
      setCurrentTurn(turn === 'player' ? 'ai' : 'player');
    }
  };

  // Check for winner
  useEffect(() => {
    if (isDealing) return;
    if (playerHand.length === 0 && deck.length > 0) {
      setWinner('player');
      setGameMessage("Congratulations! You won!");
    } else if (aiHand.length === 0 && deck.length > 0) {
      setWinner('ai');
      setGameMessage("AI won! Better luck next time.");
    }
  }, [playerHand.length, aiHand.length, isDealing, deck.length]);

  // AI Turn Logic
  useEffect(() => {
    if (currentTurn === 'ai' && !winner && !isDealing) {
      const timer = setTimeout(() => {
        const playableCards = aiHand.filter(isValidMove);
        
        if (playableCards.length > 0) {
          // AI strategy: prefer non-8s first, then 8s
          const nonEights = playableCards.filter(c => c.rank !== '8');
          const cardToPlay = nonEights.length > 0 
            ? nonEights[Math.floor(Math.random() * nonEights.length)]
            : playableCards[0];
          
          playCard(cardToPlay, 'ai');
        } else if (deck.length > 0) {
          handleDrawCard('ai');
        } else {
          setGameMessage("AI has no moves and deck is empty. Turn skipped.");
          setCurrentTurn('player');
        }
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [currentTurn, aiHand, winner, isDealing, deck.length]);

  return (
    <div className={`min-h-screen transition-colors duration-1000 flex flex-col font-sans overflow-hidden relative ${
      isCozyMode ? 'bg-[#fff1f2] text-[#be185d]' : 'bg-[#0a2e1a] text-white'
    }`}>
      {/* Wind Animation Overlay */}
      <AnimatePresence>
        {isWindy && (
          <motion.div 
            initial={{ x: '-100%', opacity: 0 }}
            animate={{ x: '100%', opacity: [0, 0.2, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 3, ease: "linear" }}
            className="fixed inset-0 pointer-events-none z-40 flex flex-col justify-around overflow-hidden"
          >
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 whitespace-nowrap">
                <Wind className={`w-12 h-12 ${isCozyMode ? 'text-[#be185d]/20' : 'text-white/20'}`} />
                <div className={`h-px w-screen ${isCozyMode ? 'bg-[#be185d]/10' : 'bg-white/10'}`} />
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Game Rules Modal */}
      <AnimatePresence>
        {showRules && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className={`p-8 rounded-[3rem] border shadow-2xl max-w-lg w-full transition-colors ${
                isCozyMode ? 'bg-white border-[#f9a8d4]/20' : 'bg-[#1a1a1a] border-white/10'
              }`}
            >
              <div className="flex items-center gap-3 mb-6">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isCozyMode ? 'bg-[#fdf2f8] text-[#db2777]' : 'bg-yellow-500/10 text-yellow-500'}`}>
                  <Info className="w-6 h-6" />
                </div>
                <h2 className={`text-2xl font-black uppercase tracking-tight ${isCozyMode ? 'text-[#be185d]' : 'text-white'}`}>
                  游戏规则 / Rules
                </h2>
              </div>

              <div className={`space-y-4 mb-8 text-left ${isCozyMode ? 'text-[#be185d]/80' : 'text-white/80'}`}>
                <div className="flex gap-3">
                  <div className="font-bold text-lg opacity-30">01</div>
                  <p>每人初始发 8 张牌。目标是<b>最先清空手牌</b>。</p>
                </div>
                <div className="flex gap-3">
                  <div className="font-bold text-lg opacity-30">02</div>
                  <p>出牌必须与弃牌堆顶部的牌<b>花色相同</b>或<b>点数相同</b>。</p>
                </div>
                <div className="flex gap-3">
                  <div className="font-bold text-lg opacity-30">03</div>
                  <p><b>数字 8 是万能牌！</b> 可以在任何时候打出，并指定新的花色。</p>
                </div>
                <div className="flex gap-3">
                  <div className="font-bold text-lg opacity-30">04</div>
                  <p>无牌可出时必须从牌堆<b>摸一张牌</b>。若摸到的牌仍不可出，则跳过回合。</p>
                </div>
              </div>

              <button
                onClick={() => setShowRules(false)}
                className={`w-full py-4 font-black rounded-2xl transition-all flex items-center justify-center gap-2 group ${
                  isCozyMode 
                    ? 'bg-[#f472b6] hover:bg-[#db2777] text-white' 
                    : 'bg-yellow-500 hover:bg-yellow-400 text-black'
                }`}
              >
                我知道了 / START GAME
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className={`p-4 flex justify-between items-center backdrop-blur-sm border-b transition-colors duration-500 ${
        isCozyMode ? 'bg-white/60 border-[#be185d]/10' : 'bg-black/20 border-white/10'
      }`}>
        <div className="flex items-center gap-2">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center shadow-lg transition-colors ${
            isCozyMode ? 'bg-[#f472b6]' : 'bg-yellow-500'
          }`}>
            <span className={`font-black text-xl ${isCozyMode ? 'text-white' : 'text-black'}`}>8</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight hidden sm:block uppercase">
            {isCozyMode ? 'RAINA 的 疯狂8点' : 'RAINA CRAZY EIGHTS'}
          </h1>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsCozyMode(!isCozyMode)}
            className={`p-2 rounded-full transition-all ${
              isCozyMode ? 'bg-[#f472b6]/10 text-[#be185d] hover:bg-[#f472b6]/20' : 'bg-white/10 text-white hover:bg-white/20'
            }`}
            title={isCozyMode ? "Switch to Classic Mode" : "Switch to Raina Mode"}
          >
            {isCozyMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-colors ${
            isCozyMode ? 'bg-[#f472b6]/10' : 'bg-black/30'
          }`}>
            <SuitIcon suit={currentSuit || 'hearts'} className="w-4 h-4" />
            <span className="text-sm font-medium uppercase">{currentSuit}</span>
          </div>
          <button 
            onClick={startNewGame}
            className={`p-2 rounded-full transition-colors ${
              isCozyMode ? 'hover:bg-[#f472b6]/10' : 'hover:bg-white/10'
            }`}
            title="Reset Game"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Game Board */}
      <main className="flex-1 relative flex flex-col items-center justify-between p-4 md:p-8">
        
        {/* AI Hand */}
        <div className="w-full flex flex-col items-center gap-2">
          <div className={`flex items-center gap-2 mb-2 transition-all duration-500 ${
            currentTurn === 'ai' 
              ? (isCozyMode ? 'text-[#db2777] scale-110' : 'text-yellow-400 scale-110') 
              : (isCozyMode ? 'text-[#be185d]/40' : 'text-white/60')
          }`}>
            {isCozyMode ? (
              <PawPrint className={`w-4 h-4 ${currentTurn === 'ai' ? 'animate-bounce' : ''}`} />
            ) : (
              <Cpu className={`w-4 h-4 ${currentTurn === 'ai' ? 'animate-pulse' : ''}`} />
            )}
            <span className="text-xs font-bold uppercase tracking-widest">
              {isCozyMode ? 'Soft Bear' : 'AI Opponent'} ({aiHand.length})
            </span>
            {currentTurn === 'ai' && (
              <motion.div 
                layoutId="turn-dot" 
                className={`w-1.5 h-1.5 rounded-full ${isCozyMode ? 'bg-[#db2777]' : 'bg-yellow-400'}`} 
              />
            )}
          </div>
          <div className="flex -space-x-8 md:-space-x-12 overflow-visible">
            <AnimatePresence>
              {aiHand.map((card, index) => (
                <motion.div
                  key={card.id}
                  initial={{ opacity: 0, y: -50 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  transition={{ delay: index * 0.01 }}
                >
                  <CardComponent 
                    card={card} 
                    isFaceUp={false} 
                    isSmall 
                    className={isCozyMode ? 'bg-[#fbcfe8] border-[#f9a8d4]' : ''}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Center Table */}
        <div className="flex flex-col items-center gap-6">
          <div className="flex items-center gap-8 md:gap-16">
            {/* Draw Pile */}
            <div className="relative group">
              <div className={`absolute -inset-2 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity ${
                isCozyMode ? 'bg-[#f472b6]/20' : 'bg-yellow-500/20'
              }`} />
              <CardComponent 
                card={{ id: 'back', suit: 'hearts', rank: 'A' }} 
                isFaceUp={false} 
                isPlayable={currentTurn === 'player' && !winner && deck.length > 0}
                onClick={() => handleDrawCard('player')}
                className={`relative z-10 ${isCozyMode ? 'bg-[#fbcfe8] border-[#f9a8d4]' : ''}`}
              />
              <div className={`absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] font-bold uppercase tracking-tighter ${
                isCozyMode ? 'text-[#be185d]/40' : 'text-white/40'
              }`}>
                Draw ({deck.length})
              </div>
            </div>

            {/* Discard Pile */}
            <div className="relative">
              <AnimatePresence mode="popLayout">
                {discardPile.slice(-1).map((card) => (
                  <motion.div
                    key={card.id}
                    initial={{ scale: 1.5, opacity: 0, rotate: 45 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    transition={{ type: 'spring', damping: 15 }}
                  >
                    <CardComponent card={card} className={isCozyMode ? 'rounded-[2rem] shadow-sm' : ''} />
                  </motion.div>
                ))}
              </AnimatePresence>
              <div className={`absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] font-bold uppercase tracking-tighter ${
                isCozyMode ? 'text-[#be185d]/40' : 'text-white/40'
              }`}>
                Discard
              </div>
            </div>
          </div>

          {/* Game Message */}
          <motion.div 
            key={gameMessage}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`px-6 py-2 rounded-full border text-sm font-medium shadow-xl backdrop-blur-md transition-all ${
              isWindy ? 'scale-110 border-blue-400/50 shadow-blue-400/20' : ''
            } ${
              isCozyMode 
                ? 'bg-white/80 border-[#f9a8d4]/30 text-[#be185d]' 
                : 'bg-black/40 border-white/10 text-white'
            }`}
          >
            <div className="flex items-center gap-2">
              {isWindy && <Wind className="w-4 h-4 animate-pulse" />}
              {isWindy ? "The wind is blowing in..." : gameMessage}
            </div>
          </motion.div>
        </div>

        {/* Player Hand */}
        <div className="w-full flex flex-col items-center gap-4">
          <div className={`flex items-center gap-2 transition-all duration-500 ${
            currentTurn === 'player' 
              ? (isCozyMode ? 'text-[#db2777] scale-110' : 'text-yellow-400 scale-110') 
              : (isCozyMode ? 'text-[#be185d]/40' : 'text-white/60')
          }`}>
            <User className={`w-4 h-4 ${currentTurn === 'player' ? 'animate-pulse' : ''}`} />
            <span className="text-xs font-bold uppercase tracking-widest">Your Hand ({playerHand.length})</span>
            {currentTurn === 'player' && (
              <motion.div 
                layoutId="turn-dot" 
                className={`w-1.5 h-1.5 rounded-full ${isCozyMode ? 'bg-[#db2777]' : 'bg-yellow-400'}`} 
              />
            )}
          </div>
          <div className="flex -space-x-8 md:-space-x-12 justify-center max-w-full px-4 overflow-visible">
            <AnimatePresence>
              {playerHand.map((card) => (
                <motion.div
                  key={card.id}
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  layout
                  className="relative z-0 hover:z-10 transition-[z-index]"
                >
                  <CardComponent 
                    card={card} 
                    isPlayable={currentTurn === 'player' && !winner && isValidMove(card)}
                    onClick={() => playCard(card, 'player')}
                    className={isCozyMode ? 'rounded-[2rem] shadow-sm' : ''}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Suit Picker Modal */}
      <AnimatePresence>
        {isSuitPickerOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className={`p-8 rounded-[3rem] border shadow-2xl max-w-md w-full text-center transition-colors ${
                isCozyMode ? 'bg-white border-[#f9a8d4]/20' : 'bg-[#1a1a1a] border-white/10'
              }`}
            >
              <h2 className={`text-2xl font-bold mb-2 ${isCozyMode ? 'text-[#be185d]' : 'text-white'}`}>
                {isCozyMode ? '🌸 Pick a Suit' : 'Wild 8!'}
              </h2>
              <p className={`mb-8 ${isCozyMode ? 'text-[#be185d]/60' : 'text-white/60'}`}>
                Choose the new suit to continue
              </p>
              
              <div className="grid grid-cols-2 gap-4">
                {SUITS.map(suit => (
                  <button
                    key={suit}
                    onClick={() => {
                      setCurrentSuit(suit);
                      setIsSuitPickerOpen(false);
                      setGameMessage(`You chose ${suit}!`);
                      setCurrentTurn('ai');
                    }}
                    className={`flex flex-col items-center gap-3 p-6 rounded-2xl border transition-all group ${
                      isCozyMode 
                        ? 'bg-[#fdf2f8] hover:bg-[#fce7f3] border-[#fbcfe8] hover:border-[#f9a8d4]' 
                        : 'bg-white/5 hover:bg-white/10 border-white/5 hover:border-white/20'
                    }`}
                  >
                    <SuitIcon suit={suit} className="w-12 h-12 group-hover:scale-110 transition-transform" />
                    <span className={`text-sm font-bold uppercase tracking-widest opacity-60 group-hover:opacity-100 ${
                      isCozyMode ? 'text-[#be185d]' : 'text-white'
                    }`}>{suit}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Game Over Modal */}
      <AnimatePresence>
        {winner && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4"
          >
            <motion.div 
              initial={{ scale: 0.8, rotate: -5 }}
              animate={{ scale: 1, rotate: 0 }}
              className={`p-12 rounded-[3rem] border-2 shadow-2xl max-w-md w-full text-center relative overflow-hidden transition-colors ${
                isCozyMode 
                  ? 'bg-white border-[#f9a8d4]/20 shadow-[#f9a8d4]/10' 
                  : 'bg-[#1a1a1a] border-yellow-500/50 shadow-[0_0_50px_rgba(234,179,8,0.2)]'
              }`}
            >
              <div className={`absolute top-0 left-0 w-full h-2 ${isCozyMode ? 'bg-[#f472b6]' : 'bg-yellow-500'}`} />
              
              <div className={`mb-6 inline-flex items-center justify-center w-20 h-20 rounded-full ${
                isCozyMode ? 'bg-[#fdf2f8] text-[#db2777]' : 'bg-yellow-500/10 text-yellow-500'
              }`}>
                {isCozyMode ? <PawPrint className="w-10 h-10" /> : <Trophy className="w-10 h-10" />}
              </div>
              
              <h2 className={`text-4xl font-black mb-2 uppercase italic tracking-tighter ${
                isCozyMode ? 'text-[#be185d]' : 'text-white'
              }`}>
                {winner === 'player' ? (isCozyMode ? 'Bear-y Good!' : 'Victory!') : (isCozyMode ? 'Bear-y Close!' : 'Defeat!')}
              </h2>
              <p className={`mb-10 text-lg ${isCozyMode ? 'text-[#be185d]/60' : 'text-white/60'}`}>
                {winner === 'player' ? 'You cleared your hand first!' : 'The Bear was faster this time.'}
              </p>
              
              <button
                onClick={startNewGame}
                className={`w-full py-4 font-black rounded-2xl transition-all flex items-center justify-center gap-2 group ${
                  isCozyMode 
                    ? 'bg-[#f472b6] hover:bg-[#db2777] text-white' 
                    : 'bg-yellow-500 hover:bg-yellow-400 text-black'
                }`}
              >
                {isCozyMode ? 'PLAY AGAIN 🧸' : 'PLAY AGAIN'}
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Info */}
      <footer className={`p-4 flex justify-between items-center text-[10px] font-bold uppercase tracking-[0.2em] transition-colors ${
        isCozyMode ? 'text-[#be185d]/30' : 'text-white/20'
      }`}>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            {isCozyMode ? <Coffee className="w-3 h-3" /> : <Info className="w-3 h-3" />}
            <span>{isCozyMode ? 'Raina Mode Active' : '8s are wild'}</span>
          </div>
          <span>Match Rank or Suit</span>
        </div>
        <div>v1.2.0</div>
      </footer>
    </div>
  );
}

