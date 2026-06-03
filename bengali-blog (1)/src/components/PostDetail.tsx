import React, { useState, useEffect } from 'react';
import { IPost } from '../types';
import { 
  ArrowLeft, 
  Calendar, 
  Eye, 
  Tag, 
  CornerDownRight, 
  MessageSquare,
  User,
  Send,
  Linkedin,
  Facebook,
  Twitter,
  Copy,
  Check
} from 'lucide-react';

interface PostDetailProps {
  post: IPost;
  theme: 'light' | 'dark';
  onBack: () => void;
}

interface IComment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export default function PostDetail({ post, theme, onBack }: PostDetailProps) {
  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState<IComment[]>([]);
  const [copiedLink, setCopiedLink] = useState(false);

  // Load custom dummy/test comments matching this specific post from localStorage
  useEffect(() => {
    const key = `comments_${post._id}`;
    const stored = localStorage.getItem(key);
    if (stored) {
      setComments(JSON.parse(stored));
    } else {
      // Default initial local test comments matching Bengali blog
      const defaults: IComment[] = [
        {
          id: '1',
          author: 'কাজী আশফাক',
          text: 'খুবই সময়োপযোগী ও চমৎকার তথ্যবহুল নিবন্ধ। বাংলা ভাষার বিকাশে আধুনিক কৃত্তিম বুদ্ধিমত্তার ব্যবহার সত্যিই অপার সম্ভাবনা বহন করছে। লেখককে অসংখ্য ধন্যবাদ!',
          createdAt: new Date(Date.now() - 3600000 * 24).toISOString() // 1 day ago
        },
        {
          id: '2',
          author: 'ড. নাবিলা ইয়াসমিন',
          text: 'ধন্যবাদ চমৎকার লেখনীর জন্য। তবে এআই দ্বারা তৈরি ভুল বা বিকৃত বাংলা তথ্যের বিস্তার এবং ইউনিকোড ফন্ট ফিল্টারিং সংক্রান্ত চ্যালেঞ্জগুলো কীভাবে মোকাবিলা করা যায় সে বিষয়েরও কিছুটা বিস্তারিত আলোকপাত থাকলে ভালো হতো।',
          createdAt: new Date(Date.now() - 3600000 * 3).toISOString() // 3 hours ago
        }
      ];
      setComments(defaults);
      localStorage.setItem(key, JSON.stringify(defaults));
    }
  }, [post._id]);

