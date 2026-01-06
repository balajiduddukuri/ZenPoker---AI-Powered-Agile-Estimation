
import React from 'react';
import { FIBONACCI_DECK } from '../types';
import { PokerCard } from './PokerCard';

export const PhysicalDeckSpecs: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto p-8 bg-white rounded-3xl shadow-xl mt-12 mb-20">
      <div className="border-b border-slate-100 pb-6 mb-8">
        <h2 className="text-3xl font-bold text-slate-900">Physical Deck Specifications</h2>
        <p className="text-slate-500 mt-2">Professional manufacturing specs for custom Planning Poker cards.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-12">
        <section>
          <h3 className="text-xl font-bold text-slate-800 mb-4">Material & Dimensions</h3>
          <ul className="space-y-4">
            <li className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0">✓</div>
              <div>
                <span className="font-semibold block">Card Stock:</span>
                <span className="text-slate-600">310gsm German Black Core (Professional Casino Grade)</span>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0">✓</div>
              <div>
                <span className="font-semibold block">Finish:</span>
                <span className="text-slate-600">MPC Silk/Linen Finish (Reduces glare, feels premium)</span>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0">✓</div>
              <div>
                <span className="font-semibold block">Size:</span>
                <span className="text-slate-600">Standard Poker Size (2.5" x 3.5" / 63.5 x 88.9mm)</span>
              </div>
            </li>
          </ul>
        </section>

        <section>
          <h3 className="text-xl font-bold text-slate-800 mb-4">Print-Ready Preview</h3>
          <div className="bg-slate-50 p-6 rounded-2xl flex flex-wrap gap-2 justify-center">
            {FIBONACCI_DECK.slice(0, 6).map(val => (
              <div key={val} className="transform scale-75 hover:scale-100 transition-transform">
                <PokerCard value={val} size="md" />
              </div>
            ))}
            <div className="w-full text-center mt-4">
               <button 
                onClick={() => window.print()}
                className="text-indigo-600 font-semibold hover:underline flex items-center justify-center gap-2"
               >
                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                 </svg>
                 Print Deck Sheet
               </button>
            </div>
          </div>
        </section>
      </div>
      
      <div className="mt-12 p-6 bg-slate-900 rounded-2xl text-white">
        <h4 className="font-accent text-2xl mb-2 text-indigo-400">Design Philosophy</h4>
        <p className="text-slate-400 text-sm leading-relaxed">
          The "ZenPoker" physical deck utilizes a minimalist high-contrast design. 
          Large centered Fibonacci values for visibility across conference tables, 
          accented with deep indigo "Black Core" backs to prevent transparency 
          under bright office lighting.
        </p>
      </div>
    </div>
  );
};
