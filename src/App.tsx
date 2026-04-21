/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  RotateCcw, 
  Clock, 
  Trophy, 
  Zap,
  Volume2,
  VolumeX,
  HelpCircle,
  X,
  Sparkles
} from 'lucide-react';

// --- Types ---

type GameMode = 'classic' | 'time';
type GameState = 'menu' | 'playing' | 'paused' | 'gameover';

interface Block {
  id: string;
  value: number;
  row: number;
  col: number;
  isSelected?: boolean;
  isMatching?: boolean;
}

interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

// --- Constants ---

const GRID_COLS = 7;
const GRID_ROWS = 12;
const BLOCK_VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const CLASSIC_TIME_PER_MOVE = 60;
const TIME_MODE_SECONDS = 10;

// --- Utility Functions ---

const generateId = () => Math.random().toString(36).substr(2, 9);

const getRandomValue = () => BLOCK_VALUES[Math.floor(Math.random() * BLOCK_VALUES.length)];

const createInitialGrid = (): Block[] => {
  const blocks: Block[] = [];
  for (let row = GRID_ROWS - 5; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      blocks.push({
        id: generateId(),
        value: getRandomValue(),
        row,
        col,
      });
    }
  }
  return blocks;
};

const getTargetNumber = (blocks: Block[]): number => {
  const availableValues = blocks.map(b => b.value);
  if (availableValues.length === 0) return 10;
  
  const numBlocks = Math.min(Math.floor(Math.random() * 3) + 2, availableValues.length);
  let target = 0;
  const shuffled = [...availableValues].sort(() => Math.random() - 0.5);
  for (let i = 0; i < numBlocks; i++) {
    target += shuffled[i];
  }
  
  return Math.max(5, Math.min(30, target));
};

// --- Components ---

const NumberBlock = ({ 
  block, 
  onClick, 
  disabled 
}: { 
  block: Block; 
  onClick: () => void; 
  disabled: boolean;
}) => {
  const colors = [
    'bg-red-500',
    'bg-orange-500',
    'bg-amber-500',
    'bg-yellow-500',
    'bg-lime-500',
    'bg-green-500',
    'bg-emerald-500',
    'bg-teal-500',
    'bg-cyan-500',
  ];
  
  const colorIndex = (block.value - 1) % colors.length;
  
  return (
    <motion.div
      layoutId={block.id}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ 
        scale: 1, 
        opacity: 1,
      }}
      exit={{ scale: 0, opacity: 0 }}
      whileHover={!disabled ? { scale: 1.05, y: -2 } : {}}
      whileTap={!disabled ? { scale: 0.95 } : {}}
      onClick={!disabled ? onClick : undefined}
      className={`
        absolute w-full h-full rounded-lg shadow-md cursor-pointer
        flex items-center justify-center
        border-2 ${block.isSelected ? 'border-yellow-300 ring-2 ring-yellow-400 bg-yellow-500' : 'border-white/20'}
        ${colors[colorIndex]}
        select-none
      `}
      style={{
        left: `${block.col * (100 / GRID_COLS)}%`,
        top: `${block.row * (100 / GRID_ROWS)}%`,
        width: `${100 / GRID_COLS}%`,
        height: `${100 / GRID_ROWS}%`,
      }}
    >
      <span className="text-white font-black text-xl md:text-2xl drop-shadow-lg">
        {block.value}
      </span>
    </motion.div>
  );
};

