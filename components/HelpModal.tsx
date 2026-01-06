
import React from 'react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-fade-in" 
        onClick={onClose}
      />
      <div className="relative bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-scale-in">
        <div className="p-8 sm:p-10 max-h-[85vh] overflow-y-auto">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h2 className="text-3xl font-bold text-slate-900">How to use ZenPoker</h2>
              <p className="text-slate-500 mt-1 font-medium">Your guide to professional agile estimation.</p>
            </div>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-slate-100 rounded-full transition-colors"
            >
              <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="space-y-8">
            <section className="flex gap-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center flex-shrink-0 text-indigo-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-lg mb-1">Choosing Roles</h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  <span className="font-semibold text-indigo-600">Developers</span> participate in voting. <br/>
                  <span className="font-semibold text-indigo-600">Facilitators</span> (Scrum Masters) manage the board, reveal votes, and trigger new story rounds.
                </p>
              </div>
            </section>

            <section className="flex gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center flex-shrink-0 text-emerald-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-lg mb-1">Estimation & Voting</h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  We use the <span className="font-semibold italic">Fibonacci Sequence</span> (1, 2, 3, 5, 8...) to represent complexity. This helps teams avoid false precision and focus on relative sizing. 
                </p>
              </div>
            </section>

            <section className="flex gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center flex-shrink-0 text-amber-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-lg mb-1">AI Agile Coach</h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  Once votes are revealed, our <span className="font-semibold italic">Gemini-powered coach</span> analyzes the distribution and provides discussion prompts to help resolve discrepancies.
                </p>
              </div>
            </section>

            <section className="flex gap-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center flex-shrink-0 text-slate-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-lg mb-1">Real-time Sync</h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  Everything is synchronized instantly across all open browser tabs. You can simulate a full team just by opening ZenPoker in multiple windows.
                </p>
              </div>
            </section>
          </div>

          <div className="mt-12">
            <button 
              onClick={onClose}
              className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200"
            >
              Got it, let's play
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
