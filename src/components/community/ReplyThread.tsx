'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Heart, 
  Reply, 
  Edit, 
  Trash2, 
  Flag, 
  ChevronDown, 
  ChevronUp,
  ThumbsUp,
  ThumbsDown,
  Quote,
  MessageCircle,
  MoreHorizontal,
  CheckCircle,
  ShieldCheck
} from 'lucide-react';

interface ReplyData {
  id: string;
  content: string;
  author_id: string;
  author_name?: string;
  author_role?: 'user' | 'moderator' | 'admin';
  is_verified?: boolean;
  parent_id?: string;
  created_at: string;
  updated_at?: string;
  like_count: number;
  is_liked?: boolean;
  depth: number;
  upvotes?: number;
  downvotes?: number;
  user_vote?: 'up' | 'down' | null;
  replies?: ReplyData[];
}

interface ReplyThreadProps {
  replies: ReplyData[];
  currentUserId?: string;
  maxDepth?: number;
  onLike?: (replyId: string) => Promise<void>;
  onReply?: (parentId: string) => void;
  onEdit?: (replyId: string) => void;
  onDelete?: (replyId: string) => Promise<void>;
  onReport?: (replyId: string) => void;
  onVote?: (replyId: string, vote: 'up' | 'down') => Promise<void>;
  onQuote?: (replyId: string, content: string) => void;
  sortOrder?: 'newest' | 'oldest' | 'top';
  onSortChange?: (order: 'newest' | 'oldest' | 'top') => void;
}

interface SingleReplyProps extends Omit<ReplyThreadProps, 'replies' | 'sortOrder' | 'onSortChange'> {
  reply: ReplyData;
  isLastInThread?: boolean;
}

