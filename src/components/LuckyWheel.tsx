import React, { useState, useEffect, useRef } from 'react';
import { motion, useAnimation } from 'motion/react';
import { Prize } from '../types';
import { getIcon, CatPaw } from './CatIcons';

interface LuckyWheelProps {
  prizes: Prize[];
  onDrawComplete: (prize: Prize) => void;
  isDrawing: boolean;
  setIsDrawing: (drawing: boolean) => void;
}

export const LuckyWheel: React.FC<LuckyWheelProps> = ({ 
  prizes, 
  onDrawComplete, 
  isDrawing, 
  setIsDrawing 
}) => {
  const controls = useAnimation();
  const [rotation, setRotation] = useState(0);
  const [isCatWaking, setIsCatWaking] = useState(false);
  
  const validPrizes = prizes;
  const totalWeight = validPrizes.reduce((sum, p) => sum + p.weight, 0);

  const startDraw = async () => {
    if (isDrawing || validPrizes.length === 0) return;
    
    setIsDrawing(true);
    setIsCatWaking(true);

    // Calculate winning prize based on weight
    let random = Math.random() * totalWeight;
    let winningIndex = 0;
    for (let i = 0; i < validPrizes.length; i++) {
      random -= validPrizes[i].weight;
      if (random <= 0) {
        winningIndex = i;
        break;
      }
    }

    const prizeCount = validPrizes.length;
    const sliceAngle = 360 / prizeCount;
    // Aim for the center of the winning slice
    // 0 degrees is 12 o'clock. We need to offset so slice 0 starts at 12 o'clock.
    const targetSliceRotation = 360 - (winningIndex * sliceAngle) - (sliceAngle / 2);
    const extraSpins = 5 + Math.floor(Math.random() * 5);
    const totalRotation = rotation + (extraSpins * 360) + targetSliceRotation - (rotation % 360);

    await controls.start({
      rotate: totalRotation,
      transition: { duration: 5, ease: [0.32, 0, 0.1, 1] }
    });

    setRotation(totalRotation);
    setIsDrawing(false);
    setIsCatWaking(false);
    onDrawComplete(validPrizes[winningIndex]);
  };

  const renderSlices = () => {
    const count = validPrizes.length;
    if (count === 0) return null;
    
    const sliceAngle = 360 / count;
    // 多色调色板，确保相邻扇区颜色不同
    const colors = [
      '#FF8C42', // 橙色
      '#FFB347', // 浅橙
      '#FFD166', // 亮黄
      '#FF6B35', // 深橙
      '#FFF5E6'  // 奶油色
    ];
    
    return validPrizes.map((prize, i) => {
      const angle = i * sliceAngle;
      const rotate = `rotate(${angle}deg)`;
      const skew = 90 - sliceAngle;
      const colorIndex = i % colors.length;
      
      return (
        <div 
          key={prize.id}
          className="absolute top-0 right-0 w-1/2 h-1/2 origin-bottom-left overflow-hidden border-l border-white/20"
          style={{ 
            transform: `${rotate} skewY(${-skew}deg)`,
            backgroundColor: colors[colorIndex]
          }}
        >
          <div 
            className="absolute bottom-0 left-0 w-[200%] h-[200%] flex flex-col items-center justify-start pt-12 transform origin-bottom-left"
            style={{ transform: `skewY(${skew}deg) rotate(${sliceAngle / 2}deg)` }}
          >
            <div className={`flex flex-col items-center gap-2 ${colorIndex === 4 ? 'text-brand-orange' : 'text-white'}`}>
              <div className="w-8 h-8 opacity-90 drop-shadow-sm">
                {getIcon(prize.iconType)}
              </div>
              <span className="text-xs font-black whitespace-nowrap overflow-hidden max-w-[80px] text-ellipsis drop-shadow-sm">
                {prize.name}
              </span>
              <span className="text-[10px] opacity-70 font-bold">x{prize.count}</span>
            </div>
          </div>
        </div>
      );
    });
  };

  return (
    <div className="relative w-80 h-80 md:w-[450px] md:h-[450px] flex items-center justify-center">
      {/* Pointer (Cat Ear Shape) */}
      <div className="absolute -top-4 z-20 w-12 h-12 text-brand-orange drop-shadow-md">
        <svg viewBox="0 0 100 100">
          <path d="M50 90 L15 10 L40 30 L60 30 L85 10 Z" fill="currentColor" />
        </svg>
      </div>

      {/* Main Wheel */}
      <motion.div 
        animate={controls}
        className="relative w-full h-full rounded-full border-[10px] border-brand-orange shadow-2xl overflow-hidden bg-brand-cream"
      >
        {validPrizes.length > 0 ? renderSlices() : (
          <div className="flex items-center justify-center h-full text-brand-orange font-bold animate-pulse">
            奖池已经吃光啦喵~
          </div>
        )}
      </motion.div>

      {/* Center Cat Button */}
      <button 
        className="absolute z-30 w-24 h-24 md:w-32 md:h-32 bg-white rounded-full shadow-lg border-4 border-brand-orange flex items-center justify-center group cursor-pointer overflow-hidden hover:scale-105 active:scale-95 transition-transform"
        onClick={(e) => {
          e.preventDefault();
          startDraw();
        }}
        disabled={isDrawing || validPrizes.length === 0}
      >
        <motion.div 
          animate={{ scale: isDrawing ? 0.9 : 1 }}
          className="flex flex-col items-center gap-1"
        >
          {/* Cute Cat Face */}
          <div className="relative w-12 h-12 md:w-16 md:h-16 text-brand-orange">
            <CatPaw className="w-full h-full" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex gap-4">
              <div className={`w-1.5 h-1.5 bg-slate-800 rounded-full transition-all duration-300 ${isCatWaking ? 'scale-y-[2.5]' : 'scale-y-[0.5]'}`} />
              <div className={`w-1.5 h-1.5 bg-slate-800 rounded-full transition-all duration-300 ${isCatWaking ? 'scale-y-[2.5]' : 'scale-y-[0.5]'}`} />
            </div>
          </div>
          <span className="text-xs md:text-sm font-black text-brand-orange uppercase">喵~抽奖</span>
        </motion.div>
      </button>
    </div>
  );
};