const TargetDisplay = ({ 
  target, 
  currentSum, 
  selectedCount 
}: { 
  target: number; 
  currentSum: number; 
  selectedCount: number;
}) => {
  const progress = Math.min(currentSum / target, 1);
  const isExact = currentSum === target && selectedCount > 0;
  const isOver = currentSum > target;
  
  return (
    <div className="flex flex-col items-center gap-2 p-4 bg-gradient-to-b from-slate-800 to-slate-900 rounded-2xl shadow-xl border border-slate-700">
      <span className="text-slate-400 text-sm font-medium uppercase tracking-wider">Target</span>
      <motion.div 
        key={target}
        initial={{ scale: 1.5, rotate: -10 }}
        animate={{ scale: 1, rotate: 0 }}
        className="text-5xl md:text-6xl font-black text-white"
      >
        {target}
      </motion.div>
      
      <div className="w-full h-3 bg-slate-700 rounded-full overflow-hidden mt-2">
        <motion.div 
          className={`h-full rounded-full ${isExact ? 'bg-green-500' : isOver ? 'bg-red-500' : 'bg-yellow-500'}`}
          initial={{ width: 0 }}
          animate={{ width: `${progress * 100}%` }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        />
      </div>
      
      <div className="flex items-center gap-4 text-sm">
        <span className={`font-bold ${isExact ? 'text-green-400' : isOver ? 'text-red-400' : 'text-slate-300'}`}>
          Sum: {currentSum}
        </span>
        <span className="text-slate-500">|</span>
        <span className="text-slate-400">
          Selected: {selectedCount}
        </span>
      </div>
    </div>
  );
};

const Timer = ({ 
  timeLeft, 
  maxTime,
  mode 
}: { 
  timeLeft: number; 
  maxTime: number;
  mode: GameMode;
}) => {
  const progress = timeLeft / maxTime;
  const isLow = timeLeft <= 3;
  
  return (
    <div className="flex items-center gap-3 p-3 bg-slate-800/80 backdrop-blur rounded-xl border border-slate-700">
      <Clock className={`w-5 h-5 ${isLow ? 'text-red-400 animate-pulse' : 'text-cyan-400'}`} />
      <div className="flex flex-col">
        <span className="text-xs text-slate-400 uppercase font-medium">
          {mode === 'time' ? 'Time Left' : 'Warning'}
        </span>
        <motion.span 
          key={Math.floor(timeLeft)}
          initial={{ scale: 1.2 }}
          animate={{ scale: 1 }}
          className={`text-xl font-bold ${isLow ? 'text-red-400' : 'text-white'}`}
        >
          {Math.ceil(timeLeft)}s
        </motion.span>
      </div>
      <div className="w-16 h-2 bg-slate-700 rounded-full overflow-hidden">
        <motion.div 
          className={`h-full rounded-full ${isLow ? 'bg-red-500' : 'bg-cyan-500'}`}
          animate={{ width: `${progress * 100}%` }}
        />
      </div>
    </div>
  );
};

const ScoreBoard = ({ 
  score, 
  highScore,
  level 
}: { 
  score: number; 
  highScore: number;
  level: number;
}) => {
  return (
    <div className="flex gap-4">
      <div className="flex items-center gap-2 p-3 bg-slate-800/80 backdrop-blur rounded-xl border border-slate-700">
        <Trophy className="w-5 h-5 text-yellow-400" />
        <div className="flex flex-col">
          <span className="text-xs text-slate-400 uppercase font-medium">Score</span>
          <motion.span 
            key={score}
            initial={{ scale: 1.2, y: -5 }}
            animate={{ scale: 1, y: 0 }}
            className="text-xl font-bold text-white"
          >
            {score}
          </motion.span>
        </div>
      </div>
      
      <div className="flex items-center gap-2 p-3 bg-slate-800/80 backdrop-blur rounded-xl border border-slate-700">
        <Zap className="w-5 h-5 text-purple-400" />
        <div className="flex flex-col">
          <span className="text-xs text-slate-400 uppercase font-medium">Level</span>
          <span className="text-xl font-bold text-white">{level}</span>
        </div>
      </div>
      
      <div className="hidden sm:flex items-center gap-2 p-3 bg-slate-800/80 backdrop-blur rounded-xl border border-slate-700">
        <Sparkles className="w-5 h-5 text-pink-400" />
        <div className="flex flex-col">
          <span className="text-xs text-slate-400 uppercase font-medium">Best</span>
          <span className="text-xl font-bold text-white">{highScore}</span>
        </div>
      </div>
    </div>
  );
};

const ChevronRight = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
  </svg>
);

