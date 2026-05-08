import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Prize } from '../types';
import { getIcon } from './CatIcons';
import confetti from 'canvas-confetti';

interface ResultDialogProps {
  prize: Prize | null;
  onClose: () => void;
}

export const ResultDialog: React.FC<ResultDialogProps> = ({ prize, onClose }) => {
  useEffect(() => {
    if (prize) {
      const duration = 3 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 };

      const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

      const interval: any = setInterval(() => {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
      }, 250);
      
      return () => clearInterval(interval);
    }
  }, [prize]);

  if (!prize) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
        <motion.div 
          initial={{ scale: 0.5, opacity: 0, y: 50 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.5, opacity: 0, y: 50 }}
          className="relative w-full max-w-sm bg-white rounded-[2.5rem] p-8 text-center shadow-2xl border-8 border-brand-orange card-pattern"
        >
          {/* Floating Cat Decorations */}
          <div className="absolute -top-12 -left-4 w-16 h-16 opacity-20 rotate-12">🐱</div>
          <div className="absolute -top-12 -right-4 w-16 h-16 opacity-20 -rotate-12">🧶</div>

          <div className="mb-6 flex flex-col items-center">
            <h2 className="text-3xl font-black text-brand-orange mb-2 italic">喵呜~ 太棒了！</h2>
            <p className="text-slate-500 font-medium">恭喜你抽中了：</p>
          </div>

          <motion.div 
            initial={{ rotate: -10 }}
            animate={{ rotate: 10 }}
            transition={{ repeat: Infinity, duration: 1, repeatType: "reverse" }}
            className="w-32 h-32 mx-auto mb-6 p-4 bg-brand-cream rounded-full border-4 border-dashed border-brand-light flex items-center justify-center text-brand-orange"
          >
            {getIcon(prize.iconType, "w-full h-full")}
          </motion.div>

          <div className="text-4xl font-black text-brand-accent mb-8">
            {prize.name}
          </div>

          <button 
            onClick={onClose}
            className="w-full cat-btn py-4 text-xl"
          >
            🐱 收入猫兜
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
