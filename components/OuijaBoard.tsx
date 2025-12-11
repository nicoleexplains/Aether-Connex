import React, { useEffect, useState } from 'react';
import { BOARD_ROWS, SPECIAL_CONTROLS } from '../constants';

interface OuijaBoardProps {
  activeChar: string | null;
}

const OuijaBoard: React.FC<OuijaBoardProps> = ({ activeChar }) => {
  // Helper to check if a char is active. 
  // Case insensitive comparison.
  const isActive = (char: string) => {
    if (!activeChar) return false;
    return activeChar.toUpperCase() === char.toUpperCase();
  };

  return (
    <div className="relative w-full max-w-4xl mx-auto p-4 select-none mb-8">
      {/* Decorative Border */}
      <div className="absolute inset-0 border-2 border-cyan-900/30 rounded-3xl pointer-events-none" />
      <div className="absolute inset-1 border border-cyan-500/10 rounded-3xl pointer-events-none" />
      
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-cyan-900/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center gap-8 py-10">
        
        {/* Special Controls (YES / NO) */}
        <div className="flex justify-between w-full px-12 md:px-24">
          <div className={`
            font-mystic text-2xl md:text-4xl transition-all duration-300
            ${isActive('YES') ? 'text-cyan-400 drop-shadow-[0_0_15px_rgba(34,211,238,0.8)] scale-110' : 'text-slate-700'}
          `}>
            YES
          </div>
          <div className={`
            font-mystic text-2xl md:text-4xl transition-all duration-300
            ${isActive('NO') ? 'text-cyan-400 drop-shadow-[0_0_15px_rgba(34,211,238,0.8)] scale-110' : 'text-slate-700'}
          `}>
            NO
          </div>
        </div>

        {/* Alphabet Grid */}
        <div className="flex flex-col gap-4 items-center w-full">
          {BOARD_ROWS.map((row, rowIndex) => (
            <div key={rowIndex} className="flex gap-3 md:gap-6 justify-center flex-wrap">
              {row.map((char) => (
                <div
                  key={char}
                  className={`
                    font-mystic text-xl md:text-3xl w-8 md:w-12 text-center transition-all duration-150
                    ${isActive(char) 
                      ? 'text-cyan-300 drop-shadow-[0_0_20px_rgba(34,211,238,1)] scale-125 -translate-y-2' 
                      : 'text-slate-600 hover:text-slate-500'}
                  `}
                >
                  {char}
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Goodbye Control */}
        <div className={`
          font-mystic text-xl md:text-3xl mt-4 transition-all duration-500
          ${isActive('GOODBYE') ? 'text-cyan-400 drop-shadow-[0_0_15px_rgba(34,211,238,0.8)] scale-110' : 'text-slate-700'}
        `}>
          GOODBYE
        </div>
      </div>
    </div>
  );
};

export default OuijaBoard;