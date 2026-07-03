import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  MoreVertical,
  FileText,
} from 'lucide-react';
import { useAdminPosts } from '../../hooks/useAdmin';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { useToast } from '../../components/ui/Toast';
import { formatDate } from '../../lib/utils';

export function AdminPosts() {
  const { posts, loading, fetchPosts, deletePost, togglePublish } = useAdminPosts();
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Posts - Admin';
    fetchPosts();
  }, [fetchPosts]);

  const filteredPosts = posts.filter(post =>
    post.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDelete = async (id: string) => {
    try {
      await deletePost(id);
      showToast('Post deleted successfully', 'success');
      setDeleteConfirm(null);
    } catch {
      showToast('Failed to delete post', 'error');
    }
  };

  const handleTogglePublish = async (id: string, currentStatus: boolean) => {
    try {
      await togglePublish(id, !currentStatus);
      showToast(
        currentStatus ? 'Post unpublished' : 'Post published successfully',
        'success'
      );
    } catch {
      showToast('Failed to update post status', 'error');
    }
    setOpenMenu(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#1a1a2e] mb-2">Posts</h1>
          <p className="text-gray-500">Manage your blog posts</p>
        </div>
        <Link to="/admin/posts/new" className="btn-cyber-solid flex items-center gap-2">
          <Plus className="w-5 h-5" />
          New Post
        </Link>
      </div>

      <div className="relative">
        <input
          type="text"
          placeholder="Search posts..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="input-cyber pl-12"
        />
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#71717a]" />
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : filteredPosts.length > 0 ? (
        <div className="card-cyber p-0">
          <div className="w-full">
            <table className="w-full table-fixed">
              <thead>
                <tr className="border-b border-[#2a2a3a] bg-gray-50/50">
                  <th className="text-left p-4 text-xs font-bold text-[#71717a] uppercase tracking-wider w-[40%] rounded-tl-lg">Post</th>
                  <th className="text-center p-4 text-xs font-bold text-[#71717a] uppercase tracking-wider w-24 hidden md:table-cell">
                    Status
                  </th>
                  <th className="text-center p-4 text-xs font-bold text-[#71717a] uppercase tracking-wider w-32 hidden lg:table-cell">
                    Date
                  </th>
                  <th className="text-center p-4 text-xs font-bold text-[#71717a] uppercase tracking-wider w-20 hidden sm:table-cell">
                    Views
                  </th>
                  <th className="text-right p-4 text-xs font-bold text-[#71717a] uppercase tracking-wider w-24">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPosts.map((post) => (
                  <tr
                    key={post.id}
                    className="border-b border-[#2a2a3a] last:border-0 hover:bg-[#1a1a25]/30 transition-colors group"
                  >
                    <td className="p-4 overflow-hidden">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded bg-[#1a1a25] flex items-center justify-center flex-shrink-0 overflow-hidden border border-[#2a2a3a]">
                          {post.featured_image ? (
                            <img
                              src={post.featured_image}
                              alt=""
                              className="w-full h-full object-cover transition-transform group-hover:scale-110"
                            />
                          ) : (
                            <FileText className="w-4 h-4 text-[#71717a]" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-[#1a1a2e] truncate transition-colors" title={post.title}>
                            {post.title}
                          </p>
                          <p className="text-[10px] text-gray-400 truncate font-medium">/post/{post.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 hidden md:table-cell text-center">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-tighter ${post.is_published
                          ? 'bg-[#00ff41]/10 text-[#00ff41]'
                          : 'bg-[#71717a]/10 text-[#71717a]'
                          }`}
                      >
                        {post.is_published ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="p-4 hidden lg:table-cell text-center">
                      <div className="flex flex-col items-center justify-center text-[10px] text-gray-500 font-bold uppercase">
                        {post.published_at
                          ? formatDate(post.published_at)
                          : formatDate(post.created_at)}
                      </div>
                    </td>
                    <td className="p-4 hidden sm:table-cell text-center">
                      <span className="text-xs text-gray-900 font-extrabold">
                        {(post.view_count || 0).toLocaleString()}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {/* ... existing actions ... */}
                      <div className="relative inline-block text-left">
                        <button
                          onClick={() => setOpenMenu(openMenu === post.id ? null : post.id)}
                          className="p-2 text-[#71717a] hover:text-[#1a1a2e] hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          <MoreVertical className="w-5 h-5" />
                        </button>
                        {openMenu === post.id && (
                          <>
                            <div
                              className="fixed inset-0 z-10"
                              onClick={() => setOpenMenu(null)}
                            />
                            <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-xl z-20 py-1">
                              <Link
                                to={`/admin/posts/${post.id}`}
                                className="flex items-center gap-3 px-4 py-2 text-sm text-[#1a1a2e] hover:bg-gray-50 transition-colors"
                              >
                                <Edit2 className="w-4 h-4" />
                                Edit
                              </Link>
                              <Link
                                to={`/post/${post.slug}`}
                                target="_blank"
                                className="flex items-center gap-3 px-4 py-2 text-sm text-[#1a1a2e] hover:bg-gray-50 transition-colors"
                              >
                                <Eye className="w-4 h-4" />
                                View
                              </Link>
                              <button
                                onClick={() => handleTogglePublish(post.id, post.is_published)}
                                className="w-full flex items-center gap-3 px-4 py-2 text-sm text-[#1a1a2e] hover:bg-gray-50 transition-colors"
                              >
                                {post.is_published ? (
                                  <>
                                    <EyeOff className="w-4 h-4" />
                                    Unpublish
                                  </>
                                ) : (
                                  <>
                                    <Eye className="w-4 h-4" />
                                    Publish
                                  </>
                                )}
                              </button>
                              <button
                                onClick={() => {
                                  setOpenMenu(null);
                                  setDeleteConfirm(post.id);
                                }}
                                className="w-full flex items-center gap-3 px-4 py-2 text-sm text-[#ff0040] hover:bg-[#ff0040]/10 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                                Delete
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 card-cyber">
          <FileText className="w-12 h-12 text-[#71717a] mx-auto mb-4" />
          <p className="text-[#71717a] mb-4">
            {searchQuery ? 'No posts match your search' : 'No posts yet'}
          </p>
          {!searchQuery && (
            <Link to="/admin/posts/new" className="btn-cyber inline-flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Create your first post
            </Link>
          )}
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card-cyber max-w-md w-full bg-white shadow-2xl">
            <h3 className="text-xl font-bold text-[#1a1a2e] mb-4">Delete Post?</h3>
            <p className="text-gray-600 mb-6">
              This action cannot be undone. The post will be permanently deleted.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-4 py-2 bg-[#1a1a25] text-[#e4e4e7] rounded-lg hover:bg-[#2a2a3a] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 px-4 py-2 bg-[#ff0040] text-white rounded-lg hover:bg-[#ff0040]/80 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
