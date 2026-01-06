
import React from 'react';

interface PokerCardProps {
  value: string;
  isSelected?: boolean;
  isRevealed?: boolean;
  isHidden?: boolean;
  onClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
}

export const PokerCard: React.FC<PokerCardProps> = ({ 
  value, 
  isSelected, 
  isRevealed = true, 
  isHidden = false,
  onClick,
  size = 'md' 
}) => {
  const sizeClasses = {
    sm: 'w-12 h-16 text-lg',
    md: 'w-20 h-28 text-2xl',
    lg: 'w-32 h-44 text-4xl'
  };

  if (isHidden) {
    return (
      <div className={`${sizeClasses[size]} bg-indigo-600 rounded-xl border-4 border-white shadow-lg flex items-center justify-center`}>
        <div className="w-full h-full border-2 border-indigo-400 rounded-lg flex items-center justify-center opacity-30">
          <span className="font-accent text-white">ZEN</span>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      className={`
        ${sizeClasses[size]} 
        relative rounded-xl border-4 transition-all duration-300 transform
        ${isSelected ? 'border-indigo-600 -translate-y-4 shadow-2xl scale-110' : 'border-white shadow-md hover:-translate-y-2'}
        ${isRevealed ? 'bg-white text-slate-900' : 'bg-indigo-600 text-transparent'}
        flex items-center justify-center font-bold font-accent
      `}
    >
      {isRevealed ? value : '?'}
      <div className="absolute top-1 left-1 text-[10px] opacity-20">{value}</div>
      <div className="absolute bottom-1 right-1 text-[10px] opacity-20 rotate-180">{value}</div>
    </button>
  );
};
