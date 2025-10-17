'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Heart, 
  MessageCircle, 
  Edit, 
  Trash2, 
  Flag, 
  MoreVertical,
  Share2,
  Bookmark,
  Eye,
  Pin,
  Lock,
  CheckCircle,
  ShieldCheck
} from 'lucide-react';

interface Post {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  author_id: string;
  author_name?: string;
  author_role?: 'user' | 'moderator' | 'admin';
  is_verified?: boolean;
  created_at: string;
  updated_at?: string;
  like_count: number;
  reply_count: number;
  view_count?: number;
  is_liked?: boolean;
  is_bookmarked?: boolean;
  is_pinned?: boolean;
  is_locked?: boolean;
  reply_preview?: {
    author_name: string;
    content: string;
    created_at: string;
  };
}

interface PostCardProps {
  post: Post;
  currentUserId?: string;
  onLike?: (postId: string) => Promise<void>;
  onBookmark?: (postId: string) => Promise<void>;
  onEdit?: (postId: string) => void;
  onDelete?: (postId: string) => Promise<void>;
  onReport?: (postId: string) => void;
  onReply?: (postId: string) => void;
  onShare?: (postId: string) => void;
  onPin?: (postId: string) => Promise<void>;
  onLock?: (postId: string) => Promise<void>;
  showActions?: boolean;
}