function SingleReply({ 
  reply, 
  currentUserId, 
  maxDepth = 5,
  onLike,
  onReply,
  onEdit,
  onDelete,
  onReport,
  onVote,
  onQuote,
  isLastInThread = false
}: SingleReplyProps) {
  const [liked, setLiked] = useState(reply.is_liked || false);
  const [likeCount, setLikeCount] = useState(reply.like_count);
  const [collapsed, setCollapsed] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);
  const [userVote, setUserVote] = useState<'up' | 'down' | null>(reply.user_vote || null);
  const [upvotes, setUpvotes] = useState(reply.upvotes || 0);
  const [downvotes, setDownvotes] = useState(reply.downvotes || 0);
  const replyInputRef = useRef<HTMLTextAreaElement>(null);

  const isAuthor = currentUserId === reply.author_id;
  const isModerator = reply.author_role === 'moderator' || reply.author_role === 'admin';
  const hasReplies = reply.replies && reply.replies.length > 0;
  const canReply = reply.depth < maxDepth;

  useEffect(() => {
    if (showReplyForm && replyInputRef.current) {
      replyInputRef.current.focus();
    }
  }, [showReplyForm]);

  const formatRelativeTime = (date: Date): string => {
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined 
    });
  };

  const formattedDate = formatRelativeTime(new Date(reply.created_at));

  const handleLike = async () => {
    if (!onLike) return;
    
    try {
      setLiked(!liked);
      setLikeCount(liked ? likeCount - 1 : likeCount + 1);
      await onLike(reply.id);
    } catch (error) {
      setLiked(liked);
      setLikeCount(likeCount);
      console.error('Error liking reply:', error);
    }
  };

  const handleVote = async (vote: 'up' | 'down') => {
    if (!onVote) return;
    
    const oldVote = userVote;
    const newVote = oldVote === vote ? null : vote;
    
    try {
      setUserVote(newVote);
      
      if (oldVote === 'up') setUpvotes(upvotes - 1);
      if (oldVote === 'down') setDownvotes(downvotes - 1);
      if (newVote === 'up') setUpvotes(upvotes + 1);
      if (newVote === 'down') setDownvotes(downvotes + 1);
      
      await onVote(reply.id, vote);
    } catch (error) {
      setUserVote(oldVote);
      if (oldVote === 'up') setUpvotes(upvotes);
      if (oldVote === 'down') setDownvotes(downvotes);
      console.error('Error voting:', error);
    }
  };

  const handleDelete = async () => {
    if (!onDelete) return;
    
    const confirmed = confirm('Are you sure you want to delete this reply? This action cannot be undone.');
    if (!confirmed) return;

    try {
      setDeleting(true);
      await onDelete(reply.id);
    } catch (error) {
      console.error('Error deleting reply:', error);
      alert('Failed to delete reply. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const handleSubmitReply = async () => {
    if (!replyContent.trim() || !onReply) return;
    
    try {
      setSubmittingReply(true);
      await onReply(reply.id);
      setReplyContent('');
      setShowReplyForm(false);
    } catch (error) {
      console.error('Error submitting reply:', error);
      alert('Failed to submit reply. Please try again.');
    } finally {
      setSubmittingReply(false);
    }
  };

  const getInitials = (name?: string) => {
    if (!name) return 'U';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const getRoleBadge = () => {
    if (reply.author_role === 'admin') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-purple-100 text-purple-700">
          <ShieldCheck className="w-3 h-3" />
          Admin
        </span>
      );
    }
    if (reply.author_role === 'moderator') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-blue-100 text-blue-700">
          <ShieldCheck className="w-3 h-3" />
          Mod
        </span>
      );
    }
    return null;
  };

  // Calculate indent with proper Tailwind classes
  const getIndentStyle = () => {
    const indent = Math.min(reply.depth, 5) * 32; // 32px per level, max 5 levels
    return { marginLeft: `${indent}px` };
  };

  return (
    <div 
      style={reply.depth > 0 ? getIndentStyle() : undefined}
      className={`relative ${deleting ? 'opacity-50 pointer-events-none' : ''}`}
    >
      {/* Thread line for nested replies */}
      {reply.depth > 0 && (
        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-200 to-transparent" />
      )}

      <div className="flex gap-3 py-3 relative">
        {/* Avatar */}
        <div className="relative flex-shrink-0 z-10">
          <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center text-white text-sm font-semibold shadow-sm">
            {getInitials(reply.author_name)}
          </div>
          {/* Connection line to thread */}
          {reply.depth > 0 && !isLastInThread && (
            <div className="absolute left-1/2 top-full w-0.5 h-3 bg-blue-200 -translate-x-1/2" />
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="font-semibold text-sm text-gray-900">
              {reply.author_name || 'Anonymous'}
            </span>
            {reply.is_verified && (
              <CheckCircle className="w-4 h-4 text-blue-500 fill-current flex-shrink-0" />
            )}
            {getRoleBadge()}
            <span className="text-xs text-gray-900">{formattedDate}</span>
            {reply.updated_at && reply.updated_at !== reply.created_at && (
              <span className="text-xs text-gray-900 italic">(edited)</span>
            )}
            {isAuthor && (
              <span className="text-xs px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full font-medium">
                You
              </span>
            )}
          </div>

          {/* Reply content */}
          {!collapsed ? (
            <>
              <div className={`text-gray-700 text-sm mb-3 leading-relaxed whitespace-pre-wrap ${
                reply.depth > 0 ? 'bg-gray-50 p-3 rounded-lg border-l-2 border-blue-300' : ''
              }`}>
                {reply.content}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 flex-wrap">
                {/* Voting */}
                {onVote && (
                  <div className="flex items-center gap-1 mr-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleVote('up')}
                      className={`h-7 px-2 ${
                        userVote === 'up' ? 'text-green-600 bg-green-50' : 'text-gray-600'
                      }`}
                    >
                      <ThumbsUp className={`w-3.5 h-3.5 ${userVote === 'up' ? 'fill-current' : ''}`} />
                    </Button>
                    <span className="text-xs font-medium text-gray-700 min-w-[20px] text-center">
                      {upvotes - downvotes}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleVote('down')}
                      className={`h-7 px-2 ${
                        userVote === 'down' ? 'text-red-600 bg-red-50' : 'text-gray-600'
                      }`}
                    >
                      <ThumbsDown className={`w-3.5 h-3.5 ${userVote === 'down' ? 'fill-current' : ''}`} />
                    </Button>
                  </div>
                )}

                {/* Like */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLike}
                  disabled={!onLike}
                  className={`h-7 ${liked ? 'text-red-600' : 'text-gray-600'}`}
                >
                  <Heart className={`w-3.5 h-3.5 mr-1 ${liked ? 'fill-current' : ''}`} />
                  <span className="text-xs">{likeCount}</span>
                </Button>

                {/* Reply */}
                {canReply && onReply && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowReplyForm(!showReplyForm)}
                    className="h-7 text-gray-600"
                  >
                    <Reply className="w-3.5 h-3.5 mr-1" />
                    <span className="text-xs">Reply</span>
                  </Button>
                )}

                {/* Quote */}
                {onQuote && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onQuote(reply.id, reply.content)}
                    className="h-7 text-gray-600"
                  >
                    <Quote className="w-3.5 h-3.5" />
                  </Button>
                )}

                {/* Edit */}
                {isAuthor && onEdit && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit(reply.id)}
                    className="h-7 text-gray-600"
                  >
                    <Edit className="w-3.5 h-3.5 mr-1" />
                    <span className="text-xs">Edit</span>
                  </Button>
                )}

                {/* Delete */}
                {(isAuthor || isModerator) && onDelete && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleDelete}
                    className="h-7 text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1" />
                    <span className="text-xs">Delete</span>
                  </Button>
                )}

                {/* Report */}
                {!isAuthor && onReport && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onReport(reply.id)}
                    className="h-7 text-orange-600"
                  >
                    <Flag className="w-3.5 h-3.5 mr-1" />
                    <span className="text-xs">Report</span>
                  </Button>
                )}

                {/* Collapse */}
                {hasReplies && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setCollapsed(!collapsed)}
                    className="h-7 text-gray-600 ml-auto"
                  >
                    <ChevronUp className="w-3.5 h-3.5 mr-1" />
                    <span className="text-xs">Hide</span>
                  </Button>
                )}
              </div>

              {/* Inline Reply Form */}
              {showReplyForm && (
                <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200 animate-in fade-in slide-in-from-top-2 duration-200">
                  <textarea
                    ref={replyInputRef}
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    placeholder="Write your reply..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm"
                    rows={3}
                    maxLength={1000}
                  />
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-gray-900">
                      {replyContent.length}/1000
                    </span>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setShowReplyForm(false);
                          setReplyContent('');
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        onClick={handleSubmitReply}
                        disabled={!replyContent.trim() || submittingReply}
                      >
                        {submittingReply ? 'Posting...' : 'Post Reply'}
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Collapsed state */
            <button
              onClick={() => setCollapsed(false)}
              className="text-xs text-gray-600 hover:text-gray-900 flex items-center gap-1 py-1"
            >
              <ChevronDown className="w-3.5 h-3.5" />
              <span className="font-medium">
                Show {reply.replies!.length} {reply.replies!.length === 1 ? 'reply' : 'replies'}
              </span>
            </button>
          )}

          {/* Nested replies */}
          {!collapsed && hasReplies && (
            <div className="mt-2">
              {reply.replies!.map((nestedReply, index) => (
                <SingleReply
                  key={nestedReply.id}
                  reply={nestedReply}
                  currentUserId={currentUserId}
                  maxDepth={maxDepth}
                  onLike={onLike}
                  onReply={onReply}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onReport={onReport}
                  onVote={onVote}
                  onQuote={onQuote}
                  isLastInThread={index === reply.replies!.length - 1}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ReplyThread({ 
  replies, 
  currentUserId, 
  maxDepth = 5,
  onLike,
  onReply,
  onEdit,
  onDelete,
  onReport,
  onVote,
  onQuote,
  sortOrder = 'newest',
  onSortChange
}: ReplyThreadProps) {
  const [localSortOrder, setLocalSortOrder] = useState(sortOrder);

  const handleSortChange = (newOrder: 'newest' | 'oldest' | 'top') => {
    setLocalSortOrder(newOrder);
    onSortChange?.(newOrder);
  };

  if (!replies || replies.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
          <MessageCircle className="w-8 h-8 text-gray-900" />
        </div>
        <p className="text-gray-900 font-medium mb-1">No replies yet</p>
        <p className="text-sm text-gray-900">Be the first to join the conversation!</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-md border border-gray-200 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header with sort */}
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <MessageCircle className="w-5 h-5 text-blue-600" />
          {replies.length} {replies.length === 1 ? 'Reply' : 'Replies'}
        </h3>
        
        {onSortChange && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Sort by:</span>
            <div className="flex gap-1">
              {(['newest', 'oldest', 'top'] as const).map((order) => (
                <button
                  key={order}
                  onClick={() => handleSortChange(order)}
                  className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                    localSortOrder === order
                      ? 'bg-blue-600 text-white font-medium'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {order.charAt(0).toUpperCase() + order.slice(1)}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Replies */}
      <div className="p-6">
        <div className="space-y-1">
          {replies.map((reply, index) => (
            <SingleReply
              key={reply.id}
              reply={reply}
              currentUserId={currentUserId}
              maxDepth={maxDepth}
              onLike={onLike}
              onReply={onReply}
              onEdit={onEdit}
              onDelete={onDelete}
              onReport={onReport}
              onVote={onVote}
              onQuote={onQuote}
              isLastInThread={index === replies.length - 1}
            />
          ))}
        </div>
      </div>

      {/* Load more (if needed) */}
      {replies.length > 20 && (
        <div className="px-6 py-4 border-t border-gray-200 text-center">
          <Button variant="outline">
            <MoreHorizontal className="w-4 h-4 mr-2" />
            Load More Replies
          </Button>
        </div>
      )}
    </div>
  );
}
