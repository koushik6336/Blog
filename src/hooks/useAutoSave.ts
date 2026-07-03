import { useState, useEffect, useCallback, useRef } from 'react';

interface PostDraft {
  title: string;
  content: string;
  excerpt: string;
  categoryId: string | null;
  featuredImage: string;
  isPublished: boolean;
  isFeatured: boolean;
  metaTitle: string;
  metaDescription: string;
  selectedTags: string[];
  savedAt: number;
}

const DRAFT_PREFIX = 'post_draft_';
const AUTO_SAVE_DELAY = 2000;

function getDraftKey(postId: string | undefined): string {
  return `${DRAFT_PREFIX}${postId || 'new'}`;
}

export function useAutoSave(postId: string | undefined) {
  const [isDirty, setIsDirty] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initialLoadDone = useRef(false);
  // Skip the very first scheduleSave call that fires right after initial data load
  const firstScheduleSkipped = useRef(false);

  const loadDraft = useCallback((): PostDraft | null => {
    try {
      const key = getDraftKey(postId);
      const stored = localStorage.getItem(key);
      if (!stored) return null;
      const draft = JSON.parse(stored) as PostDraft;
      if (Date.now() - draft.savedAt > 7 * 24 * 60 * 60 * 1000) {
        localStorage.removeItem(key);
        return null;
      }
      return draft;
    } catch {
      return null;
    }
  }, [postId]);

  const saveDraft = useCallback((draft: Omit<PostDraft, 'savedAt'>) => {
    try {
      const key = getDraftKey(postId);
      const data: PostDraft = { ...draft, savedAt: Date.now() };
      localStorage.setItem(key, JSON.stringify(data));
      setLastSaved(new Date());
      setIsDirty(false);
    } catch {
      // localStorage full, silently ignore
    }
  }, [postId]);

  const scheduleSave = useCallback((draft: Omit<PostDraft, 'savedAt'>) => {
    if (!initialLoadDone.current) return;

    // Skip the first call after load — that's just the initial state being set,
    // not a real user edit. Save silently without marking dirty.
    if (!firstScheduleSkipped.current) {
      firstScheduleSkipped.current = true;
      saveDraft(draft);
      return;
    }

    setIsDirty(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      saveDraft(draft);
    }, AUTO_SAVE_DELAY);
  }, [saveDraft]);

  const clearDraft = useCallback(() => {
    try {
      localStorage.removeItem(getDraftKey(postId));
      setIsDirty(false);
      setLastSaved(null);
    } catch {
      // ignore
    }
  }, [postId]);

  const markInitialLoadDone = useCallback(() => {
    initialLoadDone.current = true;
    firstScheduleSkipped.current = false; // reset so first post-load save is silent
  }, []);

  // Only warn on actual page close/reload, not on tab switch
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return {
    isDirty,
    lastSaved,
    loadDraft,
    saveDraft,
    scheduleSave,
    clearDraft,
    markInitialLoadDone,
  };
}
