'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  AlertTriangle, 
  Send, 
  X,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  Link2,
  Image as ImageIcon,
  Code,
  Smile,
  Eye,
  EyeOff,
  Save,
  Clock,
  Upload,
  Trash2
} from 'lucide-react';

interface PostEditorProps {
  category: string;
  onSubmit: (post: { title: string; content: string; category: string; tags: string[]; images?: string[] }) => Promise<void>;
  onCancel?: () => void;
  editMode?: boolean;
  initialData?: {
    title: string;
    content: string;
    tags: string[];
    images?: string[];
  };
}

const CRISIS_KEYWORDS = [
  'suicide', 'kill myself', 'end it all', 'want to die', 'self harm',
  'cutting', 'overdose', 'hopeless', 'can\'t go on', 'not worth living'
];

const COMMON_EMOJIS = ['😊', '😂', '❤️', '👍', '🙏', '💪', '🎉', '😢', '😔', '🤗', '💙', '🌟'];

const MAX_CONTENT_LENGTH = 10000;
const MAX_TITLE_LENGTH = 200;
const MAX_TAGS = 5;
const MAX_IMAGES = 4;

export default function PostEditor({ 
  category, 
  onSubmit, 
  onCancel,
  editMode = false,
  initialData 
}: PostEditorProps) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [content, setContent] = useState(initialData?.content || '');
  const [tags, setTags] = useState<string[]>(initialData?.tags || []);
  const [tagInput, setTagInput] = useState('');
  const [images, setImages] = useState<string[]>(initialData?.images || []);
  const [showCrisisWarning, setShowCrisisWarning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [autoSaved, setAutoSaved] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-save draft every 30 seconds
  useEffect(() => {
    if (!editMode && (title || content || tags.length > 0)) {
      const interval = setInterval(() => {
        saveDraft();
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [title, content, tags, editMode]);

  // Load draft on mount
  useEffect(() => {
    if (!editMode) {
      loadDraft();
    }
  }, [editMode]);

  const saveDraft = () => {
    if (!title && !content) return;
    
    localStorage.setItem('postDraft', JSON.stringify({
      title,
      content,
      tags,
      images,
      savedAt: new Date().toISOString()
    }));
    setAutoSaved(true);
    setLastSaved(new Date());
    setTimeout(() => setAutoSaved(false), 2000);
  };

  const loadDraft = () => {
    const draft = localStorage.getItem('postDraft');
    if (draft) {
      try {
        const parsed = JSON.parse(draft);
        const confirmed = confirm('You have an unsaved draft. Would you like to restore it?');
        if (confirmed) {
          setTitle(parsed.title || '');
          setContent(parsed.content || '');
          setTags(parsed.tags || []);
          setImages(parsed.images || []);
        }
      } catch (error) {
        console.error('Error loading draft:', error);
      }
    }
  };

  const clearDraft = () => {
    localStorage.removeItem('postDraft');
  };

  const checkForCrisisKeywords = (text: string) => {
    const lowerText = text.toLowerCase();
    return CRISIS_KEYWORDS.some(keyword => lowerText.includes(keyword));
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    if (newContent.length <= MAX_CONTENT_LENGTH) {
      setContent(newContent);
      
      // Check for crisis keywords
      if (checkForCrisisKeywords(newContent)) {
        setShowCrisisWarning(true);
      } else {
        setShowCrisisWarning(false);
      }
    }
  };

  const insertFormatting = (before: string, after: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    const newText = content.substring(0, start) + before + selectedText + after + content.substring(end);

    setContent(newText);
    
    // Restore cursor position
    setTimeout(() => {
      textarea.focus();
      const newCursorPos = start + before.length + selectedText.length + after.length;
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (images.length >= MAX_IMAGES) {
      alert(`Maximum ${MAX_IMAGES} images allowed`);
      return;
    }

    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) {
        alert('Please select only image files');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setImages((prev) => [...prev.slice(0, MAX_IMAGES - 1), result]);
      };
      reader.readAsDataURL(file);
    });

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddTag = () => {
    const trimmedTag = tagInput.trim().toLowerCase();
    if (trimmedTag && !tags.includes(trimmedTag) && tags.length < MAX_TAGS) {
      setTags([...tags, trimmedTag]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const insertEmoji = (emoji: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const newContent = content.substring(0, start) + emoji + content.substring(start);
    setContent(newContent);

    setTimeout(() => {
      textarea.focus();
      const newPos = start + emoji.length;
      textarea.setSelectionRange(newPos, newPos);
    }, 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim() || !content.trim()) {
      alert('Please fill in both title and content');
      return;
    }

    if (showCrisisWarning) {
      const confirmed = confirm(
        '⚠️ CRISIS SUPPORT AVAILABLE\n\n' +
        'Your post contains keywords that suggest you may be in crisis.\n\n' +
        'Immediate help is available 24/7:\n' +
        '• 988 Suicide & Crisis Lifeline: Call/Text 988\n' +
        '• Crisis Text Line: Text HOME to 741741\n' +
        '• Emergency: Call 911\n\n' +
        'Click OK to view crisis resources, or Cancel to post anyway.'
      );
      
      if (confirmed) {
        window.location.href = '/crisis';
        return;
      }
    }

    try {
      setSubmitting(true);
      await onSubmit({ title, content, category, tags, images });
      
      // Clear draft and reset form if not in edit mode
      if (!editMode) {
        clearDraft();
        setTitle('');
        setContent('');
        setTags([]);
        setImages([]);
        setShowCrisisWarning(false);
      }
    } catch (error) {
      console.error('Error submitting post:', error);
      alert('Failed to submit post. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderPreview = () => {
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/__(.*?)__/g, '<u>$1</u>')
      .replace(/~~(.*?)~~/g, '<del>$1</del>')
      .replace(/`(.*?)`/g, '<code class="bg-gray-100 px-1 rounded">$1</code>')
      .replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold mt-4 mb-2">$1</h1>')
      .replace(/^## (.*$)/gim, '<h2 class="text-xl font-bold mt-3 mb-2">$1</h2>')
      .replace(/\n/g, '<br />');
  };

  const wordCount = content.trim().split(/\s+/).filter(word => word.length > 0).length;

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">
            {editMode ? 'Edit Post' : 'Create New Post'}
          </h2>
          {!editMode && lastSaved && (
            <div className="flex items-center gap-2 text-sm text-gray-900">
              <Clock className="w-4 h-4" />
              <span>
                {autoSaved ? 'Saved' : `Last saved ${lastSaved.toLocaleTimeString()}`}
              </span>
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {/* Crisis Warning */}
        {showCrisisWarning && (
          <div className="bg-red-50 border-2 border-red-500 rounded-xl p-5 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div className="flex-1">
                <h4 className="text-lg font-bold text-red-900 mb-2">Crisis Support Available 24/7</h4>
                <p className="text-sm text-red-800 mb-3">
                  Your message suggests you may be in crisis. <strong>You don't have to face this alone.</strong> Immediate, confidential help is available:
                </p>
                <div className="space-y-2 text-sm text-red-900 bg-white/50 p-3 rounded-lg">
                  <p className="font-semibold">• 988 Suicide & Crisis Lifeline: <span className="font-bold">Call or Text 988</span></p>
                  <p className="font-semibold">• Crisis Text Line: <span className="font-bold">Text HOME to 741741</span></p>
                  <p className="font-semibold">• Emergency Services: <span className="font-bold">Call 911</span></p>
                </div>
                <Button
                  type="button"
                  onClick={() => window.location.href = '/crisis'}
                  className="mt-4 bg-red-600 hover:bg-red-700"
                >
                  View All Crisis Resources →
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-semibold text-gray-700 mb-2">
            Post Title <span className="text-red-500">*</span>
          </label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Give your post a clear, descriptive title..."
            maxLength={MAX_TITLE_LENGTH}
            className="text-lg"
            required
          />
          <div className="flex justify-between items-center mt-1">
            <p className="text-xs text-gray-900">Make it specific and engaging</p>
            <p className="text-xs text-gray-900">{title.length}/{MAX_TITLE_LENGTH}</p>
          </div>
        </div>

        {/* Rich Text Toolbar */}
        <div className="border border-gray-300 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent transition-all">
          <div className="bg-gray-50 border-b border-gray-300 p-2 flex flex-wrap gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => insertFormatting('**', '**')}
              title="Bold (Ctrl+B)"
              className="hover:bg-gray-200"
            >
              <Bold className="w-4 h-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => insertFormatting('*', '*')}
              title="Italic (Ctrl+I)"
              className="hover:bg-gray-200"
            >
              <Italic className="w-4 h-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => insertFormatting('__', '__')}
              title="Underline"
              className="hover:bg-gray-200"
            >
              <Underline className="w-4 h-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => insertFormatting('~~', '~~')}
              title="Strikethrough"
              className="hover:bg-gray-200"
            >
              <Strikethrough className="w-4 h-4" />
            </Button>

            <div className="w-px h-6 bg-gray-300 mx-1"></div>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => insertFormatting('# ', '')}
              title="Heading 1"
              className="hover:bg-gray-200"
            >
              <Heading1 className="w-4 h-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => insertFormatting('## ', '')}
              title="Heading 2"
              className="hover:bg-gray-200"
            >
              <Heading2 className="w-4 h-4" />
            </Button>

            <div className="w-px h-6 bg-gray-300 mx-1"></div>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => insertFormatting('- ', '')}
              title="Bullet List"
              className="hover:bg-gray-200"
            >
              <List className="w-4 h-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => insertFormatting('1. ', '')}
              title="Numbered List"
              className="hover:bg-gray-200"
            >
              <ListOrdered className="w-4 h-4" />
            </Button>

            <div className="w-px h-6 bg-gray-300 mx-1"></div>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => insertFormatting('[link text](', ')')}
              title="Insert Link"
              className="hover:bg-gray-200"
            >
              <Link2 className="w-4 h-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              title="Upload Image"
              className="hover:bg-gray-200"
            >
              <ImageIcon className="w-4 h-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => insertFormatting('`', '`')}
              title="Inline Code"
              className="hover:bg-gray-200"
            >
              <Code className="w-4 h-4" />
            </Button>

            <div className="w-px h-6 bg-gray-300 mx-1"></div>

            <div className="relative">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                title="Insert Emoji"
                className="hover:bg-gray-200"
              >
                <Smile className="w-4 h-4" />
              </Button>
              {showEmojiPicker && (
                <div className="absolute top-full left-0 mt-2 bg-white border border-gray-300 rounded-lg shadow-xl p-3 z-50 grid grid-cols-6 gap-2">
                  {COMMON_EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => {
                        insertEmoji(emoji);
                        setShowEmojiPicker(false);
                      }}
                      className="text-2xl hover:bg-gray-100 rounded p-1 transition-colors"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex-1"></div>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowPreview(!showPreview)}
              title={showPreview ? 'Edit Mode' : 'Preview'}
              className="hover:bg-gray-200"
            >
              {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span className="ml-1 text-xs hidden sm:inline">
                {showPreview ? 'Edit' : 'Preview'}
              </span>
            </Button>
          </div>

          {/* Content Area */}
          {showPreview ? (
            <div 
              className="p-4 min-h-[300px] prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: renderPreview() }}
            />
          ) : (
            <textarea
              ref={textareaRef}
              value={content}
              onChange={handleContentChange}
              placeholder="Share your thoughts, experiences, or questions...

You can use markdown formatting:
**bold** *italic* __underline__ ~~strikethrough~~
# Heading 1
## Heading 2
- Bullet list
1. Numbered list
[link](url)
`code`"
              className="w-full px-4 py-3 min-h-[300px] resize-y focus:outline-none text-gray-900 placeholder-gray-400"
              maxLength={MAX_CONTENT_LENGTH}
              required
            />
          )}
        </div>

        {/* Character and Word Count */}
        <div className="flex justify-between items-center text-xs text-gray-900 -mt-2">
          <p>
            <span className={content.length > MAX_CONTENT_LENGTH * 0.9 ? 'text-orange-600 font-semibold' : ''}>
              {content.length.toLocaleString()}/{MAX_CONTENT_LENGTH.toLocaleString()} characters
            </span>
            <span className="mx-2">•</span>
            <span>{wordCount.toLocaleString()} words</span>
          </p>
        </div>

        {/* Hidden File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleImageUpload}
          className="hidden"
        />

        {/* Image Previews */}
        {images.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {images.map((image, index) => (
              <div key={index} className="relative group">
                <img
                  src={image}
                  alt={`Upload ${index + 1}`}
                  className="w-full h-32 object-cover rounded-lg border-2 border-gray-200"
                />
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() => removeImage(index)}
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        )}

        {/* Tags */}
        <div>
          <label htmlFor="tags" className="block text-sm font-semibold text-gray-700 mb-2">
            Tags (Optional - Help others find your post)
          </label>
          <div className="flex gap-2 mb-3">
            <Input
              id="tags"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddTag();
                }
              }}
              placeholder="e.g., anxiety, support, lgbtq"
              maxLength={20}
              className="flex-1"
            />
            <Button
              type="button"
              onClick={handleAddTag}
              disabled={!tagInput.trim() || tags.length >= MAX_TAGS}
              variant="secondary"
            >
              Add Tag
            </Button>
          </div>

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-full bg-blue-100 text-blue-700 border border-blue-200"
                >
                  #{tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="hover:text-red-600 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </span>
              ))}
            </div>
          )}

          <p className="text-xs text-gray-900">
            {tags.length}/{MAX_TAGS} tags • Tags help others discover your post
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200">
          <Button
            type="submit"
            disabled={submitting || !title.trim() || !content.trim()}
            className="flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            {submitting ? 'Posting...' : editMode ? 'Update Post' : 'Publish Post'}
          </Button>

          {!editMode && (
            <Button
              type="button"
              variant="secondary"
              onClick={saveDraft}
              className="flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              Save Draft
            </Button>
          )}

          {onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
            >
              Cancel
            </Button>
          )}
        </div>

        {/* Community Guidelines */}
        <div className="text-xs text-gray-600 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <p className="font-semibold mb-2">📝 Community Guidelines:</p>
          <ul className="space-y-1 list-disc list-inside">
            <li>Be respectful, supportive, and kind to all community members</li>
            <li>Don't share personal identifying information (full name, address, phone)</li>
            <li>Content warnings are appreciated for sensitive topics</li>
            <li><strong>For emergencies:</strong> Call 911 or text 988 (Crisis Lifeline)</li>
          </ul>
        </div>
      </form>
    </div>
  );
}
