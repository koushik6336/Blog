import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Post, Category, Tag, Database } from '../types/database';
import { generateSlug, calculateReadingTime } from '../lib/utils';

export type ContactMessage = Database['public']['Tables']['contact_messages']['Row'];

// ... (previous hooks)

export function useAdminMessages() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });
    setMessages((data || []) as ContactMessage[]);
    setLoading(false);
  }, []);

  const updateMessageStatus = async (id: string, status: 'read' | 'replied') => {
    const { error } = await supabase
      .from('contact_messages')
      .update({ status } as any)
      .eq('id', id);
    if (error) throw error;
    await fetchMessages();
  };

  const deleteMessage = async (id: string) => {
    const { error } = await supabase.from('contact_messages').delete().eq('id', id);
    if (error) throw error;
    await fetchMessages();
  };

  return { messages, loading, fetchMessages, updateMessageStatus, deleteMessage };
}

export function useAdminPosts() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false });
    setPosts((data || []) as Post[]);
    setLoading(false);
  }, []);

  const createPost = async (post: {
    title: string;
    content: string;
    excerpt: string;
    category_id: string | null;
    featured_image: string | null;
    is_published: boolean;
    is_featured: boolean;
    meta_title: string | null;
    meta_description: string | null;
    tag_ids: string[];
  }) => {
    const slug = generateSlug(post.title);
    const reading_time = calculateReadingTime(post.content || '');

    const { data, error } = await supabase
      .from('posts')
      .insert({
        title: post.title,
        slug,
        content: post.content,
        excerpt: post.excerpt,
        category_id: post.category_id,
        featured_image: post.featured_image,
        is_published: post.is_published,
        is_featured: post.is_featured,
        published_at: post.is_published ? new Date().toISOString() : null,
        meta_title: post.meta_title,
        meta_description: post.meta_description,
        reading_time,
      } as never)
      .select()
      .single();

    if (error) throw error;

    const newPost = data as Post;

    if (newPost && post.tag_ids.length > 0) {
      await supabase.from('post_tags').insert(
        post.tag_ids.map(tag_id => ({ post_id: newPost.id, tag_id })) as never[]
      );
    }

    await fetchPosts();
    return newPost;
  };

  const updatePost = async (
    id: string,
    post: {
      title: string;
      content: string;
      excerpt: string;
      category_id: string | null;
      featured_image: string | null;
      is_published: boolean;
      is_featured: boolean;
      meta_title: string | null;
      meta_description: string | null;
      tag_ids: string[];
    }
  ) => {
    const slug = generateSlug(post.title);
    const reading_time = calculateReadingTime(post.content || '');

    const existingPost = posts.find(p => p.id === id);
    const wasPublished = existingPost?.is_published;

    const { data, error } = await supabase
      .from('posts')
      .update({
        title: post.title,
        slug,
        content: post.content,
        excerpt: post.excerpt,
        category_id: post.category_id,
        featured_image: post.featured_image,
        is_published: post.is_published,
        is_featured: post.is_featured,
        published_at: post.is_published && !wasPublished ? new Date().toISOString() : existingPost?.published_at,
        meta_title: post.meta_title,
        meta_description: post.meta_description,
        reading_time,
        updated_at: new Date().toISOString(),
      } as never)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    await supabase.from('post_tags').delete().eq('post_id', id);

    if (post.tag_ids.length > 0) {
      await supabase.from('post_tags').insert(
        post.tag_ids.map(tag_id => ({ post_id: id, tag_id })) as never[]
      );
    }

    await fetchPosts();
    return data;
  };

  const deletePost = async (id: string) => {
    const { error } = await supabase.from('posts').delete().eq('id', id);
    if (error) throw error;
    await fetchPosts();
  };

  const togglePublish = async (id: string, isPublished: boolean) => {
    const { error } = await supabase
      .from('posts')
      .update({
        is_published: isPublished,
        published_at: isPublished ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      } as never)
      .eq('id', id);
    if (error) throw error;
    await fetchPosts();
  };

  return { posts, loading, fetchPosts, createPost, updatePost, deletePost, togglePublish };
}

export function useAdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from('categories')
      .select('*')
      .order('name');
    setCategories((data || []) as Category[]);
    setLoading(false);
  }, []);

  const createCategory = async (category: { name: string; description: string; color: string; icon: string }) => {
    const slug = generateSlug(category.name);
    const { error } = await supabase
      .from('categories')
      .insert({ ...category, slug } as never);
    if (error) throw error;
    await fetchCategories();
  };

  const updateCategory = async (id: string, category: { name: string; description: string; color: string; icon: string }) => {
    const slug = generateSlug(category.name);
    const { error } = await supabase
      .from('categories')
      .update({ ...category, slug } as never)
      .eq('id', id);
    if (error) throw error;
    await fetchCategories();
  };

  const deleteCategory = async (id: string) => {
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) throw error;
    await fetchCategories();
  };

  return { categories, loading, fetchCategories, createCategory, updateCategory, deleteCategory };
}

export function useAdminTags() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTags = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from('tags')
      .select('*')
      .order('name');
    setTags((data || []) as Tag[]);
    setLoading(false);
  }, []);

  const createTag = async (name: string) => {
    const slug = generateSlug(name);
    const { error } = await supabase.from('tags').insert({ name, slug } as never);
    if (error) throw error;
    await fetchTags();
  };

  const deleteTag = async (id: string) => {
    const { error } = await supabase.from('tags').delete().eq('id', id);
    if (error) throw error;
    await fetchTags();
  };

  return { tags, loading, fetchTags, createTag, deleteTag };
}
