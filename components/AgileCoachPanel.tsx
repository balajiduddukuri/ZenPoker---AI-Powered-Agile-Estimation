
import React, { useState, useEffect } from 'react';
import { analyzeVotes } from '../services/geminiService';

interface AgileCoachPanelProps {
  title: string;
  description: string;
  votes: string[];
  active: boolean;
}

export const AgileCoachPanel: React.FC<AgileCoachPanelProps> = ({ title, description, votes, active }) => {
  const [insight, setInsight] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (active && votes.length > 0) {
      const getInsight = async () => {
        setLoading(true);
        const text = await analyzeVotes(title, description, votes);
        setInsight(text);
        setLoading(false);
      };
      getInsight();
    } else {
      setInsight('');
    }
  }, [active, title, description, votes]);

  if (!active) return null;

  return (
    <div className="mt-8 p-6 bg-indigo-50 border border-indigo-100 rounded-2xl shadow-inner animate-fade-in">
      <div className="flex items-center gap-3 mb-3">
        <div className="p-2 bg-indigo-600 rounded-full">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <h3 className="font-bold text-indigo-900 uppercase tracking-wider text-sm">Zen Coach Insight</h3>
      </div>
      {loading ? (
        <div className="flex gap-2">
          <div className="w-2 h-2 bg-indigo-300 rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-indigo-300 rounded-full animate-bounce delay-100"></div>
          <div className="w-2 h-2 bg-indigo-300 rounded-full animate-bounce delay-200"></div>
        </div>
      ) : (
        <p className="text-indigo-800 leading-relaxed italic">"{insight}"</p>
      )}
    </div>
  );
};
