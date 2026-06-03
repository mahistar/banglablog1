import React from 'react';

interface BlogFooterProps {
  theme: 'light' | 'dark';
  onChangeView: (view: 'reader' | 'admin' | 'developer') => void;
}

export default function BlogFooter({ theme, onChangeView }: BlogFooterProps) {
  return (
    <footer className={`border-t py-12 px-6 font-serif relative z-10 transition-colors duration-200 mt-auto ${
      theme === 'dark' 
        ? 'border-neutral-800 bg-[#121212] text-neutral-400' 
        : 'border-neutral-100 bg-neutral-55 text-neutral-600'
    }`}>
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
            <span className={`w-6 h-6 flex items-center justify-center font-bold text-xs rounded ${
              theme === 'dark' ? 'bg-orange-950/40 text-orange-400' : 'bg-orange-50 text-orange-600'
            }`}>
              শ
            </span>
            <span className={`font-serif font-black text-lg ${theme === 'dark' ? 'text-white' : 'text-neutral-900'}`}>
              শব্দমালা
            </span>
          </div>
          <p className="text-xs leading-relaxed max-w-sm">
            একটি সৃজনশীল বাংলা ব্লগিং প্ল্যাটফর্ম ও আধুনিক কনটেন্ট ম্যানেজমেন্ট সিস্টেম। সাহিত্য, সংস্কৃতি, বিজ্ঞান ও সংস্কৃতির সুসমন্বয়।
          </p>
          <p className="mt-3 text-[10px] font-mono tracking-wider uppercase opacity-60">
            © 2026 Shabdamala System. Built with React, Tailwind, and Node.js.
          </p>
        </div>

        <div className="flex flex-col items-center md:items-end gap-3 text-xs">
          <div className="flex gap-4 font-bold tracking-normal">
            <button onClick={() => onChangeView('reader')} className="hover:text-orange-500 transition-colors cursor-pointer">নিবন্ধসমূহ (Articles)</button>
            <span>•</span>
            <button onClick={() => onChangeView('admin')} className="hover:text-orange-500 transition-colors cursor-pointer">লেখক স্টুডিও (Admin)</button>
            <span>•</span>
            <button onClick={() => onChangeView('developer')} className="hover:text-orange-500 transition-colors cursor-pointer">এপিআই পোর্টাল (API Docs)</button>
          </div>
          <div className="text-[10px] font-mono uppercase tracking-widest text-[#666]">
            Database Mode: <span className="text-orange-500 font-bold">Standard Mongo Engine</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