const ModeSelector = ({ 
  onSelectMode 
}: { 
  onSelectMode: (mode: GameMode) => void;
}) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
    >
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-8 max-w-lg w-full border border-slate-700 shadow-2xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-black text-white mb-2">
            Number<span className="text-yellow-400">Sum</span>
          </h1>
          <p className="text-slate-400">Select blocks to match the target number!</p>
        </div>
        
        <div className="space-y-4 mb-8">
          <button
            onClick={() => onSelectMode('classic')}
            className="w-full p-6 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 rounded-2xl transition-all transform hover:scale-105 group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <Play className="w-6 h-6 text-white" />
                </div>
                <div className="text-left">
                  <h3 className="text-xl font-bold text-white">Classic Mode</h3>
                  <p className="text-green-100 text-sm">Survive as long as possible</p>
                </div>
              </div>
              <ChevronRight className="w-6 h-6 text-white/60 group-hover:text-white transition-colors" />
            </div>
          </button>
          
          <button
            onClick={() => onSelectMode('time')}
            className="w-full p-6 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 rounded-2xl transition-all transform hover:scale-105 group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <div className="text-left">
                  <h3 className="text-xl font-bold text-white">Time Mode</h3>
                  <p className="text-orange-100 text-sm">Race against the clock</p>
                </div>
              </div>
              <ChevronRight className="w-6 h-6 text-white/60 group-hover:text-white transition-colors" />
            </div>
          </button>
        </div>
        
        <div className="bg-slate-700/50 rounded-xl p-4">
          <h4 className="text-white font-bold mb-2 flex items-center gap-2">
            <HelpCircle className="w-4 h-4" />
            How to Play
          </h4>
          <ul className="text-slate-300 text-sm space-y-1">
            <li>• Click blocks to select them</li>
            <li>• Selected numbers add up to match the target</li>
            <li>• Match exactly to clear blocks and score</li>
            <li>• Don't let blocks reach the top!</li>
          </ul>
        </div>
      </div>
    </motion.div>
  );
};

const GameOverScreen = ({ 
  score, 
  highScore,
  onRestart,
  onMenu 
}: { 
  score: number; 
  highScore: number;
  onRestart: () => void;
  onMenu: () => void;
}) => {
  const isNewHighScore = score >= highScore && score > 0;
  
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
    >
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-8 max-w-md w-full border border-slate-700 shadow-2xl text-center">
        {isNewHighScore && (
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="mb-4"
          >
            <Trophy className="w-16 h-16 text-yellow-400 mx-auto" />
            <p className="text-yellow-400 font-bold text-lg">New High Score!</p>
          </motion.div>
        )}
        
        <h2 className="text-3xl font-black text-white mb-2">Game Over</h2>
        <p className="text-slate-400 mb-6">Blocks reached the top!</p>
        
        <div className="bg-slate-700/50 rounded-xl p-6 mb-6">
          <div className="text-4xl font-black text-white mb-2">{score}</div>
          <div className="text-slate-400 text-sm">Final Score</div>
          {highScore > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-600">
              <div className="text-slate-400 text-sm">Best: {highScore}</div>
            </div>
          )}
        </div>
        
        <div className="flex gap-3">
          <button
            onClick={onMenu}
            className="flex-1 py-3 px-6 bg-slate-700 hover:bg-slate-600 rounded-xl text-white font-bold transition-colors"
          >
            Menu
          </button>
          <button
            onClick={onRestart}
            className="flex-1 py-3 px-6 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 rounded-xl text-white font-bold transition-colors flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            Play Again
          </button>
        </div>
      </div>
    </motion.div>
  );
};

// --- Main App Component ---

