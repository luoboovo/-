import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw } from 'lucide-react';
import { Prize } from '../types';
import { getIcon, CatPaw } from './CatIcons';

interface ScratchCardProps {
  prize: Prize;
  onReveal: () => void;
}

export const ScratchCard: React.FC<ScratchCardProps> = ({ prize, onReveal }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const [scratchedPercentage, setScratchedPercentage] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    // Fill with orange kitty pattern
    ctx.fillStyle = '#FFB347';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Add some cute patterns to the cover
    ctx.fillStyle = '#FF8C42';
    for (let i = 0; i < 10; i++) {
      ctx.beginPath();
      ctx.arc(Math.random() * canvas.width, Math.random() * canvas.height, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    
    ctx.font = '24px Arial';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.textAlign = 'center';
    ctx.fillText('🐱 刮开喵~', canvas.width / 2, canvas.height / 2 + 10);

    const checkScratched = () => {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      let clearPixels = 0;
      for (let i = 3; i < data.length; i += 4) {
        if (data[i] === 0) clearPixels++;
      }
      const percentage = (clearPixels / (canvas.width * canvas.height)) * 100;
      setScratchedPercentage(percentage);
      if (percentage > 40 && !isRevealed) {
        setIsRevealed(true);
        onReveal();
      }
    };

    const handleScratch = (e: MouseEvent | TouchEvent) => {
      if (isRevealed) return;
      const rect = canvas.getBoundingClientRect();
      const x = ('touches' in e ? e.touches[0].clientX : e.clientX) - rect.left;
      const y = ('touches' in e ? e.touches[0].clientY : e.clientY) - rect.top;

      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, 20, 0, Math.PI * 2);
      ctx.fill();
      checkScratched();
    };

    const listener = (e: MouseEvent | TouchEvent) => {
      if (e instanceof MouseEvent && e.buttons !== 1) return;
      handleScratch(e);
    };

    canvas.addEventListener('mousemove', listener);
    canvas.addEventListener('touchmove', listener);
    
    return () => {
      canvas.removeEventListener('mousemove', listener);
      canvas.removeEventListener('touchmove', listener);
    };
  }, [isRevealed, onReveal]);

  return (
    <div className="relative w-48 h-32 rounded-xl overflow-hidden shadow-md group cursor-crosshair">
      {/* Background Prize */}
      <div className="absolute inset-0 bg-white flex flex-col items-center justify-center gap-1">
        <div className="w-10 h-10 text-brand-orange">
          {getIcon(prize.iconType)}
        </div>
        <span className="text-sm font-bold text-slate-700">{prize.name}</span>
      </div>
      
      {/* Scratch Canvas */}
      <canvas 
        ref={canvasRef}
        width={192}
        height={128}
        className={`absolute inset-0 transition-opacity duration-1000 ${isRevealed ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
      />
    </div>
  );
};

export const ScratchCardView: React.FC<{ prizes: Prize[], onWin: (prize: Prize) => void }> = ({ prizes, onWin }) => {
  const [cards, setCards] = useState<Prize[]>([]);
  const [resetKey, setResetKey] = useState(0);
  
  useEffect(() => {
    // Pick random prizes for the cards if they exist
    const shuffled = [...prizes].sort(() => 0.5 - Math.random());
    setCards(shuffled.slice(0, 9));
  }, [prizes, resetKey]);

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4">
        {cards.map((prize, i) => (
          <ScratchCard key={`${resetKey}-${prize.id}-${i}`} prize={prize} onReveal={() => onWin(prize)} />
        ))}
        {cards.length === 0 && (
          <div className="col-span-full py-20 text-center text-brand-orange font-bold">
            这里没有小鱼干了喵~ (选个有奖品的项目吧)
          </div>
        )}
      </div>
      <button 
        onClick={() => setResetKey(prev => prev + 1)} 
        className="px-6 py-2 bg-brand-orange text-white rounded-full flex items-center gap-2 font-bold hover:scale-105 transition-transform shadow-lg"
      >
        <RefreshCw className={`w-5 h-5 ${resetKey > 0 ? 'animate-spin' : ''}`} /> 换一批喵~
      </button>
    </div>
  );
};
