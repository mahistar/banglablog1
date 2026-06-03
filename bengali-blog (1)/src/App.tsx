import React, { useState, useEffect } from 'react';
import { IPost, ICategory } from './types';
import BlogHeader from './components/BlogHeader';
import BlogFooter from './components/BlogFooter';
import PostCard from './components/PostCard';
import PostDetail from './components/PostDetail';
import AdminPanel from './components/AdminPanel';
import DeveloperConsole from './components/DeveloperConsole';
import { 
  FileText, 
  Search, 
  Sparkles, 
  AlertCircle, 
  HelpCircle,
  Eye,
  Calendar,
  Layers,
  Settings
} from 'lucide-react';

export default function App() {
  // Navigation & UI States
  const [currentView, setCurrentView] = useState<'reader' | 'admin' | 'developer'>('reader');
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  
  // Data State Store
  const [posts, setPosts] = useState<IPost[]>([]);
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [selectedPost, setSelectedPost] = useState<IPost | null>(null);
  
  // Filtering parameters
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Auth Token
  const [token, setToken] = useState<string>(() => localStorage.getItem('shabdamala_admin_token') || '');
  
  // Health Status metrics
  const [healthStatus, setHealthStatus] = useState<any>(null);
  
  // Loader status
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Initial Startup Config Loads
  useEffect(() => {
    fetchHealthStatus();
    fetchCategories();
  }, []);

  // Fetch core posts list dynamically when category or search changes
  useEffect(() => {
    fetchPosts();
  }, [selectedCategory, searchQuery]);

  // Fetch Applet Health status indicators
  const fetchHealthStatus = async () => {
    try {
      const res = await fetch('/api/health');
      if (res.ok) {
        const data = await res.json();
        setHealthStatus(data);
      }
    } catch (err) {
      console.warn('API health check offline:', err);
    }
  };

  // Fetch Category definitions
  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.categories) {
          setCategories(data.categories);
        }
      }
    } catch (err) {
      console.error('Error fetching categories list:', err);
    }
  };

  // Fetch posts with live query params
  const fetchPosts = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      let url = '/api/posts?limit=15';
      if (selectedCategory) {
        url += `&category=${selectedCategory}`;
      }
      if (searchQuery.trim()) {
        url += `&search=${encodeURIComponent(searchQuery.trim())}`;
      }

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.posts) {
          setPosts(data.posts);
        } else {
          setPosts([]);
        }
      } else {
        setErrorMsg('পোস্ট তালিকা লোড করতে ব্যর্থ হয়েছে।');
      }
    } catch (err) {
      setErrorMsg('সার্ভারের সাথে সংযোগ স্থাপন করা যাচ্ছে না।');
    } finally {
      setIsLoading(false);
    }
  };

  // Trigger viewing a post and fetching its details by slug
  const handleSelectPostBySlug = async (slug: string) => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/posts/${slug}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.post) {
          setSelectedPost(data.post);
          
          // Increment its view in our client posts list too
          setPosts(prevPosts => 
            prevPosts.map(p => p._id === data.post._id ? { ...p, views: (p.views || 0) + 1 } : p)
          );
        }
      }
    } catch (err) {
      console.error('Error loading article detailed body:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Admin login sessions handler
  const handleLogin = (newToken: string) => {
    setToken(newToken);
    localStorage.setItem('shabdamala_admin_token', newToken);
  };

  const handleLogout = () => {
    setToken('');
    localStorage.removeItem('shabdamala_admin_token');
  };

  // Callback to sync & load posts lists whenever administrative posts are added or deleted
  const handleDataRefresh = async () => {
    await fetchPosts();
    await fetchCategories();
  };

  // Toggle Theme Switcher (SUN or MOON toggle inside states)
  const handleToggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
  };

  // Featured First Post elements if any present
  const featuredPost = posts.length > 0 ? posts[0] : null;
  const remainingPosts = posts.length > 1 ? posts.slice(1) : [];

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-200 selection:bg-orange-600/35 selection:text-orange-300 relative overflow-x-hidden ${
      theme === 'dark' ? 'bg-[#121212] text-neutral-100' : 'bg-neutral-50/50 text-neutral-900'
    }`}>
      
      {/* Editorial Decorative Large Watermark Background */}
      <div className={`absolute -bottom-12 -left-20 text-[420px] leading-none font-bold pointer-events-none select-none font-serif z-0 transition-opacity duration-300 ${
        theme === 'dark' ? 'text-neutral-900/10' : 'text-neutral-200/25'
      }`}>
        অ
      </div>

      {/* Header element */}
      <BlogHeader 
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={(slug) => {
          setSelectedCategory(slug);
          setSelectedPost(null); // Return to list view
        }}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          setSelectedPost(null); // Return to list view
        }}
        currentView={currentView}
        onChangeView={(view) => {
          setCurrentView(view);
          setSelectedPost(null); // Return to list view
        }}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        hasToken={!!token}
        onLogout={handleLogout}
      />

      {/* Primary Dashboard layout content grids */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 relative z-10">

        {/* READER LAYOUT : ARTICLE PAGES */}
        {currentView === 'reader' && (
          <div className="space-y-10">
            
            {/* If Single Post is active, display Detail page */}
            {selectedPost ? (
              <PostDetail 
                post={selectedPost} 
                theme={theme} 
                onBack={() => setSelectedPost(null)} 
              />
            ) : (
              <div className="space-y-12">
                
                {/* Horizontal Category Pill selection under Header (Desktop only) */}
                <div className="hidden lg:flex items-center justify-between border-b pb-4 border-neutral-700/10 flex-wrap gap-4">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      onClick={() => setSelectedCategory(null)}
                      className={`px-4 py-1.5 rounded-full text-xs font-serif font-semibold transition-all cursor-pointer ${
                        selectedCategory === null
                          ? 'bg-orange-600 text-white font-bold'
                          : theme === 'dark' ? 'bg-neutral-900 text-stone-300 hover:bg-neutral-850' : 'bg-white border text-neutral-700 hover:bg-neutral-50 shadow-sm'
                      }`}
                    >
                      সকল পোস্ট (Show All)
                    </button>
                    {categories.map((cat) => (
                      <button
                        key={cat._id}
                        onClick={() => setSelectedCategory(cat.slug)}
                        className={`px-4 py-1.5 rounded-full text-xs font-serif font-semibold transition-all cursor-pointer ${
                          selectedCategory === cat.slug
                            ? 'bg-orange-600 text-white font-bold'
                            : theme === 'dark' ? 'bg-neutral-900 text-stone-300 hover:bg-neutral-850' : 'bg-white border text-neutral-700 hover:bg-neutral-50 shadow-sm'
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>

                  {/* Informative counts badge */}
                  <span className="text-xs opacity-75 font-serif">
                    খুঁজে পাওয়া গেছে: <strong className="text-orange-500 font-sans">{posts.length}</strong> টি পোস্ট
                  </span>
                </div>

                {/* General data logs loaders */}
                {isLoading && (
                  <div className="flex flex-col items-center justify-center py-24 gap-3 text-orange-600">
                    <span className="w-8 h-8 border-3 border-orange-500 border-t-transparent animate-spin rounded-full"></span>
                    <span className="text-sm font-serif animate-pulse">নিবন্ধসমূহ লোড করা হচ্ছে...</span>
                  </div>
                )}

                {!isLoading && errorMsg && (
                  <div className={`p-5 rounded-lg border flex gap-3 text-sm font-serif items-center ${
                    theme === 'dark' ? 'bg-rose-950/40 border-rose-500/20 text-rose-300' : 'bg-rose-50 border-rose-150 text-rose-800'
                  }`}>
                    <AlertCircle className="shrink-0" size={18} />
                    <div>{errorMsg}. অনুগ্রহ করে রিস্টার দেব সার্ভার অথবা ডাটাবেস ইউজার পাসওয়ার্ড যাচাই করুন।</div>
                  </div>
                )}

                {/* Empty listings check */}
                {!isLoading && posts.length === 0 && !errorMsg && (
                  <div className="text-center py-20 border border-dashed border-neutral-600/20 rounded-lg flex flex-col items-center gap-3">
                    <Search size={32} className="text-stone-400 opacity-60 animate-bounce" />
                    <h3 className="text-lg font-serif font-bold">কোনো নিবন্ধ খুঁজে পাওয়া যায়নি</h3>
                    <p className="text-xs opacity-75 font-serif max-w-sm mx-auto">
                      দুঃখিত, আপনার ফিল্টারকৃত ক্যাটাগরি বা শব্দ সোর্সে কোনো নিবন্ধ ডাটাবেসে নেই। লেখক স্টুডিও প্যানেলে লগইন করে নতুন নতুন পোস্ট প্রকাশ করুন।
                    </p>
                    <button 
                      onClick={() => { setSelectedCategory(null); setSearchQuery(''); }}
                      className="px-4 py-1.5 bg-orange-600 text-white font-serif text-xs rounded hover:bg-orange-700 transition-colors shadow font-bold mt-2 cursor-pointer"
                    >
                      ফিল্টার রিমুভ করুন
                    </button>
                  </div>
                )}

                {/* STATS LIST GRID & MAIN BANNER IF DATA IS LOADED */}
                {!isLoading && posts.length > 0 && (
                  <div className="space-y-12 animate-fade-in">
                    
                    {/* EDITORIAL FEATURED POST LAYOUT (ONLY ON HOME VIEW WITHOUT FILTERS) */}
                    {!selectedCategory && !searchQuery && featuredPost && (
                      <div 
                        onClick={() => handleSelectPostBySlug(featuredPost.slug)}
                        className={`group cursor-pointer border rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 md:max-h-[30rem] [container-type:inline-size] shadow-sm hover:shadow-md transition-all duration-300 ${
                          theme === 'dark' 
                            ? 'bg-neutral-900 border-neutral-800 hover:border-orange-500/35' 
                            : 'bg-white border-neutral-100 hover:border-orange-500/20'
                        }`}
                      >
                        {/* Featured cover */}
                        <div className="lg:col-span-7 bg-neutral-850 h-60 md:h-[30rem] overflow-hidden relative">
                          <img 
                            src={featuredPost.thumbnail || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200'} 
                            alt={featuredPost.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                          <span className="absolute top-4 left-4 bg-orange-600 font-bold font-serif text-white text-[10px] uppercase px-3 py-1 rounded-full shadow-md tracking-wider">
                            আজকের মূল নিবন্ধ (Featured)
                          </span>
                        </div>

                        {/* Featured info */}
                        <div className="lg:col-span-5 p-6 md:p-8 flex flex-col justify-between gap-6">
                          <div className="space-y-3.5">
                            <span className="text-[10px] font-mono tracking-widest text-orange-500 uppercase font-bold">
                              {featuredPost.category && typeof featuredPost.category === 'object' ? featuredPost.category.name : 'বিজ্ঞান ও প্রযুক্তি'}
                            </span>

                            <h2 className={`font-serif font-black text-2xl md:text-3xl leading-snug group-hover:text-orange-500 transition-colors ${
                              theme === 'dark' ? 'text-white' : 'text-neutral-950'
                            }`}>
                              {featuredPost.title}
                            </h2>

                            <p className="text-xs opacity-75 font-serif leading-relaxed line-clamp-4">
                              {featuredPost.content ? featuredPost.content.replace(/<[^>]*>/g, ' ').substring(0, 240).trim() + '...' : ''}
                            </p>
                          </div>

                          {/* Featured statistics logs */}
                          <div className="pt-4 border-t border-dotted border-neutral-700/10 flex items-center justify-between text-[11px] font-mono opacity-80 select-none">
                            <span className="flex items-center gap-1">
                              <Calendar size={13} className="text-orange-500" />
                              {featuredPost.createdAt ? new Date(featuredPost.createdAt).toLocaleDateString('bn-BD', { year: 'numeric', month: 'long', day: 'numeric' }) : 'অপ্রকাশিত'}
                            </span>
                            <span className="flex items-center gap-1 font-bold text-orange-500">
                              <Eye size={13} />
                              {(featuredPost.views || 0).toLocaleString('bn-BD')} পঠিত
                            </span>
                          </div>

                        </div>
                      </div>
                    )}

                    {/* MAIN RESPONSIVE ARTICLE CARD GRID */}
                    <div>
                      {/* Section heading title */}
                      <div className="flex items-center gap-2 mb-6 border-l-4 border-orange-600 pl-3">
                        <h3 className="font-serif font-black text-xl md:text-2xl">
                          {!selectedCategory && !searchQuery ? 'সাম্প্রতিক নিবন্ধসমূহ (Recent Articles)' : 'সন্ধানকৃত নিবন্ধসমূহ (Searched Results)'}
                        </h3>
                      </div>

                      {/* Display cards */}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* On general Home, featured is first, so grid remaining posts. If filter is active, grid all posts. */}
                        {(!selectedCategory && !searchQuery) ? (
                          remainingPosts.map((post) => (
                            <PostCard 
                              key={post._id}
                              post={post}
                              theme={theme}
                              onClick={() => handleSelectPostBySlug(post.slug)}
                            />
                          ))
                        ) : (
                          posts.map((post) => (
                            <PostCard 
                              key={post._id}
                              post={post}
                              theme={theme}
                              onClick={() => handleSelectPostBySlug(post.slug)}
                            />
                          ))
                        )}
                      </div>
                    </div>

                  </div>
                )}

              </div>
            )}

          </div>
        )}

        {/* WRITER LANDSPACE : CMS ADMIN CONTROL SHEET */}
        {currentView === 'admin' && (
          <AdminPanel 
            posts={posts}
            categories={categories}
            token={token}
            onLogin={handleLogin}
            onLogout={handleLogout}
            onRefreshData={handleDataRefresh}
            theme={theme}
          />
        )}

        {/* DEVELOPER LANDSPACE : TESTING PLAYGROUND */}
        {currentView === 'developer' && (
          <DeveloperConsole 
            token={token}
            theme={theme}
            dbMode={healthStatus?.databaseFallback ? 'Offline LocalDB' : 'MongoDB Atlas Connection'}
          />
        )}

      </main>

      {/* Footer element */}
      <BlogFooter 
        theme={theme} 
        onChangeView={(view) => {
          setCurrentView(view);
          setSelectedPost(null);
        }}
      />

    </div>
  );
}
