import { useState, useEffect } from 'react';
import { Plus, Trash2, Tag, X } from 'lucide-react';
import { useAdminTags } from '../../hooks/useAdmin';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { useToast } from '../../components/ui/Toast';

export function AdminTags() {
  const { tags, loading, fetchTags, createTag, deleteTag } = useAdminTags();
  const { showToast } = useToast();
  const [showModal, setShowModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [newTagName, setNewTagName] = useState('');

  useEffect(() => {
    document.title = 'Tags - Admin';
    fetchTags();
  }, [fetchTags]);

  const handleCreate = async () => {
    if (!newTagName.trim()) {
      showToast('Tag name is required', 'error');
      return;
    }

    try {
      await createTag(newTagName.trim());
      showToast('Tag created', 'success');
      setNewTagName('');
      setShowModal(false);
    } catch {
      showToast('Failed to create tag', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteTag(id);
      showToast('Tag deleted', 'success');
      setDeleteConfirm(null);
    } catch {
      showToast('Failed to delete tag', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#1a1a2e] mb-2">Tags</h1>
          <p className="text-gray-500">Manage content tags</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-cyber-solid flex items-center gap-2">
          <Plus className="w-5 h-5" />
          New Tag
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : tags.length > 0 ? (
        <div className="card-cyber">
          <div className="flex flex-wrap gap-3">
            {tags.map(tag => (
              <div
                key={tag.id}
                className="group flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg hover:border-[#1a1a2e]/30 transition-all"
              >
                <Tag className="w-4 h-4 text-[#e31e24]" />
                <span className="text-[#1a1a2e] font-medium">#{tag.name}</span>
                <button
                  onClick={() => setDeleteConfirm(tag.id)}
                  className="p-1 text-[#71717a] hover:text-[#ff0040] opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-12 card-cyber">
          <Tag className="w-12 h-12 text-[#71717a] mx-auto mb-4" />
          <p className="text-[#71717a] mb-4">No tags yet</p>
          <button onClick={() => setShowModal(true)} className="btn-cyber inline-flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Create your first tag
          </button>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card-cyber max-w-md w-full bg-white shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-[#1a1a2e]">New Tag</h3>
              <button
                onClick={() => {
                  setShowModal(false);
                  setNewTagName('');
                }}
                className="p-2 text-[#71717a] hover:text-[#e4e4e7] hover:bg-[#1a1a25] rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wide">Tag Name</label>
                <input
                  type="text"
                  value={newTagName}
                  onChange={(e) => setNewTagName(e.target.value)}
                  className="input-cyber"
                  placeholder="e.g. XSS, SQL Injection"
                  onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowModal(false);
                  setNewTagName('');
                }}
                className="flex-1 px-4 py-2 bg-[#1a1a25] text-[#e4e4e7] rounded-lg hover:bg-[#2a2a3a] transition-colors"
              >
                Cancel
              </button>
              <button onClick={handleCreate} className="flex-1 btn-cyber-solid">
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card-cyber max-w-md w-full bg-white shadow-2xl border-[#ff0040]/30">
            <h3 className="text-xl font-bold text-[#1a1a2e] mb-4">Delete Tag?</h3>
            <p className="text-gray-600 mb-6">
              This tag will be removed from all posts that use it.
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