export default function App() {
  const [gameState, setGameState] = useState<GameState>('menu');
  const [gameMode, setGameMode] = useState<GameMode>('classic');
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [target, setTarget] = useState<number>(10);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    const saved = localStorage.getItem('numbersum-highscore');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [level, setLevel] = useState(1);
  const [timeLeft, setTimeLeft] = useState(TIME_MODE_SECONDS);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [particles, setParticles] = useState<Particle[]>([]);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  
  const currentSum = Array.from(selectedIds).reduce((sum, id) => {
    const block = blocks.find(b => b.id === id);
    return sum + (block?.value || 0);
  }, 0);
  
  const getHighestRow = useCallback(() => {
    if (blocks.length === 0) return GRID_ROWS;
    return Math.min(...blocks.map(b => b.row));
  }, [blocks]);
  
  useEffect(() => {
    if (gameState !== 'playing') return;
    
    const highestRow = getHighestRow();
    if (highestRow <= 1) {
      setGameState('gameover');
      if (score > highScore) {
        setHighScore(score);
        localStorage.setItem('numbersum-highscore', score.toString());
      }
    }
  }, [blocks, gameState, getHighestRow, score, highScore]);
  
  useEffect(() => {
    if (gameState !== 'playing') {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    
    const maxTime = gameMode === 'time' ? TIME_MODE_SECONDS : CLASSIC_TIME_PER_MOVE;
    
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          if (gameMode === 'time') {
            addRow();
            setScore(s => Math.max(0, s - 50));
          }
          return gameMode === 'time' ? 0 : maxTime;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState, gameMode]);
  
  const addRow = useCallback(() => {
    setBlocks(prev => {
      const shifted = prev.map(b => ({ ...b, row: b.row + 1 }));
      const newRow: Block[] = [];
      for (let col = 0; col < GRID_COLS; col++) {
        newRow.push({
          id: generateId(),
          value: getRandomValue(),
          row: 0,
          col,
        });
      }
      return [...shifted, ...newRow];
    });
  }, []);
  
  const handleBlockClick = useCallback((blockId: string) => {
    if (gameState !== 'playing') return;
    
    setSelectedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(blockId)) {
        newSet.delete(blockId);
      } else {
        newSet.add(blockId);
      }
      return newSet;
    });
    
    if (gameMode === 'time') {
      setTimeLeft(TIME_MODE_SECONDS);
    }
  }, [gameState, gameMode]);
  
  const handleSuccess = useCallback(() => {
    const newParticles: Particle[] = [];
    for (let i = 0; i < 20; i++) {
      newParticles.push({
        id: generateId(),
        x: Math.random() * 100,
        y: Math.random() * 100,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        life: 1,
        color: ['#fbbf24', '#22c55e', '#3b82f6', '#ef4444'][Math.floor(Math.random() * 4)],
      });
    }
    setParticles(newParticles);
    
    setBlocks(prev => prev.filter(b => !selectedIds.has(b.id)));
    
    const points = target * 10 * (selectedIds.size > 2 ? selectedIds.size : 1);
    setScore(prev => prev + points);
    setLevel(prev => Math.floor(score / 500) + 1);
    
    setSelectedIds(new Set());
    
    setTimeout(() => {
      setBlocks(prev => {
        const newTarget = getTargetNumber(prev);
        setTarget(newTarget);
        return prev;
      });
    }, 100);
    
    if (gameMode === 'classic') {
      setTimeout(addRow, 300);
    }
    
    if (gameMode === 'time') {
      setTimeLeft(TIME_MODE_SECONDS);
    }
    
    setTimeout(() => setParticles([]), 1000);
  }, [selectedIds, target, score, gameMode, addRow]);
  
  useEffect(() => {
    if (selectedIds.size === 0) return;
    
    if (currentSum === target && selectedIds.size > 0) {
      handleSuccess();
    } else if (currentSum > target) {
      setTimeout(() => setSelectedIds(new Set()), 500);
    }
  }, [currentSum, target, selectedIds.size, handleSuccess]);
  
  const startGame = useCallback((mode: GameMode) => {
    setGameMode(mode);
    const initialBlocks = createInitialGrid();
    setBlocks(initialBlocks);
    setSelectedIds(new Set());
    setScore(0);
    setLevel(1);
    setTimeLeft(mode === 'time' ? TIME_MODE_SECONDS : CLASSIC_TIME_PER_MOVE);
    setTarget(getTargetNumber(initialBlocks));
    setGameState('playing');
  }, []);
  
  const goToMenu = useCallback(() => {
    setGameState('menu');
    setSelectedIds(new Set());
  }, []);
  
  const restartGame = useCallback(() => {
    startGame(gameMode);
  }, [gameMode, startGame]);
  
  useEffect(() => {
    if (currentSum === target && selectedIds.size > 0) {
      setBlocks(prev => prev.map(b => ({
        ...b,
        isMatching: selectedIds.has(b.id)
      })));
    } else {
      setBlocks(prev => prev.map(b => ({ ...b, isMatching: false })));
    }
  }, [selectedIds, currentSum, target]);
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col overflow-hidden">
      <header className="flex items-center justify-between p-4 border-b border-slate-700/50 bg-slate-900/50 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center shadow-lg">
            <span className="text-white font-black text-xl">Σ</span>
          </div>
          <div>
            <h1 className="text-xl font-black text-white">NumberSum</h1>
            <p className="text-xs text-slate-400 capitalize">{gameMode} Mode</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
          >
            {soundEnabled ? (
              <Volume2 className="w-5 h-5 text-slate-400" />
            ) : (
              <VolumeX className="w-5 h-5 text-slate-400" />
            )}
          </button>
          {gameState === 'playing' && (
            <button
              onClick={goToMenu}
              className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-slate-400" />
            </button>
          )}
        </div>
      </header>
      
      <main className="flex-1 flex flex-col lg:flex-row gap-4 p-4 overflow-hidden">
        <div className="lg:w-64 flex lg:flex-col gap-4 justify-between lg:justify-start">
          <ScoreBoard score={score} highScore={highScore} level={level} />
          {gameState === 'playing' && (
            <Timer 
              timeLeft={timeLeft} 
              maxTime={gameMode === 'time' ? TIME_MODE_SECONDS : CLASSIC_TIME_PER_MOVE}
              mode={gameMode} 
            />
          )}
        </div>
        
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="mb-4">
            <TargetDisplay 
              target={target} 
              currentSum={currentSum} 
              selectedCount={selectedIds.size} 
            />
          </div>
          
          <div className="relative w-full max-w-md aspect-[7/12] bg-slate-800/50 rounded-2xl border-2 border-slate-700 shadow-2xl overflow-hidden">
            <div className="absolute inset-0 pointer-events-none">
              {[...Array(GRID_ROWS)].map((_, row) => (
                <div 
                  key={row} 
                  className="absolute w-full h-px bg-slate-700/30"
                  style={{ top: `${(row + 1) * (100 / GRID_ROWS)}%` }}
                />
              ))}
              {[...Array(GRID_COLS)].map((_, col) => (
                <div 
                  key={col} 
                  className="absolute h-full w-px bg-slate-700/30"
                  style={{ left: `${(col + 1) * (100 / GRID_COLS)}%` }}
                />
              ))}
            </div>
            
            <div className="absolute top-0 left-0 right-0 h-[16.66%] bg-red-500/10 border-b-2 border-red-500/30 pointer-events-none" />
            
            <AnimatePresence>
              {blocks.map(block => (
                <NumberBlock
                  key={block.id}
                  block={{ ...block, isSelected: selectedIds.has(block.id) }}
                  onClick={() => handleBlockClick(block.id)}
                  disabled={gameState !== 'playing'}
                />
              ))}
            </AnimatePresence>
            
            <AnimatePresence>
              {particles.map(particle => (
                <motion.div
                  key={particle.id}
                  initial={{ x: particle.x, y: particle.y, opacity: 1, scale: 1 }}
                  animate={{ 
                    x: particle.x + particle.vx * 20,
                    y: particle.y + particle.vy * 20,
                    opacity: 0,
                    scale: 0
                  }}
                  exit={{ opacity: 0 }}
                  className="absolute w-3 h-3 rounded-full"
                  style={{ backgroundColor: particle.color }}
                />
              ))}
            </AnimatePresence>
          </div>
          
          {gameState === 'playing' && (
            <p className="mt-4 text-slate-400 text-sm text-center">
              Click blocks to sum to <span className="text-yellow-400 font-bold">{target}</span>
              {selectedIds.size > 0 && ` (Current: ${currentSum})`}
            </p>
          )}
        </div>
        
        <div className="hidden lg:block lg:w-64">
          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
            <h3 className="text-white font-bold mb-3">How to Play</h3>
            <ul className="text-slate-400 text-sm space-y-2">
              <li>• Select blocks that add up to the target</li>
              <li>• Blocks don't need to be adjacent</li>
              <li>• Match exactly to clear and score</li>
              <li>• Don't let blocks reach the red zone!</li>
              {gameMode === 'classic' && (
                <li className="text-green-400">• Each success adds a new row</li>
              )}
              {gameMode === 'time' && (
                <li className="text-orange-400">• Beat the clock!</li>
              )}
            </ul>
          </div>
        </div>
      </main>
      
      <AnimatePresence>
        {gameState === 'menu' && (
          <ModeSelector onSelectMode={startGame} />
        )}
        {gameState === 'gameover' && (
          <GameOverScreen 
            score={score} 
            highScore={highScore}
            onRestart={restartGame}
            onMenu={goToMenu}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