  // Command to post local simulated comment
  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentAuthor.trim() || !commentText.trim()) return;

    const newComment: IComment = {
      id: Math.random().toString(),
      author: commentAuthor.trim(),
      text: commentText.trim(),
      createdAt: new Date().toISOString()
    };

    const updated = [newComment, ...comments];
    setComments(updated);
    localStorage.setItem(`comments_${post._id}`, JSON.stringify(updated));

    setCommentAuthor('');
    setCommentText('');
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const publishDate = post.createdAt 
    ? new Date(post.createdAt).toLocaleDateString('bn-BD', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    : 'অপ্রকাশিত তারিখ';

  return (
    <div className={`max-w-4xl mx-auto py-6 px-4 animate-fade-in transition-colors duration-200 ${
      theme === 'dark' ? 'text-neutral-100' : 'text-neutral-900'
    }`}>
      
      {/* Return Navigation */}
      <button 
        onClick={onBack}
        className={`inline-flex items-center gap-2 mb-6 px-4 py-2 hover:shadow border rounded transition-all cursor-pointer font-serif ${
          theme === 'dark' 
            ? 'border-neutral-800 text-neutral-300 bg-neutral-900 hover:bg-neutral-850 hover:text-white' 
            : 'border-neutral-200 text-neutral-600 bg-white hover:bg-neutral-50 hover:text-black'
        } text-sm`}
      >
        <ArrowLeft size={15} /> ফিরে যান (Back to Articles)
      </button>

      <article className="space-y-6">
        
        {/* Category badge */}
        <div>
          <span className="bg-orange-600/10 text-orange-500 border border-orange-500/20 text-xs font-bold font-serif uppercase tracking-widest px-3 py-1 rounded">
            {post.category && typeof post.category === 'object' ? post.category.name : 'বিজ্ঞান ও প্রযুক্তি'}
          </span>
        </div>

        {/* Dynamic Title */}
        <h1 className="text-3xl md:text-5xl font-serif font-black leading-tight tracking-tight">
          {post.title}
        </h1>

        {/* Info header parameters */}
        <div className={`flex flex-wrap items-center gap-y-3 gap-x-6 py-4 border-y text-xs font-mono opacity-80 ${
          theme === 'dark' ? 'border-neutral-800' : 'border-neutral-100'
        }`}>
          <span className="flex items-center gap-1.5">
            <Calendar size={13} className="text-orange-500" />
            প্রকাশ কাল: {publishDate}
          </span>
          <span className="flex items-center gap-1.5">
            <Eye size={13} className="text-orange-500" />
            পঠিত সংখ্যা: <strong className="text-orange-500">{(post.views || 0).toLocaleString('bn-BD')} বার</strong> পঠিত
          </span>
          <span className="flex items-center gap-1.5 bg-orange-600/5 px-2.5 py-0.5 rounded border border-orange-500/10 font-serif">
            লেখক: <strong className="text-orange-600 ml-1">সম্পাদকীয় প্যানেল</strong>
          </span>
        </div>

        {/* Hero image scale */}
        <div className="relative aspect-video rounded-xl overflow-hidden bg-neutral-850 border border-neutral-700/10 shadow-lg">
          <img 
            src={post.thumbnail || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200'} 
            alt={post.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Real Content Body (displays styled custom HTML/Markdown posts) */}
        <div 
          className={`font-serif text-lg leading-relaxed space-y-6 markdown-body ${
            theme === 'dark' ? 'text-neutral-200' : 'text-neutral-800'
          }`}
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        {/* Tags footer */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-6 border-t border-dashed border-neutral-700/20">
            <span className="text-xs font-bold font-serif flex items-center gap-1 opacity-70">
              <Tag size={13} className="text-orange-500" /> ট্যাগসমূহ (Tags):
            </span>
            {post.tags.map((tag, idx) => (
              <span 
                key={idx}
                className={`text-xs font-serif px-3 py-1 rounded border ${
                  theme === 'dark' 
                    ? 'bg-neutral-850 border-neutral-800 text-stone-300' 
                    : 'bg-neutral-50 border-neutral-200 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                {tag}
              </span>
            ))}
          </div>
        )}

      </article>

      {/* Social and action triggers */}
      <div className={`flex flex-wrap items-center justify-between gap-4 mt-8 p-4 rounded border ${
        theme === 'dark' ? 'bg-neutral-900/50 border-neutral-800' : 'bg-neutral-50 border-neutral-250/30'
      }`}>
        <span className="text-xs font-semibold font-serif">এই নিবন্ধটি বন্ধুদের সাথে শেয়ার করুন:</span>
        <div className="flex items-center gap-2">
          
          <button 
            onClick={handleCopyLink}
            className={`p-2 rounded-full border transition-all ${
              theme === 'dark' ? 'border-neutral-800 hover:bg-neutral-800 text-neutral-300' : 'border-neutral-200 hover:bg-white text-neutral-600 shadow-sm'
            }`}
            title="লিঙ্ক কপি করুন"
          >
            {copiedLink ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
          </button>
        </div>
      </div>

      {/* REAL COMMENT MODULE (SIMULATED BUT HIGH-VALUE AND PERSISTENT IN STATE) */}
      <div className="mt-12 pt-8 border-t border-neutral-700/20 space-y-8">
        
        <div className="flex items-center gap-3">
          <MessageSquare className="text-orange-600" size={22} />
          <h3 className="text-xl md:text-2xl font-serif font-black">
            মন্তব্যসমূহ (Comments)
          </h3>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-orange-600 text-white">
            {comments.length}
          </span>
        </div>

        {/* Comment input form */}
        <form onSubmit={handleAddComment} className={`p-5 rounded-lg border flex flex-col gap-4 ${
          theme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-200 shadow-sm'
        }`}>
          <h4 className="text-xs font-bold font-serif text-orange-600 uppercase tracking-wider">
            মতামত দিন (Write a comment)
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] uppercase font-mono tracking-wider opacity-70 mb-1">
                আপনার নাম (Your Name)
              </label>
              <input 
                type="text" 
                placeholder="নাম লিখুন..."
                value={commentAuthor}
                onChange={(e) => setCommentAuthor(e.target.value)}
                className={`w-full text-xs font-serif px-3 py-2 border rounded focus:outline-none focus:ring-1 focus:ring-orange-500 ${
                  theme === 'dark' 
                    ? 'bg-neutral-850 border-neutral-700 text-white' 
                    : 'bg-neutral-50 border-neutral-250 text-neutral-950'
                }`}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-mono tracking-wider opacity-70 mb-1">
              আপনার মতামত (Your Comment)
            </label>
            <textarea 
              rows={3}
              placeholder="আপনার মূল্যবান মন্তব্যটি প্রকাশ করুন..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className={`w-full text-xs font-serif px-3 py-2 border rounded focus:outline-none focus:ring-1 focus:ring-orange-500 ${
                theme === 'dark' 
                  ? 'bg-neutral-850 border-neutral-700 text-white' 
                  : 'bg-neutral-50 border-neutral-250 text-neutral-950'
              }`}
              required
            ></textarea>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-serif bg-orange-600 hover:bg-orange-700 text-white inline-flex items-center gap-2 rounded transition-all font-bold shadow cursor-pointer"
            >
              <Send size={12} /> মন্তব্য করুন 
            </button>
          </div>
        </form>

        {/* List of comments */}
        <div className="space-y-4">
          {comments.length === 0 ? (
            <div className="text-center py-6 border border-dashed border-neutral-600/20 text-stone-500 text-xs font-serif">
              এখনো কোনো মন্তব্য করা হয়নি। আপনার মূল্যবান মন্তব্যটি প্রথম প্রকাশ করুন!
            </div>
          ) : (
            comments.map((comment) => (
              <div 
                key={comment.id}
                className={`p-4 rounded border flex gap-3 ${
                  theme === 'dark' ? 'bg-neutral-900/45 border-neutral-800' : 'bg-neutral-50/50 border-neutral-100 shadow-sm'
                }`}
              >
                <div className={`w-9 h-9 border rounded-full flex items-center justify-center shrink-0 uppercase font-bold text-xs font-serif ${
                  theme === 'dark' ? 'bg-neutral-800 text-orange-400 border-neutral-700' : 'bg-orange-50 text-orange-700 border-orange-150'
                }`}>
                  {comment.author[0] || 'উ'}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-serif font-bold opacity-90">{comment.author}</span>
                    <span className="text-[10px] font-mono opacity-50">
                      {new Date(comment.createdAt).toLocaleDateString('bn-BD', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs font-serif leading-relaxed opacity-80 whitespace-pre-wrap">{comment.text}</p>
                </div>
              </div>
            ))
          )}
        </div>

      </div>

    </div>
  );
}
