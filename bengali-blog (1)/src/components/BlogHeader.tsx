import React, { useState } from 'react';
import { 
  BookOpen, 
  Menu, 
  X, 
  Sun, 
  Moon, 
  Settings, 
  Search, 
  Sliders,
  UserCheck
} from 'lucide-react';
import { ICategory } from '../types';

interface BlogHeaderProps {
  categories: ICategory[];
  selectedCategory: string | null;
  onSelectCategory: (categorySlug: string | null) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  currentView: 'reader' | 'admin' | 'developer';
  onChangeView: (view: 'reader' | 'admin' | 'developer') => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  hasToken: boolean;
  onLogout: () => void;
}

export default function BlogHeader({
  categories,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  currentView,
  onChangeView,
  theme,
  onToggleTheme,
  hasToken,
  onLogout
}: BlogHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className={`border-b ${
      theme === 'dark' 
        ? 'border-neutral-800 bg-neutral-900/95 text-neutral-100' 
        : 'border-neutral-200 bg-white/95 text-neutral-900'
    } sticky top-0 z-50 transition-colors duration-200 backdrop-blur-md`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          
          {/* Logo & Brand title */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => { onSelectCategory(null); onChangeView('reader'); }}>
            <div className={`w-11 h-11 border flex items-center justify-center font-bold text-xl transition-colors ${
              theme === 'dark' 
                ? 'border-orange-500/50 text-orange-400 bg-orange-950/20' 
                : 'border-orange-500/40 text-orange-600 bg-orange-50'
            } rounded-md shadow-sm`}>
              শ
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif font-black text-2xl tracking-normal">শব্দমালা</h1>
                <span className={`text-[9px] px-2 py-0.5 font-mono tracking-widest uppercase font-semibold ${
                  theme === 'dark'
                    ? 'bg-neutral-800 text-stone-300'
                    : 'bg-neutral-105 text-stone-600'
                } border border-neutral-700/20 rounded`}>
                  Shabdamala
                </span>
              </div>
              <p className={`text-[10px] font-serif italic ${
                theme === 'dark' ? 'text-neutral-400' : 'text-neutral-500'
              }`}>
                Bengali Literary & Creative CMS
              </p>
            </div>
          </div>

          {/* Desktop Search bar (only visible in reader mode) */}
          {currentView === 'reader' && (
            <div className="hidden md:flex items-center relative max-w-xs w-full">
              <input
                type="text"
                placeholder="নিবন্ধ সন্ধান করুন... (Search posts)"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className={`w-full py-1.5 pl-9 pr-3 rounded-md text-xs font-serif transition-all focus:outline-none focus:ring-1 focus:ring-orange-500 ${
                  theme === 'dark' 
                    ? 'bg-neutral-800 text-neutral-100 placeholder-neutral-500 border border-neutral-700' 
                    : 'bg-neutral-50 text-neutral-900 placeholder-neutral-400 border border-neutral-200'
                }`}
              />
              <Search size={15} className={`absolute left-3 ${
                theme === 'dark' ? 'text-neutral-500' : 'text-neutral-400'
              }`} />
            </div>
          )}

          {/* Desktop Navigation links & actions */}
          <nav className="hidden lg:flex items-center gap-6">
            <button
              onClick={() => { onChangeView('reader'); onSelectCategory(null); }}
              className={`text-xs font-serif font-medium uppercase tracking-wider py-2 border-b-2 transition-colors ${
                currentView === 'reader' 
                  ? 'border-orange-500 text-orange-500 font-bold' 
                  : 'border-transparent hover:text-orange-500'
              }`}
            >
              প্রচ্ছদ (Home)
            </button>

            <button
              onClick={() => onChangeView('admin')}
              className={`text-xs font-serif font-medium uppercase tracking-wider py-2 border-b-2 transition-colors flex items-center gap-1.5 ${
                currentView === 'admin' 
                  ? 'border-orange-500 text-orange-500 font-bold' 
                  : 'border-transparent hover:text-orange-500'
              }`}
            >
              {hasToken ? <UserCheck size={14} className="text-emerald-500" /> : null}
              লেখক স্টুডিও (Admin Console)
            </button>

            <button
              onClick={() => onChangeView('developer')}
              className={`text-xs font-serif font-medium uppercase tracking-wider py-2 border-b-2 transition-colors flex items-center gap-1 ${
                currentView === 'developer' 
                  ? 'border-orange-500 text-orange-500 font-bold' 
                  : 'border-transparent hover:text-orange-500'
              }`}
            >
              <Settings size={13} />
              এপিআই স্যান্ডবক্স (API Play)
            </button>

            <div className={`h-4 w-px ${theme === 'dark' ? 'bg-neutral-700' : 'bg-neutral-200'}`}></div>

            {/* Logout helper if token exists */}
            {hasToken && (
              <button
                onClick={onLogout}
                className="text-[10px] font-mono border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 px-2.5 py-1 rounded transition-colors uppercase tracking-wider"
              >
                প্রস্থান (Logout)
              </button>
            )}

            {/* Theme switcher */}
            <button
              onClick={onToggleTheme}
              className={`p-2 rounded-lg border transition-all ${
                theme === 'dark' 
                  ? 'border-neutral-700 hover:bg-neutral-800 text-amber-400' 
                  : 'border-neutral-200 hover:bg-neutral-50 text-neutral-600'
              }`}
              title={theme === 'dark' ? 'সকাল মোড (Light Mode)' : 'রাত্রি মোড (Dark Mode)'}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </nav>

          {/* Mobile responsive triggers */}
          <div className="flex lg:hidden items-center gap-3">
            <button
              onClick={onToggleTheme}
              className={`p-1.5 rounded-lg border transition-all ${
                theme === 'dark' 
                  ? 'border-neutral-700 text-amber-400 bg-neutral-800' 
                  : 'border-neutral-200 text-neutral-600 bg-neutral-50'
              }`}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2 rounded-lg border focus:outline-none ${
                theme === 'dark' 
                  ? 'border-neutral-700 text-neutral-200' 
                  : 'border-neutral-200 text-neutral-800'
              }`}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile drawer listing */}
      {mobileMenuOpen && (
        <div className={`lg:hidden border-t px-4 py-5 space-y-4 shadow-xl transition-all ${
          theme === 'dark' 
            ? 'bg-neutral-900 border-neutral-800 text-neutral-100' 
            : 'bg-white border-neutral-200 text-neutral-900'
        }`}>
          {currentView === 'reader' && (
            <div className="relative mb-3">
              <input
                type="text"
                placeholder="নিবন্ধ সন্ধান করুন... (Search posts)"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className={`w-full py-2 pl-9 pr-3 rounded-md text-xs font-serif focus:outline-none focus:ring-1 focus:ring-orange-500 ${
                  theme === 'dark' 
                    ? 'bg-neutral-800 text-neutral-100 border border-neutral-700' 
                    : 'bg-neutral-50 text-neutral-900 border border-neutral-200'
                }`}
              />
              <Search size={14} className="absolute left-3 top-2.5 text-neutral-400" />
            </div>
          )}

          <div className="flex flex-col gap-2">
            <button
              onClick={() => { onChangeView('reader'); onSelectCategory(null); setMobileMenuOpen(false); }}
              className={`text-left px-3 py-2 text-sm font-serif rounded ${
                currentView === 'reader' && !selectedCategory
                  ? 'bg-orange-500/10 text-orange-500 font-bold' 
                  : 'hover:bg-neutral-500/10'
              }`}
            >
              প্রচ্ছদ (Home Page)
            </button>

            <button
              onClick={() => { onChangeView('admin'); setMobileMenuOpen(false); }}
              className={`text-left px-3 py-2 text-sm font-serif rounded transition-colors flex items-center justify-between ${
                currentView === 'admin' 
                  ? 'bg-orange-500/10 text-orange-500 font-bold' 
                  : 'hover:bg-neutral-500/10'
              }`}
            >
              <span>লেখক স্টুডিও (Admin Console)</span>
              {hasToken && <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>}
            </button>

            <button
              onClick={() => { onChangeView('developer'); setMobileMenuOpen(false); }}
              className={`text-left px-3 py-2 text-sm font-serif rounded transition-colors flex items-center justify-between ${
                currentView === 'developer' 
                  ? 'bg-orange-500/10 text-orange-500 font-bold' 
                  : 'hover:bg-neutral-500/10'
              }`}
            >
              <span>এপিআই স্যান্ডবক্স (API Playground)</span>
              <Settings size={14} className="text-neutral-500" />
            </button>
          </div>

          <div className={`h-px ${theme === 'dark' ? 'bg-neutral-800' : 'bg-neutral-100'} my-4`}></div>

          {/* Render category tags listed inside Mobile Menu */}
          <div>
            <h4 className="text-[10px] tracking-wider uppercase font-bold text-neural-500 mb-2 font-mono">
              Categories (বিভাগ)
            </h4>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => { onSelectCategory(null); onChangeView('reader'); setMobileMenuOpen(false); }}
                className={`text-[10px] px-2.5 py-1 rounded transition-all font-serif ${
                  selectedCategory === null
                    ? 'bg-orange-500 text-white'
                    : theme === 'dark' ? 'bg-neutral-800 text-stone-300' : 'bg-neutral-100 text-neutral-700'
                }`}
              >
                সকল পোস্ট
              </button>
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  onClick={() => { onSelectCategory(cat.slug); onChangeView('reader'); setMobileMenuOpen(false); }}
                  className={`text-[10px] px-2.5 py-1 rounded transition-all font-serif ${
                    selectedCategory === cat.slug
                      ? 'bg-orange-500 text-white font-semibold'
                      : theme === 'dark' ? 'bg-neutral-800 text-stone-300 hover:bg-neutral-700' : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {hasToken && (
            <div className="pt-2">
              <button
                onClick={() => { onLogout(); setMobileMenuOpen(false); }}
                className="w-full text-center py-2 text-xs font-mono border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 rounded uppercase"
              >
                প্রস্থান (Sign Out)
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
