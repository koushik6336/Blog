import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Save,
  Eye,
  EyeOff,
  ArrowLeft,
  Tag,
  Loader2,
  X,
  FileText,
  Clock,
  Columns,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAdminPosts, useAdminCategories, useAdminTags } from '../../hooks/useAdmin';
import { useAutoSave } from '../../hooks/useAutoSave';
import { useToast } from '../../components/ui/Toast';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { MarkdownRenderer } from '../../components/blog/MarkdownRenderer';
import { MarkdownToolbar } from '../../components/admin/MarkdownToolbar';
import { ImageUpload } from '../../components/admin/ImageUpload';
import type { Post } from '../../types/database';

type PreviewMode = 'edit' | 'preview' | 'split';

export function PostEditor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { createPost, updatePost } = useAdminPosts();
  const { categories, fetchCategories } = useAdminCategories();
  const { tags, fetchTags } = useAdminTags();
  const { isDirty, lastSaved, loadDraft, scheduleSave, clearDraft, markInitialLoadDone } = useAutoSave(id);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewMode, setPreviewMode] = useState<PreviewMode>('edit');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [featuredImage, setFeaturedImage] = useState('');
  const [isPublished, setIsPublished] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const contentRef = useRef<HTMLTextAreaElement>(null);
  const imageInsertRef = useRef<HTMLInputElement>(null);
  const savedCursorRef = useRef<number>(0);
  const isEditing = !!id;
  const serverDataLoaded = useRef(false);

  // Guard the back button with unsaved changes warning
  const navigateWithGuard = useCallback((path: string) => {
    if (isDirty) {
      const leave = window.confirm('You have unsaved changes. Leave this page?');
      if (!leave) return;
    }
    navigate(path);
  }, [isDirty, navigate]);

  useEffect(() => {
    document.title = isEditing ? 'Edit Post - Admin' : 'New Post - Admin';
    fetchCategories();
    fetchTags();
  }, [fetchCategories, fetchTags, isEditing]);

  // Load post data (server) then check for local draft
  useEffect(() => {
    if (id) {
      loadPost(id);
    } else {
      // New post: check for existing draft
      const draft = loadDraft();
      const newDraftHasContent = draft && (draft.title.trim() || draft.content.trim());
      if (newDraftHasContent && draft) {
        setTitle(draft.title);
        setContent(draft.content);
        setExcerpt(draft.excerpt);
        setCategoryId(draft.categoryId);
        setFeaturedImage(draft.featuredImage);
        setIsPublished(draft.isPublished);
        setIsFeatured(draft.isFeatured);
        setMetaTitle(draft.metaTitle);
        setMetaDescription(draft.metaDescription);
        setSelectedTags(draft.selectedTags);
        showToast('Restored from draft', 'info');
      }
      markInitialLoadDone();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadPost = async (postId: string) => {
    setLoading(true);
    try {
      const { data: post } = await supabase
        .from('posts')
        .select('*')
        .eq('id', postId)
        .maybeSingle();

      if (post) {
        const p = post as Post;

        // Check if there's a local draft with actual user edits
        const draft = loadDraft();
        const draftIsNewer = draft && draft.savedAt > new Date(p.updated_at).getTime();
        const draftHasDiff = draftIsNewer && (
          draft.title !== p.title ||
          draft.content !== (p.content || '') ||
          draft.excerpt !== (p.excerpt || '') ||
          draft.featuredImage !== (p.featured_image || '') ||
          draft.categoryId !== p.category_id
        );

        if (draftHasDiff && draft) {
          // Draft has real unsaved edits — restore it
          setTitle(draft.title);
          setContent(draft.content);
          setExcerpt(draft.excerpt);
          setCategoryId(draft.categoryId);
          setFeaturedImage(draft.featuredImage);
          setIsPublished(draft.isPublished);
          setIsFeatured(draft.isFeatured);
          setMetaTitle(draft.metaTitle);
          setMetaDescription(draft.metaDescription);
          setSelectedTags(draft.selectedTags);
          showToast('Restored unsaved changes from draft', 'info');
        } else {
          // Use server data
          setTitle(p.title);
          setContent(p.content || '');
          setExcerpt(p.excerpt || '');
          setCategoryId(p.category_id);
          setFeaturedImage(p.featured_image || '');
          setIsPublished(p.is_published);
          setIsFeatured(p.is_featured);
          setMetaTitle(p.meta_title || '');
          setMetaDescription(p.meta_description || '');

          const { data: postTags } = await supabase
            .from('post_tags')
            .select('tag_id')
            .eq('post_id', postId);

          setSelectedTags((postTags || []).map((pt: { tag_id: string }) => pt.tag_id));
        }
        serverDataLoaded.current = true;
      }
    } catch {
      showToast('Failed to load post', 'error');
    } finally {
      setLoading(false);
      markInitialLoadDone();
    }
  };

  // Auto-save on changes
  const getDraftData = useCallback(() => ({
    title,
    content,
    excerpt,
    categoryId,
    featuredImage,
    isPublished,
    isFeatured,
    metaTitle,
    metaDescription,
    selectedTags,
  }), [title, content, excerpt, categoryId, featuredImage, isPublished, isFeatured, metaTitle, metaDescription, selectedTags]);

  useEffect(() => {
    scheduleSave(getDraftData());
  }, [getDraftData, scheduleSave]);

  const handleSave = async (publish: boolean = isPublished) => {
    if (!title.trim()) {
      showToast('Title is required', 'error');
      return;
    }

    setSaving(true);
    try {
      const postData = {
        title: title.trim(),
        content,
        excerpt: excerpt || content.slice(0, 200),
        category_id: categoryId,
        featured_image: featuredImage || null,
        is_published: publish,
        is_featured: isFeatured,
        meta_title: metaTitle || null,
        meta_description: metaDescription || null,
        tag_ids: selectedTags,
      };

      if (isEditing && id) {
        await updatePost(id, postData);
        showToast('Post updated successfully', 'success');
      } else {
        const newPost = await createPost(postData) as Post;
        showToast('Post created successfully', 'success');
        clearDraft();
        navigate(`/admin/posts/${newPost.id}`);
        return;
      }
      clearDraft();
    } catch {
      showToast('Failed to save post', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleTag = (tagId: string) => {
    setSelectedTags(prev =>
      prev.includes(tagId) ? prev.filter(t => t !== tagId) : [...prev, tagId]
    );
  };

  // Handle image paste (Ctrl+V with an image in clipboard)
  const handleContentPaste = async (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const imageItem = Array.from(e.clipboardData.items).find(i => i.type.startsWith('image/'));
    if (!imageItem) return; // not an image — let normal paste happen

    e.preventDefault();
    const file = imageItem.getAsFile();
    if (!file) return;

    const textarea = contentRef.current;
    if (!textarea) return;

    const cursorPos = textarea.selectionStart;
    const placeholder = `\n![Uploading...]()\n`;
    const withPlaceholder = content.slice(0, cursorPos) + placeholder + content.slice(cursorPos);
    setContent(withPlaceholder);

    try {
      const ext = file.type.split('/')[1] || 'png';
      const filePath = `content-images/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('post-images')
        .upload(filePath, file, { cacheControl: '3600', upsert: false });
      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage.from('post-images').getPublicUrl(filePath);
      setContent(prev => prev.replace(placeholder, `\n![image](${urlData.publicUrl})\n`));
      showToast('Image uploaded', 'success');
    } catch {
      setContent(prev => prev.replace(placeholder, ''));
      showToast('Image upload failed — check Supabase Storage bucket', 'error');
    }
  };

  // Toolbar Image button → open file picker (saves cursor first)
  const handleImageButtonClick = () => {
    savedCursorRef.current = contentRef.current?.selectionStart ?? content.length;
    imageInsertRef.current?.click();
  };

  // File chosen via the hidden input → upload and insert markdown
  const handleImageFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // reset so same file can be picked again
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select an image file', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image must be under 5 MB', 'error');
      return;
    }

    const cursorPos = savedCursorRef.current;
    const placeholder = `\n![Uploading...]()\n`;
    setContent(prev => prev.slice(0, cursorPos) + placeholder + prev.slice(cursorPos));

    try {
      const ext = file.type.split('/')[1] || 'png';
      const filePath = `content-images/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('post-images')
        .upload(filePath, file, { cacheControl: '3600', upsert: false });
      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage.from('post-images').getPublicUrl(filePath);
      const md = `\n![image](${urlData.publicUrl})\n`;
      setContent(prev => prev.replace(placeholder, md));
      showToast('Image inserted', 'success');
    } catch {
      setContent(prev => prev.replace(placeholder, ''));
      showToast('Image upload failed — check Supabase Storage bucket', 'error');
    }
  };

  // Keyboard shortcut: Ctrl+S to save
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, content, excerpt, categoryId, featuredImage, isPublished, isFeatured, metaTitle, metaDescription, selectedTags]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Hidden file input for inserting images via toolbar */}
      <input
        ref={imageInsertRef}
        type="file"
        accept="image/*"
        onChange={handleImageFileSelect}
        className="hidden"
      />

      {/* Top bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigateWithGuard('/admin/posts')}
            className="p-2 text-gray-400 hover:text-[#1a1a2e] hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-[#1a1a2e] truncate">
              {isEditing ? 'Edit Post' : 'New Post'}
            </h1>
            <div className="flex items-center gap-3 text-xs text-gray-500">
              <span className="flex items-center gap-1.5 font-medium tracking-wide uppercase">
                <span className={`w-2 h-2 rounded-full ${isPublished ? 'bg-green-500' : 'bg-yellow-500'}`} />
                {isPublished ? 'Published' : 'Draft'}
              </span>
              {lastSaved && (
                <span className="flex items-center gap-1 text-gray-400">
                  <Clock className="w-3 h-3" />
                  Saved {lastSaved.toLocaleTimeString()}
                </span>
              )}
              {isDirty && (
                <span className="text-amber-500 font-medium">Unsaved changes</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Preview mode toggles */}
          <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
            <button
              onClick={() => setPreviewMode('edit')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                previewMode === 'edit' ? 'bg-white text-[#1a1a2e] shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Edit
            </button>
            <button
              onClick={() => setPreviewMode('split')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors hidden md:block ${
                previewMode === 'split' ? 'bg-white text-[#1a1a2e] shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Columns className="w-3.5 h-3.5 inline-block mr-1" />
              Split
            </button>
            <button
              onClick={() => setPreviewMode('preview')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                previewMode === 'preview' ? 'bg-white text-[#1a1a2e] shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Eye className="w-3.5 h-3.5 inline-block mr-1" />
              Preview
            </button>
          </div>

          {/* Sidebar toggle (desktop) */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 text-gray-400 hover:text-[#1a1a2e] hover:bg-gray-100 rounded-lg transition-colors hidden lg:block"
            title={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
          >
            {sidebarOpen ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>

          <button
            onClick={() => handleSave(false)}
            disabled={saving}
            className="px-3 sm:px-4 py-2 bg-gray-100 text-[#1a1a2e] font-semibold rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2 disabled:opacity-50 text-sm"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span className="hidden sm:inline">Save Draft</span>
          </button>
          <button
            onClick={() => handleSave(true)}
            disabled={saving}
            className="btn-cyber-solid flex items-center gap-2 text-sm !px-3 sm:!px-6 !py-2"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
            {isPublished ? 'Update' : 'Publish'}
          </button>
        </div>
      </div>

      {/* Main editor grid */}
      <div className={`grid gap-6 ${sidebarOpen ? 'lg:grid-cols-[1fr_320px]' : ''}`}>
        {/* Editor area */}
        <div className="space-y-4 min-w-0">
          {/* Title */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6">
            <input
              type="text"
              placeholder="Post title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-transparent text-xl sm:text-2xl lg:text-3xl font-bold text-[#1a1a2e] placeholder-gray-300 outline-none leading-tight"
              style={{ fontFamily: "'Poppins', sans-serif" }}
            />
          </div>

          {/* Excerpt */}
          {previewMode !== 'preview' && (
            <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6">
              <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">
                Excerpt
              </label>
              <textarea
                placeholder="Brief description of the post..."
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                rows={2}
                className="w-full bg-transparent text-gray-700 placeholder-gray-300 outline-none resize-none text-sm leading-relaxed"
              />
            </div>
          )}

          {/* Content area */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            {previewMode === 'preview' ? (
              <div className="p-6 sm:p-8 lg:p-10">
                <h2 className="text-2xl sm:text-3xl font-bold text-[#1a1a2e] mb-6" style={{ fontFamily: "'Poppins', sans-serif" }}>
                  {title || 'Untitled'}
                </h2>
                {content ? (
                  <MarkdownRenderer content={content} />
                ) : (
                  <p className="text-gray-400 italic">No content to preview</p>
                )}
              </div>
            ) : previewMode === 'split' ? (
              <div className="grid md:grid-cols-2 divide-x divide-gray-200">
                <div className="flex flex-col">
                  <MarkdownToolbar
                    textareaRef={contentRef}
                    value={content}
                    onChange={setContent}
                    onImageUpload={handleImageButtonClick}
                  />
                  <textarea
                    ref={contentRef}
                    placeholder="Write your content in Markdown..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    onPaste={handleContentPaste}
                    className="flex-1 min-h-[500px] p-4 sm:p-6 bg-transparent text-gray-700 placeholder-gray-300 outline-none resize-none terminal-text text-sm leading-relaxed"
                  />
                </div>
                <div className="p-4 sm:p-6 overflow-auto max-h-[600px] bg-gray-50/50">
                  {content ? (
                    <MarkdownRenderer content={content} />
                  ) : (
                    <p className="text-gray-400 italic text-sm">Preview will appear here...</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col">
                <MarkdownToolbar
                  textareaRef={contentRef}
                  value={content}
                  onChange={setContent}
                />
                <textarea
                  ref={contentRef}
                  placeholder="Write your content in Markdown..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  onPaste={handleContentPaste}
                  rows={24}
                  className="w-full p-4 sm:p-6 bg-transparent text-gray-700 placeholder-gray-300 outline-none resize-none terminal-text text-sm leading-relaxed"
                />
              </div>
            )}
          </div>

          {/* Word count bar */}
          <div className="flex items-center justify-between text-xs text-gray-400 px-1">
            <span>{wordCount} words</span>
            <span>{readingTime} min read</span>
          </div>
        </div>

        {/* Sidebar */}
        {sidebarOpen && (
          <div className="space-y-4">
            {/* Mobile sidebar toggle */}
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600"
            >
              <X className="w-3 h-3" /> Hide settings
            </button>

            {/* Category */}
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">
                Category
              </label>
              <select
                value={categoryId || ''}
                onChange={(e) => setCategoryId(e.target.value || null)}
                className="input-cyber text-sm"
              >
                <option value="">Select category</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Featured Image */}
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <ImageUpload
                value={featuredImage}
                onChange={setFeaturedImage}
              />
            </div>

            {/* Tags */}
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-400 mb-3 uppercase tracking-wider">
                <Tag className="w-3.5 h-3.5" />
                Tags
              </label>
              <div className="flex flex-wrap gap-1.5">
                {tags.map(tag => (
                  <button
                    key={tag.id}
                    onClick={() => toggleTag(tag.id)}
                    className={`px-2.5 py-1 text-xs rounded-md transition-all ${selectedTags.includes(tag.id)
                      ? 'bg-[#e31e24] text-white shadow-sm'
                      : 'bg-gray-50 text-gray-500 hover:text-[#1a1a2e] border border-gray-100 hover:border-gray-300'
                      }`}
                  >
                    #{tag.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Options */}
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-[#e31e24] focus:ring-[#e31e24]/20"
                />
                <span className="text-sm font-medium text-[#1a1a2e]">Featured post</span>
              </label>
            </div>

            {/* SEO */}
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <h3 className="text-xs font-semibold text-gray-400 mb-3 uppercase tracking-wider">SEO Settings</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Meta Title</label>
                  <input
                    type="text"
                    placeholder={title || 'Post title'}
                    value={metaTitle}
                    onChange={(e) => setMetaTitle(e.target.value)}
                    className="input-cyber text-sm"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    {(metaTitle || title).length}/60
                  </p>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Meta Description</label>
                  <textarea
                    placeholder={excerpt || 'Post description'}
                    value={metaDescription}
                    onChange={(e) => setMetaDescription(e.target.value)}
                    rows={3}
                    className="input-cyber text-sm resize-none"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    {(metaDescription || excerpt).length}/160
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Mobile sidebar trigger when closed */}
        {!sidebarOpen && (
          <button
            onClick={() => setSidebarOpen(true)}
            className="fixed bottom-6 right-6 lg:hidden p-3 bg-[#1a1a2e] text-white rounded-full shadow-lg hover:bg-[#2a2a4e] transition-colors z-20"
          >
            <Tag className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
}
