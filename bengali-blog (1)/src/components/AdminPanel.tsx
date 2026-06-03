import React, { useState, useEffect } from 'react';
import { IPost, ICategory } from '../types';
import { 
  PlusCircle, 
  Tag, 
  Trash2, 
  Edit3, 
  Layers, 
  FileText, 
  Eye, 
  Key, 
  Activity, 
  Plus, 
  ArrowLeft,
  X,
  FileUp,
  RefreshCw,
  LogOut,
  ChevronRight,
  BookOpen
} from 'lucide-react';

interface AdminPanelProps {
  posts: IPost[];
  categories: ICategory[];
  token: string;
  onLogin: (token: string) => void;
  onLogout: () => void;
  onRefreshData: () => Promise<void>;
  theme: 'light' | 'dark';
}

// Preset Unsplash cover thumbnails for Bengali authors
const PRESET_COVERS = [
  { name: 'বিজ্ঞান ও প্রযুক্তি (Science Nodes)', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800' },
  { name: 'বই ও সৃজনশীল রচনা (Fine Books)', url: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800' },
  { name: 'ভ্রমণ ও নদীমাতৃক দেশ (Beautiful River)', url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800' },
  { name: 'বাঙালি সংস্কৃতি ও মৃৎশিল্প (Clays & Culture)', url: 'https://images.unsplash.com/photo-1617791160536-598cf32026fb?w=800' },
  { name: 'প্রকৃতি ও সবুজ ক্যাম্পাস (Green Leaves)', url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800' }
];

export default function AdminPanel({
  posts,
  categories,
  token,
  onLogin,
  onLogout,
  onRefreshData,
  theme
}: AdminPanelProps) {
  // Login fields
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('adminpassword');
  const [authMsg, setAuthMsg] = useState<{ type: 'success' | 'refused'; text: string } | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Applet management state
  const [activeSubTab, setActiveSubTab] = useState<'posts' | 'categories'>('posts');
  
  // Create / Edit state
  const [isEditing, setIsEditing] = useState(false);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  
  // Post form state
  const [postTitle, setPostTitle] = useState('');
  const [postSlug, setPostSlug] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postThumbnail, setPostThumbnail] = useState(PRESET_COVERS[0].url);
  const [postCategory, setPostCategory] = useState('');
  const [postTags, setPostTags] = useState('');
  
  // Custom Thumbnail helper toggle
  const [customThumbToggle, setCustomThumbToggle] = useState(false);
  const [customThumbUrl, setCustomThumbUrl] = useState('');

  // Category Form State
  const [newCatName, setNewCatName] = useState('');
  const [newCatSlug, setNewCatSlug] = useState('');
  
  // Generic Feedback States
  const [formMsg, setFormMsg] = useState<{ type: 'success' | 'refused'; text: string } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  
  // Delete Confirmation helpers
  const [postToDelete, setPostToDelete] = useState<IPost | null>(null);

  // Setup category selection default
  useEffect(() => {
    if (categories.length > 0 && !postCategory) {
      setPostCategory(categories[0]._id || categories[0].slug);
    }
  }, [categories, postCategory]);

  // Auth login dispatcher
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMsg(null);
    setLoginLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      
      if (res.ok && data.success) {
        onLogin(data.token);
        setAuthMsg({ type: 'success', text: 'লগইন সফল হয়েছে! JWT token attached securely.' });
      } else {
        setAuthMsg({ type: 'refused', text: data.message || 'ক্রেডেনশিয়ালস ভুল হয়েছে। অনুগ্রহ করে পুনরায় চেষ্টা করুন।' });
      }
    } catch (err) {
      setAuthMsg({ type: 'refused', text: 'সার্ভার সংযোগ ব্যর্থ হয়েছে।' });
    } finally {
      setLoginLoading(false);
    }
  };

  // Helper: Autofill slug on writing title
  const handleTitleChangeEx = (titleVal: string) => {
    setPostTitle(titleVal);
    // Convert text to clean SEO-friendly lowercase alpha slug
    const cleanSlug = titleVal
      .toLowerCase()
      .replace(/[^\w\u0980-\u09FF\s-]/g, '') // Keep alphanumeric and Bengali chars
      .trim()
      .replace(/\s+/g, '-');
    setPostSlug(cleanSlug);
  };

  // Dispatch Edit setup
  const openEditForm = (post: IPost) => {
    setEditingPostId(post._id);
    setPostTitle(post.title);
    setPostSlug(post.slug);
    setPostContent(post.content);
    setPostThumbnail(post.thumbnail);
    setPostCategory(post.category && typeof post.category === 'object' ? post.category._id : '');
    setPostTags(post.tags ? post.tags.join(', ') : '');
    setIsEditing(true);
    setFormMsg(null);
  };

  // Reset Article Form fields
  const resetPostForm = () => {
    setEditingPostId(null);
    setPostTitle('');
    setPostSlug('');
    setPostContent('');
    setPostThumbnail(PRESET_COVERS[0].url);
    if (categories.length > 0) {
      setPostCategory(categories[0]._id || categories[0].slug);
    }
    setPostTags('');
    setCustomThumbToggle(false);
    setCustomThumbUrl('');
    setIsEditing(false);
    setFormMsg(null);
  };

  // Action: Submit Publish or Edit Post
  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormMsg(null);
    setActionLoading(true);

    const thumbnailToUse = customThumbToggle ? customThumbUrl.trim() : postThumbnail;

    if (!postTitle.trim() || !postContent.trim() || !thumbnailToUse || !postCategory) {
      setFormMsg({ type: 'refused', text: 'অনুগ্রহ করে সমস্ত প্রয়োজনীয় ক্ষেত্রগুলো পূরণ করুন।' });
      setActionLoading(false);
      return;
    }

    try {
      const payload = {
        title: postTitle.trim(),
        slug: postSlug.trim(),
        content: postContent,
        thumbnail: thumbnailToUse,
        category: postCategory,
        tags: postTags
      };

      const url = editingPostId ? `/api/posts/${editingPostId}` : '/api/posts';
      const method = editingPostId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setFormMsg({
          type: 'success',
          text: editingPostId ? 'নিবন্ধটি সফলভাবে আপডেট করা হয়েছে।' : 'অভিনন্দন! নতুন নিবন্ধটি সফলভাবে প্রকাশিত হয়েছে।'
        });
        await onRefreshData();
        
        // Reset after successful creation but hold 1.5s to show message
        setTimeout(() => {
          resetPostForm();
        }, 1500);
      } else {
        setFormMsg({ type: 'refused', text: data.message || 'নিবন্ধ প্রকাশ করতে ব্যর্থ হয়েছে।' });
      }
    } catch (err) {
      setFormMsg({ type: 'refused', text: 'সার্ভার সংযোগ সমস্যা ঘটেছে।' });
    } finally {
      setActionLoading(false);
    }
  };

  // Action: Delete Post
  const handleConfirmDelete = async () => {
    if (!postToDelete) return;
    setFormMsg(null);
    setActionLoading(true);

    try {
      const res = await fetch(`/api/posts/${postToDelete._id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setFormMsg({ type: 'success', text: 'নিবন্ধটি সফলভাবে মুছে ফেলা হয়েছে।' });
        await onRefreshData();
        setPostToDelete(null);
      } else {
        setFormMsg({ type: 'refused', text: data.message || 'নিবন্ধটি মুছতে ব্যর্থ হয়েছে।' });
      }
    } catch (err) {
      setFormMsg({ type: 'refused', text: 'সার্ভার সংযোগে ত্রুটি ঘটেছে।' });
    } finally {
      setActionLoading(false);
    }
  };

  // Action: Create Category
  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormMsg(null);
    setActionLoading(true);

    if (!newCatName.trim()) {
      setFormMsg({ type: 'refused', text: 'ক্যাটাগরির নাম প্রদান করুন।' });
      setActionLoading(false);
      return;
    }

    try {
      const payload = {
        name: newCatName.trim(),
        slug: newCatSlug.trim() || undefined
      };

      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setFormMsg({ type: 'success', text: 'নতুন ক্যাটাগরি সফলভাবে সংযুক্ত করা হয়েছে।' });
        setNewCatName('');
        setNewCatSlug('');
        await onRefreshData();
      } else {
        setFormMsg({ type: 'refused', text: data.message || 'ক্যাটাগরি সংযুক্ত করা যায়নি।' });
      }
    } catch (err) {
      setFormMsg({ type: 'refused', text: 'সার্ভার সংযোগে ত্রুটি ঘটেছে।' });
    } finally {
      setActionLoading(false);
    }
  };

  // Render NOT Logged In view
  if (!token) {
    return (
      <div className={`max-w-md mx-auto py-12 px-4 animate-fade-in transition-colors ${
        theme === 'dark' ? 'text-neutral-100' : 'text-neutral-900'
      }`}>
        <div className={`p-8 border rounded-xl shadow-md ${
          theme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-200'
        }`}>
          <div className="flex flex-col items-center gap-3 text-center mb-6">
            <div className="w-12 h-12 bg-orange-600 rounded-full flex items-center justify-center text-white text-xl font-serif font-black">
              ল
            </div>
            <h2 className="text-2xl font-serif font-bold">লেখক প্যানেল লগইন</h2>
            <p className="text-xs opacity-75 font-serif max-w-xs">
              নিবন্ধসমূহ লিখতে, সম্পাদন করতে এবং ক্যাটাগরি কাস্টমাইজ করতে আপনার অ্যাডমিন ক্রেডেনশিয়ালস দিয়ে লগইন করুন।
            </p>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-mono tracking-widest uppercase mb-1 opacity-75">
                ব্যবহারকারীর নাম (Username)
              </label>
              <input 
                type="text" 
                value={username} 
                onChange={e => setUsername(e.target.value)}
                className={`w-full px-3 py-2 text-xs font-mono rounded border focus:outline-none focus:ring-1 focus:ring-orange-500 ${
                  theme === 'dark' 
                    ? 'bg-neutral-850 border-neutral-700 text-white' 
                    : 'bg-neutral-50 border-neutral-250 text-neutral-950'
                }`}
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono tracking-widest uppercase mb-1 opacity-75">
                পাসওয়ার্ড (Password)
              </label>
              <input 
                type="password" 
                value={password} 
                onChange={e => setPassword(e.target.value)}
                className={`w-full px-3 py-2 text-xs font-mono rounded border focus:outline-none focus:ring-1 focus:ring-orange-500 ${
                  theme === 'dark' 
                    ? 'bg-neutral-850 border-neutral-700 text-white' 
                    : 'bg-neutral-50 border-neutral-250 text-neutral-950'
                }`}
                required
              />
            </div>

            <button 
              type="submit"
              disabled={loginLoading}
              className="w-full py-2.5 px-4 bg-orange-600 hover:bg-orange-700 text-white font-serif text-sm font-bold shadow rounded transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:bg-stone-300"
            >
              <Key size={15} /> 
              {loginLoading ? 'লগইন লোড হচ্ছে...' : 'প্রবেশ করুন (Secure Login)'}
            </button>
          </form>

          <div className={`mt-5 p-3 rounded text-[11px] font-serif leading-relaxed ${
            theme === 'dark' ? 'bg-neutral-950/40 text-neutral-400 border border-neutral-800' : 'bg-neutral-50 text-neutral-600 border border-neutral-200'
          }`}>
            <span className="font-bold text-orange-600 block mb-0.5">ডিফল্ট অ্যাডমিন টেস্ট কী:</span>
            <span>ইউজারনেম: <code className="font-mono bg-black/10 px-1 py-0.5 rounded text-rose-500">admin</code> &nbsp;&bull;&nbsp; পাসওয়ার্ড: <code className="font-mono bg-black/10 px-1 py-0.5 rounded text-rose-500">adminpassword</code></span>
          </div>

          {authMsg && (
            <div className={`mt-4 p-3 text-xs leading-relaxed border rounded font-serif ${
              authMsg.type === 'success' 
                ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/35' 
                : 'bg-rose-950/40 text-rose-300 border-rose-500/35'
            }`}>
              {authMsg.text}
            </div>
          )}

        </div>
      </div>
    );
  }

  // Calculate quick stats indices
  const totalViews = posts.reduce((sum, p) => sum + (p.views || 0), 0);

  return (
    <div className={`max-w-7xl mx-auto py-6 px-4 md:px-6 animate-fade-in transition-colors duration-200 ${
      theme === 'dark' ? 'text-neutral-100' : 'text-neutral-900'
    }`}>
      
      {/* Editorial Dashboard Greeting Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 border-b pb-6 border-neutral-700/10">
        <div>
          <h2 className="text-2xl md:text-3xl font-serif font-black flex items-center gap-2">
            <Activity className="text-orange-600" size={24} />
            সৃজনশীল লেখক স্টুডিও
          </h2>
          <p className="text-xs opacity-75 font-serif mt-1">
            ম্যানেজমেন্ট পোর্টাল: প্রবন্ধ রচনা করুন, বিভাগ যুক্ত করুন এবং পরিসংখ্যান নিরীক্ষা করুন।
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button 
            onClick={() => onRefreshData()}
            className={`p-2 border rounded hover:shadow transition-all text-xs font-serif flex items-center gap-1 cursor-pointer ${
              theme === 'dark' ? 'border-neutral-800 bg-neutral-900 hover:bg-neutral-800' : 'border-neutral-200 bg-white hover:bg-neutral-50 shadow-sm'
            }`}
            title="ডাটা রিফ্রেশ করুন"
          >
            <RefreshCw size={13} className="text-orange-500" />
            রিফ্রেশ
          </button>
          
          <button 
            onClick={onLogout}
            className={`p-2 border rounded hover:shadow transition-all text-xs text-rose-500 font-serif flex items-center gap-1 cursor-pointer ${
              theme === 'dark' ? 'border-neutral-800 bg-neutral-900 hover:bg-neutral-800' : 'border-neutral-200 bg-white hover:bg-neutral-50 shadow-sm'
            }`}
          >
            <LogOut size={13} />
            বাহির হোন (Sign Out)
          </button>
        </div>
      </div>

      {/* DASHBOARD STATISTICS BADGES */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        
        <div className={`p-4 border rounded-lg flex items-center gap-4 ${
          theme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-150 shadow-sm'
        }`}>
          <div className="w-12 h-12 bg-orange-600/15 text-orange-600 rounded-full flex items-center justify-center shrink-0">
            <FileText size={22} />
          </div>
          <div className="space-y-0.5">
            <span className="text-[10px] uppercase font-mono text-neutral-500 tracking-wider">প্রকাশিত নিবন্ধ (Posts)</span>
            <span className="text-2xl font-serif font-black block">{posts.length.toLocaleString('bn-BD')} টি</span>
          </div>
        </div>

        <div className={`p-4 border rounded-lg flex items-center gap-4 ${
          theme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-150 shadow-sm'
        }`}>
          <div className="w-12 h-12 bg-orange-600/15 text-orange-600 rounded-full flex items-center justify-center shrink-0">
            <Eye size={22} />
          </div>
          <div className="space-y-0.5">
            <span className="text-[10px] uppercase font-mono text-neutral-500 tracking-wider">মোট ভিউয়ারশিপ (Reads)</span>
            <span className="text-2xl font-serif font-black block">{totalViews.toLocaleString('bn-BD')} বার পঠিত</span>
          </div>
        </div>

        <div className={`p-4 border rounded-lg flex items-center gap-4 ${
          theme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-150 shadow-sm'
        }`}>
          <div className="w-12 h-12 bg-orange-600/15 text-orange-600 rounded-full flex items-center justify-center shrink-0">
            <Layers size={22} />
          </div>
          <div className="space-y-0.5">
            <span className="text-[10px] uppercase font-mono text-neutral-500 tracking-wider">সক্রিয় বিভাগ (Categories)</span>
            <span className="text-2xl font-serif font-black block">{categories.length.toLocaleString('bn-BD')} টি</span>
          </div>
        </div>

      </section>

      {/* GLOBAL FEEDBACK MESSAGES */}
      {formMsg && (
        <div className={`mb-6 p-4 rounded-lg flex justify-between items-center border font-serif text-sm ${
          formMsg.type === 'success' 
            ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/35' 
            : 'bg-rose-950/40 text-rose-300 border-rose-500/35'
        }`}>
          <span>{formMsg.text}</span>
          <button onClick={() => setFormMsg(null)} className="opacity-60 hover:opacity-100"><X size={15} /></button>
        </div>
      )}

      {/* ARTICLE WRITING & DOCK MODE FORM */}
      {isEditing && (
        <section className={`mb-10 p-6 border rounded-xl shadow-lg relative ${
          theme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-250 shadow-md'
        }`}>
          <div className="flex justify-between items-center border-b pb-3 mb-5">
            <h3 className="text-lg font-serif font-bold text-orange-600 flex items-center gap-2">
              <PlusCircle size={18} />
              {editingPostId ? 'নিবন্ধ সম্পাদন ও সংশোধন (Editing Post)' : 'নতুন নিবন্ধ প্রকাশ স্টুডিও (Writing New Post)'}
            </h3>
            <button 
              onClick={resetPostForm}
              className={`p-1.5 border rounded hover:bg-neutral-500/15 ${
                theme === 'dark' ? 'border-neutral-800' : 'border-neutral-200'
              }`}
              title="ফর্ম বাতিল"
            >
              <X size={15} />
            </button>
          </div>

          <form onSubmit={handlePostSubmit} className="space-y-4">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-serif font-semibold mb-1 opacity-80">নিবন্ধের শিরোনাম (Article Title) *</label>
                <input 
                  type="text" 
                  value={postTitle}
                  onChange={(e) => handleTitleChangeEx(e.target.value)}
                  placeholder="যেমন: কৃত্রিম বুদ্ধিমত্তা এবং বাংলা ভাষা..."
                  className={`w-full px-3 py-2 text-xs font-serif rounded border focus:outline-none focus:ring-1 focus:ring-orange-500 ${
                    theme === 'dark' 
                      ? 'bg-neutral-850 border-neutral-700 text-white' 
                      : 'bg-neutral-50 border-neutral-250 text-neutral-950'
                  }`}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-serif font-semibold mb-1 opacity-80">এসইও ফ্রেন্ডলি স্লাগ (SEO Slug) *</label>
                <input 
                  type="text" 
                  value={postSlug}
                  onChange={(e) => setPostSlug(e.target.value)}
                  placeholder="artificial-intelligence-and-bengali-future"
                  className={`w-full px-3 py-2 text-xs font-mono rounded border focus:outline-none focus:ring-1 focus:ring-orange-500 ${
                    theme === 'dark' 
                      ? 'bg-neutral-850 border-neutral-700 text-white' 
                      : 'bg-neutral-50 border-neutral-250 text-neutral-950'
                  }`}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-serif font-semibold mb-1 opacity-80">বিভাগ নির্বাচন (Choose Category) *</label>
                <select
                  value={postCategory}
                  onChange={(e) => setPostCategory(e.target.value)}
                  className={`w-full px-3 py-2 text-xs font-serif rounded border focus:outline-none focus:ring-1 focus:ring-orange-500 cursor-pointer ${
                    theme === 'dark' 
                      ? 'bg-neutral-850 border-neutral-700 text-white' 
                      : 'bg-neutral-50 border-neutral-250 text-neutral-950'
                  }`}
                  required
                >
                  <option value="" disabled>-- বিভাগ সিলেক্ট করুন --</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-serif font-semibold mb-1 opacity-80">ট্যাগসমূহ (Tags - কমা দিয়ে আলাদা করুন)</label>
                <input 
                  type="text" 
                  value={postTags}
                  onChange={(e) => setPostTags(e.target.value)}
                  placeholder="যেমন: প্রযুক্তি, শিক্ষা, বাংলা ভাষা"
                  className={`w-full px-3 py-2 text-xs font-serif rounded border focus:outline-none focus:ring-1 focus:ring-orange-500 ${
                    theme === 'dark' 
                      ? 'bg-neutral-850 border-neutral-700 text-white' 
                      : 'bg-neutral-50 border-neutral-250 text-neutral-950'
                  }`}
                />
              </div>
            </div>

            {/* THUMBNAIL COVER SELECTOR (PRESETS & CUSTOM URLS) */}
            <div className="space-y-2">
              <div className="flex justify-between items-center flex-wrap gap-2">
                <label className="block text-xs font-serif font-semibold opacity-80">টপ কভার থাম্বনেইল ইমেজ (Cover Thumbnail URL) *</label>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-serif opacity-75">আপনার কাস্টম ইমেজ ব্যবহার করতে চান?</span>
                  <button 
                    type="button"
                    onClick={() => setCustomThumbToggle(!customThumbToggle)}
                    className="text-[10px] font-serif font-bold text-orange-600 hover:underline cursor-pointer"
                  >
                    {customThumbToggle ? 'প্রিসেট থাম্বনেইল ব্যবহার করুন' : 'কাস্টম ইমেজ লিঙ্ক বসান'}
                  </button>
                </div>
              </div>

              {customThumbToggle ? (
                <div>
                  <input 
                    type="url" 
                    value={customThumbUrl}
                    onChange={(e) => setCustomThumbUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/your-custom-photo..."
                    className={`w-full px-3 py-2 text-xs font-mono rounded border focus:outline-none focus:ring-1 focus:ring-orange-500 ${
                      theme === 'dark' 
                        ? 'bg-neutral-850 border-neutral-700 text-white' 
                        : 'bg-neutral-50 border-neutral-250 text-neutral-950'
                    }`}
                  />
                  <p className="text-[10px] text-stone-500 font-serif mt-1">Unsplash, Imgur বা যেকোনো বাহ্যিক HTTP ইমেজ সোর্স ব্যবহার করুন।</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-5 gap-2 pt-1">
                  {PRESET_COVERS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setPostThumbnail(preset.url)}
                      className={`relative aspect-video rounded overflow-hidden border transition-all ${
                        postThumbnail === preset.url 
                          ? 'border-orange-500 ring-2 ring-orange-500/20 shadow-md scale-[0.98]' 
                          : 'border-neutral-500/10 opacity-70 hover:opacity-100 hover:border-neutral-500/30'
                      }`}
                      title={preset.name}
                    >
                      <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 flex items-end p-1">
                        <span className="text-[8px] text-white font-serif line-clamp-1">{preset.name}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* RICH CONTENT BODY */}
            <div>
              <label className="block text-xs font-serif font-semibold mb-1 opacity-80">নিবন্ধের বিস্তারিত কনটেন্ট (Content Body - HTML/Markdown) *</label>
              <textarea 
                rows={10}
                value={postContent}
                onChange={(e) => setPostContent(e.target.value)}
                placeholder="<p>এখানে আপনার নিবন্ধের মূল বক্তব্য প্যারাগ্রাফ আকারে সাজান...</p>"
                className={`w-full p-4 text-xs font-mono rounded border focus:outline-none focus:ring-1 focus:ring-orange-500 leading-relaxed ${
                  theme === 'dark' 
                    ? 'bg-neutral-850 border-neutral-700 text-stone-200' 
                    : 'bg-neutral-50 border-neutral-250 text-neutral-950 shadow-inner'
                }`}
                required
              />
              <p className="text-[10px] text-stone-500 font-serif mt-1">এইচটিএমএল (যেমন: &lt;h3&gt;, &lt;p&gt;, &lt;strong&gt;, &lt;ul&gt;) কোড সরাসরি সমর্থন করে।</p>
            </div>

            {/* Action dispatch buttons */}
            <div className="flex justify-end gap-2 pt-2 border-t border-neutral-700/10">
              <button
                type="button"
                onClick={resetPostForm}
                className={`px-4 py-2 border rounded text-xs font-serif transition-all hover:bg-neutral-500/10 cursor-pointer ${
                  theme === 'dark' ? 'border-neutral-800 text-neutral-400' : 'border-neutral-200 text-neutral-600 bg-white'
                }`}
              >
                বাতিল করুন
              </button>

              <button
                type="submit"
                disabled={actionLoading}
                className="px-6 py-2 bg-orange-600 hover:bg-orange-700 text-white font-serif text-xs font-bold rounded shadow transition-all inline-flex items-center gap-1.5 cursor-pointer disabled:bg-stone-300"
              >
                <FileUp size={13} />
                {actionLoading ? 'প্রকাশ হচ্ছে...' : (editingPostId ? 'হালনাগাদ সম্পন্ন করুন (Update)' : 'নিবন্ধ প্রকাশ করুন (Publish)')}
              </button>
            </div>

          </form>
        </section>
      )}

      {/* WARNING DELETE DIALOG overlay */}
      {postToDelete && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className={`p-6 border rounded-xl max-w-sm w-full space-y-4 shadow-2xl ${
            theme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-200 text-neutral-900'
          }`}>
            <h3 className="text-lg font-serif font-bold text-rose-500 flex items-center gap-1.5">
              <Trash2 size={18} />
              নিবন্ধ মুছে ফেলার সতর্কতা
            </h3>
            <p className="text-xs font-serif leading-relaxed opacity-80">
              আপনি কি নিশ্চিতভাবে এই নিবন্ধটি ডিলিট করতে চান? <br />
              শিরোনাম: <strong>"{postToDelete.title}"</strong> <br /><br />
              <strong className="text-rose-500">সতর্কতা:</strong> এটি ডাটাবেস থেকে স্থায়ীভাবে ডিলিট হয়ে যাবে এবং পুনরুদ্ধার করা সম্ভব হবে না।
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setPostToDelete(null)}
                className={`px-3 py-1.5 border rounded text-xs font-serif hover:bg-neutral-500/10 cursor-pointer z-10 ${
                  theme === 'dark' ? 'border-neutral-800 text-stone-300 bg-neutral-850' : 'border-neutral-200 text-[#444] bg-neutral-50'
                }`}
              >
                বাতিল
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={actionLoading}
                className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-serif font-bold rounded cursor-pointer disabled:bg-stone-300"
              >
                {actionLoading ? 'মুছে ফেলা হচ্ছে...' : 'মুছে ফেলুন (Permanently Delete)'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WORKSPACE SECTIONS OVERVIEW */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left pane: Manage core articles (8 cols) */}
        <div className={`lg:col-span-8 border rounded-lg p-5 ${
          theme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-150 shadow-sm'
        }`}>
          <div className="flex justify-between items-center border-b pb-3.5 mb-4 flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <FileText className="text-orange-500" size={17} />
              <h3 className="font-serif font-bold text-base">নিবন্ধসমূহ পরিচালনা (Manage Articles)</h3>
            </div>

            {!isEditing && (
              <button
                onClick={() => { resetPostForm(); setIsEditing(true); }}
                className="text-xs font-serif font-bold bg-orange-600 hover:bg-orange-700 text-white px-3 py-1.5 rounded inline-flex items-center gap-1 cursor-pointer transition-all shadow"
              >
                <Plus size={14} /> নতুন নিবন্ধ লিখুন
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            {posts.length === 0 ? (
              <div className="text-center py-12 text-xs font-serif opacity-70">
                ডাটাবেসে কোনো নিবন্ধ খুঁজে পাওয়া যায়নি।
              </div>
            ) : (
              <table className="w-full text-left text-xs font-serif border-collapse">
                <thead>
                  <tr className={`border-b opacity-75 text-[11px] uppercase tracking-wider font-semibold ${theme === 'dark' ? 'border-neutral-800' : 'border-neutral-100 bg-neutral-50'}`}>
                    <th className="py-2.5 px-3">থাম্বনেইল</th>
                    <th className="py-2.5 px-2">নিবন্ধের শিরোনাম</th>
                    <th className="py-2.5 px-2 hidden sm:table-cell">বিভাগ</th>
                    <th className="py-2.5 px-2 font-mono text-center">পঠিত</th>
                    <th className="py-2.5 px-2 text-right">পদক্ষেপ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-500/10">
                  {posts.map((post) => (
                    <tr key={post._id} className="hover:bg-neutral-500/5 transition-colors">
                      <td className="py-3 px-3">
                        <img 
                          src={post.thumbnail || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100'} 
                          alt={post.title}
                          referrerPolicy="no-referrer"
                          className="w-12 h-8 object-cover rounded bg-neutral-800"
                        />
                      </td>
                      <td className="py-3 px-2 max-w-xs sm:max-w-md">
                        <div className="font-bold line-clamp-1 opacity-95">{post.title}</div>
                        <div className="text-[10px] font-mono opacity-50 line-clamp-1 mt-0.5">Slug: {post.slug}</div>
                      </td>
                      <td className="py-3 px-2 hidden sm:table-cell">
                        <span className="px-2 py-0.5 rounded text-[11px] bg-neutral-500/10 inline-block">
                          {post.category && typeof post.category === 'object' ? post.category.name : 'বিজ্ঞান ও প্রযুক্তি'}
                        </span>
                      </td>
                      <td className="py-3 px-2 font-mono text-center">
                        {(post.views || 0).toLocaleString('bn-BD')}
                      </td>
                      <td className="py-3 px-2 text-right">
                        <div className="flex justify-end gap-1">
                          <button
                            onClick={() => openEditForm(post)}
                            className={`p-1.5 border rounded hover:text-orange-500 hover:border-orange-500/20 transition-all cursor-pointer ${
                              theme === 'dark' ? 'border-neutral-800 text-stone-300 hover:bg-neutral-800' : 'border-neutral-200 text-stone-600 bg-white hover:bg-neutral-50'
                            }`}
                            title="সম্পাদন করুন (Edit)"
                          >
                            <Edit3 size={13} />
                          </button>
                          <button
                            onClick={() => setPostToDelete(post)}
                            className={`p-1.5 border rounded hover:text-rose-500 hover:border-rose-500/20 transition-all cursor-pointer ${
                              theme === 'dark' ? 'border-neutral-800 text-stone-300 hover:bg-neutral-800' : 'border-neutral-200 text-stone-600 bg-white hover:bg-neutral-50'
                            }`}
                            title="মুছে ফেলুন (Delete)"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Right pane: Manage Categories (4 cols) */}
        <div className="lg:col-span-4 space-y-5">
          
          {/* Quick Create Category panel */}
          <div className={`border rounded-lg p-5 ${
            theme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-150 shadow-sm'
          }`}>
            <div className="flex items-center gap-2 border-b pb-3 mb-4">
              <Layers className="text-orange-500" size={17} />
              <h3 className="font-serif font-bold text-base">নতুন ক্যাটাগরি তৈরি</h3>
            </div>

            <form onSubmit={handleCategorySubmit} className="space-y-3">
              <div>
                <label className="block text-[11px] font-serif font-semibold opacity-75 mb-1">ক্যাটাগরির নাম (Category Name) *</label>
                <input 
                  type="text" 
                  value={newCatName}
                  onChange={(e) => {
                    setNewCatName(e.target.value);
                    // Derived slug
                    setNewCatSlug(e.target.value.toLowerCase().trim().replace(/[^\w\u0980-\u09FF\s-]/g, '').replace(/\s+/g, '-'));
                  }}
                  placeholder="যেমন: খেলাধুলা (Sports)"
                  className={`w-full px-3 py-2 text-xs font-serif rounded border focus:outline-none focus:ring-1 focus:ring-orange-500 ${
                    theme === 'dark' 
                      ? 'bg-neutral-850 border-neutral-700 text-white' 
                      : 'bg-neutral-50 border-neutral-250 text-neutral-950'
                  }`}
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-serif font-semibold opacity-75 mb-1">ক্যাটাগরি স্লাগ (Category Slug - optional)</label>
                <input 
                  type="text" 
                  value={newCatSlug}
                  onChange={(e) => setNewCatSlug(e.target.value)}
                  placeholder="sports"
                  className={`w-full px-3 py-2 text-xs font-mono rounded border focus:outline-none focus:ring-1 focus:ring-orange-500 ${
                    theme === 'dark' 
                      ? 'bg-neutral-850 border-neutral-700 text-white' 
                      : 'bg-neutral-50 border-neutral-250 text-neutral-950'
                  }`}
                />
              </div>

              <button
                type="submit"
                disabled={actionLoading}
                className="w-full py-2 bg-orange-600 hover:bg-orange-700 text-white font-serif text-xs font-bold rounded shadow transition-all inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus size={14} /> ক্যাটাগরি যুক্ত করুন
              </button>
            </form>
          </div>

          {/* List existing Categories for review */}
          <div className={`border rounded-lg p-5 ${
            theme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-150 shadow-sm'
          }`}>
            <div className="flex items-center gap-2 border-b pb-3 mb-4">
              <Tag className="text-orange-500" size={17} />
              <h3 className="font-serif font-bold text-base">বিদ্যমান ক্যাটাগরিসমূহ ({categories.length})</h3>
            </div>

            <div className="flex flex-col gap-1.5 max-h-60 overflow-y-auto pr-1">
              {categories.map((cat) => (
                <div 
                  key={cat._id}
                  className={`flex items-center justify-between p-2.5 rounded border text-xs font-serif ${
                    theme === 'dark' ? 'bg-neutral-850/50 border-neutral-800' : 'bg-neutral-50 border-neutral-100 shadow-sm'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="font-bold opacity-90">{cat.name}</div>
                    <div className="text-[10px] font-mono opacity-50">Slug: {cat.slug}</div>
                  </div>
                  <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-orange-600/10 text-orange-600 border border-orange-500/15 font-bold uppercase tracking-wider">Active</span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </section>

    </div>
  );
}
