import React, { useState, useEffect, useRef } from 'react';
import { motion, useAnimation } from 'motion/react';
import { Prize } from '../types';
import { CatPaw } from './CatIcons';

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
    
    // Calculate necessary rotation to align the winning slice to the top (pointer at 0deg)
    // The first slice (index 0) starts at 0deg and goes to sliceAngle.
    // To bring slice `winningIndex` to the top, we need to rotate by - (winningIndex * sliceAngle + sliceAngle / 2)
    const targetSliceCenter = (winningIndex * sliceAngle) + (sliceAngle / 2);
    const rotationAdjustment = 360 - (targetSliceCenter % 360);
    
    const extraSpins = 5 + Math.floor(Math.random() * 5);
    const totalRotation = rotation + (extraSpins * 360) + rotationAdjustment - (rotation % 360);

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
    const colors = [
      '#FF8235', '#FF9F43', '#FFBE5D', '#FF6347', '#FFDAB9', 
      '#FFA07A', '#FF7F50', '#FFB6C1', '#FFD700', '#FFE5B4',
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEEAD'
    ];
    
    return (
      <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
        {validPrizes.map((prize, i) => {
          const startAngle = (i * sliceAngle) * (Math.PI / 180);
          const endAngle = ((i + 1) * sliceAngle) * (Math.PI / 180);
          
          const x1 = 50 + 50 * Math.cos(startAngle);
          const y1 = 50 + 50 * Math.sin(startAngle);
          const x2 = 50 + 50 * Math.cos(endAngle);
          const y2 = 50 + 50 * Math.sin(endAngle);
          
          const largeArcFlag = sliceAngle > 180 ? 1 : 0;
          
          const pathData = `M 50 50 L ${x1} ${y1} A 50 50 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
          const colorIndex = i % colors.length;
          
          // Better light color detection
          const isLightColor = i % colors.length >= 4 && i % colors.length <= 9;

          // Calculate text position (center of slice)
          const midAngle = startAngle + (endAngle - startAngle) / 2;
          const textDist = 38; 
          const tx = 50 + textDist * Math.cos(midAngle);
          const ty = 50 + textDist * Math.sin(midAngle);
          
          const textRotation = (midAngle * 180 / Math.PI) + 90;
          const displayName = count > 12 ? prize.name.charAt(0) : prize.name;

          return (
            <g key={prize.id}>
              <path 
                d={pathData} 
                fill={colors[colorIndex]} 
                stroke="white" 
                strokeWidth="0.4"
              />
              <g transform={`translate(${tx}, ${ty}) rotate(${textRotation})`}>
                <text
                  x="0"
                  y="0"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={isLightColor ? '#FF8235' : 'white'}
                  style={{ 
                    fontSize: count > 30 ? '2.5px' : count > 20 ? '3.5px' : count > 10 ? '4.5px' : '6px',
                    fontWeight: 900,
                    textShadow: isLightColor ? 'none' : '0 0.5px 1px rgba(0,0,0,0.3)'
                  }}
                >
                  {displayName}
                </text>
              </g>
            </g>
          );
        })}
      </svg>
    );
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