export default function PostCard({ 
  post, 
  currentUserId,
  onLike,
  onBookmark,
  onEdit,
  onDelete,
  onReport,
  onReply,
  onShare,
  onPin,
  onLock,
  showActions = true 
}: PostCardProps) {
  const [liked, setLiked] = useState(post.is_liked || false);
  const [bookmarked, setBookmarked] = useState(post.is_bookmarked || false);
  const [likeCount, setLikeCount] = useState(post.like_count);
  const [showMenu, setShowMenu] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [likeAnimating, setLikeAnimating] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const isAuthor = currentUserId === post.author_id;
  const isModerator = post.author_role === 'moderator' || post.author_role === 'admin';
  
  const formattedDate = formatRelativeTime(new Date(post.created_at));

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLike = async () => {
    if (!onLike) return;
    
    try {
      setLiked(!liked);
      setLikeCount(liked ? likeCount - 1 : likeCount + 1);
      
      // Trigger animation
      if (!liked) {
        setLikeAnimating(true);
        setTimeout(() => setLikeAnimating(false), 600);
      }
      
      await onLike(post.id);
    } catch (error) {
      // Revert on error
      setLiked(liked);
      setLikeCount(likeCount);
      console.error('Error liking post:', error);
    }
  };

  const handleBookmark = async () => {
    if (!onBookmark) return;
    
    try {
      setBookmarked(!bookmarked);
      await onBookmark(post.id);
    } catch (error) {
      setBookmarked(bookmarked);
      console.error('Error bookmarking post:', error);
    }
  };

  const handleDelete = async () => {
    if (!onDelete) return;
    
    const confirmed = confirm('Are you sure you want to delete this post? This action cannot be undone.');
    if (!confirmed) return;

    try {
      setDeleting(true);
      await onDelete(post.id);
    } catch (error) {
      console.error('Error deleting post:', error);
      alert('Failed to delete post. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const handleShare = () => {
    if (onShare) {
      onShare(post.id);
    } else {
      // Default share behavior
      if (navigator.share) {
        navigator.share({
          title: post.title,
          text: post.content.substring(0, 200),
          url: window.location.href,
        }).catch(err => console.log('Error sharing:', err));
      }
    }
  };

  // Simple markdown rendering (basic support)
  const renderContent = (content: string) => {
    // Truncate if too long
    const maxLength = 400;
    const truncated = content.length > maxLength 
      ? content.substring(0, maxLength) + '...' 
      : content;
    
    return truncated
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code class="bg-gray-100 px-1 rounded">$1</code>')
      .replace(/\n/g, '<br />');
  };

  // Get initials for avatar
  const getInitials = (name?: string) => {
    if (!name) return 'U';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  // Get role badge
  const getRoleBadge = () => {
    if (post.author_role === 'admin') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-purple-100 text-purple-700">
          <ShieldCheck className="w-3 h-3" />
          Admin
        </span>
      );
    }
    if (post.author_role === 'moderator') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-blue-100 text-blue-700">
          <ShieldCheck className="w-3 h-3" />
          Moderator
        </span>
      );
    }
    return null;
  };

  return (
    <div 
      className={`
        bg-white rounded-2xl shadow-md hover:shadow-xl 
        transition-all duration-300
        ${deleting ? 'opacity-50 pointer-events-none' : ''}
        ${post.is_pinned ? 'border-l-4 border-l-blue-500' : ''}
        ${post.is_locked ? 'bg-gray-50' : ''}
        ${isAuthor ? 'border border-blue-100' : ''}
        animate-in fade-in slide-in-from-bottom-4 duration-500
      `}
    >
      <div className="p-6">
        {/* Pinned/Locked Badges */}
        {(post.is_pinned || post.is_locked) && (
          <div className="flex gap-2 mb-3">
            {post.is_pinned && (
              <span className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-full bg-blue-50 text-blue-700">
                <Pin className="w-3 h-3" />
                Pinned Post
              </span>
            )}
            {post.is_locked && (
              <span className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-full bg-gray-200 text-gray-700">
                <Lock className="w-3 h-3" />
                Locked
              </span>
            )}
          </div>
        )}

        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-sm shadow-md">
                {getInitials(post.author_name)}
              </div>
              {/* Online Status - could be dynamic */}
              <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
            </div>

            {/* Author Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-0.5">
                <span className="font-semibold text-gray-900 truncate">
                  {post.author_name || 'Anonymous'}
                </span>
                {post.is_verified && (
                  <CheckCircle className="w-4 h-4 text-blue-500 fill-current flex-shrink-0" />
                )}
                {getRoleBadge()}
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-900">
                <span>{formattedDate}</span>
                {post.view_count !== undefined && (
                  <>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      {post.view_count}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Actions Menu */}
          {showActions && (
            <div className="relative" ref={menuRef}>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowMenu(!showMenu)}
                className="flex-shrink-0"
              >
                <MoreVertical className="w-5 h-5" />
              </Button>
              
              {showMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-200 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="py-1">
                    {isAuthor && onEdit && !post.is_locked && (
                      <button
                        onClick={() => {
                          onEdit(post.id);
                          setShowMenu(false);
                        }}
                        className="w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 flex items-center gap-3 transition-colors"
                      >
                        <Edit className="w-4 h-4 text-gray-600" />
                        <span>Edit Post</span>
                      </button>
                    )}
                    
                    {isModerator && onPin && (
                      <button
                        onClick={async () => {
                          await onPin(post.id);
                          setShowMenu(false);
                        }}
                        className="w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 flex items-center gap-3 transition-colors"
                      >
                        <Pin className="w-4 h-4 text-blue-600" />
                        <span>{post.is_pinned ? 'Unpin Post' : 'Pin Post'}</span>
                      </button>
                    )}
                    
                    {isModerator && onLock && (
                      <button
                        onClick={async () => {
                          await onLock(post.id);
                          setShowMenu(false);
                        }}
                        className="w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 flex items-center gap-3 transition-colors"
                      >
                        <Lock className="w-4 h-4 text-gray-600" />
                        <span>{post.is_locked ? 'Unlock Post' : 'Lock Post'}</span>
                      </button>
                    )}
                    
                    {(isAuthor || isModerator) && onDelete && (
                      <>
                        <div className="border-t border-gray-200 my-1"></div>
                        <button
                          onClick={() => {
                            handleDelete();
                            setShowMenu(false);
                          }}
                          className="w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-3 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>Delete Post</span>
                        </button>
                      </>
                    )}
                    
                    {!isAuthor && onReport && (
                      <>
                        <div className="border-t border-gray-200 my-1"></div>
                        <button
                          onClick={() => {
                            onReport(post.id);
                            setShowMenu(false);
                          }}
                          className="w-full px-4 py-2.5 text-left text-sm text-orange-600 hover:bg-orange-50 flex items-center gap-3 transition-colors"
                        >
                          <Flag className="w-4 h-4" />
                          <span>Report Post</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Title */}
        <h3 className="text-xl font-bold text-gray-900 mb-3 leading-tight hover:text-blue-600 transition-colors cursor-pointer">
          {post.title}
        </h3>

        {/* Content */}
        <div 
          className="text-gray-700 mb-4 leading-relaxed prose prose-sm max-w-none"
          dangerouslySetInnerHTML={{ __html: renderContent(post.content) }}
        />

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors cursor-pointer"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Reply Preview */}
        {post.reply_preview && (
          <div className="mb-4 p-3 bg-gray-50 rounded-lg border-l-2 border-blue-500">
            <div className="flex items-center gap-2 mb-1">
              <MessageCircle className="w-4 h-4 text-gray-900" />
              <span className="text-sm font-medium text-gray-900">
                {post.reply_preview.author_name}
              </span>
              <span className="text-xs text-gray-900">
                {formatRelativeTime(new Date(post.reply_preview.created_at))}
              </span>
            </div>
            <p className="text-sm text-gray-600 line-clamp-2">
              {post.reply_preview.content}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-4 border-t border-gray-200">
          {/* Like Button */}
          <Button
            variant={liked ? "outline" : "ghost"}
            size="sm"
            onClick={handleLike}
            disabled={!onLike}
            className={`
              flex items-center gap-2 relative
              ${liked ? 'text-red-600 border-red-200 bg-red-50 hover:bg-red-100' : ''}
              ${likeAnimating ? 'animate-pulse' : ''}
            `}
          >
            <Heart className={`w-5 h-5 transition-all duration-300 ${liked ? 'fill-current scale-110' : ''}`} />
            <span className="font-medium">{likeCount}</span>
            {likeAnimating && (
              <span className="absolute inset-0 rounded-lg bg-red-100 animate-ping opacity-75"></span>
            )}
          </Button>

          {/* Reply Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onReply?.(post.id)}
            disabled={!onReply || post.is_locked}
            className="flex items-center gap-2"
          >
            <MessageCircle className="w-5 h-5" />
            <span className="font-medium">{post.reply_count}</span>
          </Button>

          {/* Share Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleShare}
            className="flex items-center gap-2"
          >
            <Share2 className="w-5 h-5" />
          </Button>

          {/* Bookmark Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBookmark}
            disabled={!onBookmark}
            className={`
              flex items-center gap-2 ml-auto
              ${bookmarked ? 'text-yellow-600' : ''}
            `}
          >
            <Bookmark className={`w-5 h-5 transition-all ${bookmarked ? 'fill-current' : ''}`} />
          </Button>
        </div>

        {/* Updated indicator */}
        {post.updated_at && post.updated_at !== post.created_at && (
          <p className="text-xs text-gray-900 mt-3 italic">
            Edited {formatRelativeTime(new Date(post.updated_at))}
          </p>
        )}
      </div>
    </div>
  );
}

// Utility function for relative time
function formatRelativeTime(date: Date): string {
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  if (seconds < 2592000) return `${Math.floor(seconds / 604800)}w ago`;
  
  return date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined 
  });
}
