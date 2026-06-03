import React from 'react';
import { IPost } from '../types';
import { Eye, Calendar, ArrowRight } from 'lucide-react';

interface PostCardProps {
  key?: React.Key;
  post: IPost;
  theme: 'light' | 'dark';
  onClick: () => void;
}

export default function PostCard({ post, theme, onClick }: PostCardProps) {
  // Try to parse readable date
  const publishDate = post.createdAt 
    ? new Date(post.createdAt).toLocaleDateString('bn-BD', { year: 'numeric', month: 'long', day: 'numeric' })
    : 'অপ্রকাশিত তারিখ';

  // Extract a text snippet from post.content HTML securely without showing tags
  const cleanSnippet = (htmlContent: string) => {
    if (!htmlContent) return '';
    const plainText = htmlContent.replace(/<[^>]*>/g, ' ');
    return plainText.length > 120 ? plainText.substring(0, 120).trim() + '...' : plainText;
  };

  return (
    <article 
      onClick={onClick}
      className={`group cursor-pointer border rounded-lg overflow-hidden transition-all duration-300 flex flex-col h-full shadow-sm hover:shadow-md ${
        theme === 'dark' 
          ? 'bg-neutral-900 border-neutral-800 hover:border-orange-500/30' 
          : 'bg-white border-neutral-100/90 hover:border-orange-500/20'
      }`}
    >
      {/* Thumbnail Frame */}
      <div className="relative aspect-video w-full overflow-hidden bg-neutral-800">
        <img 
          src={post.thumbnail || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800'} 
          alt={post.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
          <span className="bg-orange-600 text-white text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-full shadow-sm">
            {post.category && typeof post.category === 'object' ? post.category.name : 'বিজ্ঞান ও প্রযুক্তি'}
          </span>
        </div>
      </div>

      {/* Card Content body */}
      <div className="p-5 flex-1 flex flex-col gap-3">
        {/* Date and views */}
        <div className="flex items-center gap-4 text-[11px] font-mono opacity-65">
          <span className="flex items-center gap-1">
            <Calendar size={12} className="text-orange-500" />
            {publishDate}
          </span>
          <span className="flex items-center gap-1">
            <Eye size={12} className="text-orange-500" />
            {(post.views || 0).toLocaleString('bn-BD')} পঠিত
          </span>
        </div>

        {/* Article Title */}
        <h3 className={`font-serif font-bold text-lg leading-snug group-hover:text-orange-500 transition-colors ${
          theme === 'dark' ? 'text-white' : 'text-neutral-900'
        }`}>
          {post.title}
        </h3>

        {/* Content Preview Snippet */}
        <p className="text-xs leading-relaxed opacity-75 font-serif line-clamp-3">
          {cleanSnippet(post.content)}
        </p>

        {/* Tags footer */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-auto pt-2">
            {post.tags.map((tag, idx) => (
              <span 
                key={idx}
                className={`text-[9px] font-mono px-2 py-0.5 rounded-full ${
                  theme === 'dark' 
                    ? 'bg-neutral-850 text-stone-300 border border-neutral-800' 
                    : 'bg-neutral-100 text-stone-600 border border-neutral-200/50'
                }`}
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Call to action arrow */}
        <div className="flex justify-end pt-2 border-t border-dotted border-neutral-700/10 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="text-[11px] font-bold font-serif text-orange-600 inline-flex items-center gap-1">
            বিস্তারিত পড়ুন <ArrowRight size={13} />
          </span>
        </div>
      </div>
    </article>
  );
}
