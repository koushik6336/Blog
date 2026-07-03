import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, FolderOpen, X } from 'lucide-react';
import { useAdminCategories } from '../../hooks/useAdmin';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { useToast } from '../../components/ui/Toast';
import type { Category } from '../../types/database';

const iconOptions = ['Shield', 'Bug', 'Search', 'Lock', 'Key', 'Terminal', 'Code', 'Database'];
const colorOptions = ['#00ff41', '#ff6b00', '#00d4ff', '#a855f7', '#ef4444', '#f59e0b', '#10b981'];

export function AdminCategories() {
  const { categories, loading, fetchCategories, createCategory, updateCategory, deleteCategory } =
    useAdminCategories();
  const { showToast } = useToast();
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#00ff41');
  const [icon, setIcon] = useState('Shield');

  useEffect(() => {
    document.title = 'Categories - Admin';
    fetchCategories();
  }, [fetchCategories]);

  const resetForm = () => {
    setName('');
    setDescription('');
    setColor('#00ff41');
    setIcon('Shield');
    setEditingCategory(null);
  };

  const openModal = (category?: Category) => {
    if (category) {
      setEditingCategory(category);
      setName(category.name);
      setDescription(category.description || '');
      setColor(category.color);
      setIcon(category.icon);
    } else {
      resetForm();
    }
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      showToast('Name is required', 'error');
      return;
    }

    try {
      if (editingCategory) {
        await updateCategory(editingCategory.id, { name, description, color, icon });
        showToast('Category updated', 'success');
      } else {
        await createCategory({ name, description, color, icon });
        showToast('Category created', 'success');
      }
      setShowModal(false);
      resetForm();
    } catch {
      showToast('Failed to save category', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteCategory(id);
      showToast('Category deleted', 'success');
      setDeleteConfirm(null);
    } catch {
      showToast('Failed to delete category', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#1a1a2e] mb-2">Categories</h1>
          <p className="text-gray-500">Manage blog categories</p>
        </div>
        <button onClick={() => openModal()} className="btn-cyber-solid flex items-center gap-2">
          <Plus className="w-5 h-5" />
          New Category
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : categories.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map(category => (
            <div
              key={category.id}
              className="card-cyber relative group"
              style={{ borderColor: `${category.color}30` }}
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                style={{ backgroundColor: `${category.color}20`, color: category.color }}
              >
                <FolderOpen className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-[#1a1a2e] mb-2">{category.name}</h3>
              <p className="text-sm text-gray-600 line-clamp-2">{category.description}</p>
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                <button
                  onClick={() => openModal(category)}
                  className="p-2 text-[#71717a] hover:text-[#00ff41] hover:bg-[#1a1a25] rounded-lg transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setDeleteConfirm(category.id)}
                  className="p-2 text-[#71717a] hover:text-[#ff0040] hover:bg-[#ff0040]/10 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 card-cyber">
          <FolderOpen className="w-12 h-12 text-[#71717a] mx-auto mb-4" />
          <p className="text-[#71717a] mb-4">No categories yet</p>
          <button onClick={() => openModal()} className="btn-cyber inline-flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Create your first category
          </button>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card-cyber max-w-md w-full bg-white shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-[#1a1a2e]">
                {editingCategory ? 'Edit Category' : 'New Category'}
              </h3>
              <button
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                className="p-2 text-[#71717a] hover:text-[#e4e4e7] hover:bg-[#1a1a25] rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wide">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-cyber"
                  placeholder="Category name"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wide">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="input-cyber resize-none"
                  rows={3}
                  placeholder="Category description"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wide">Color</label>
                <div className="flex gap-2">
                  {colorOptions.map(c => (
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      className={`w-8 h-8 rounded-lg transition-transform ${color === c ? 'scale-110 ring-2 ring-white' : ''
                        }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wide">Icon</label>
                <div className="flex flex-wrap gap-2">
                  {iconOptions.map(i => (
                    <button
                      key={i}
                      onClick={() => setIcon(i)}
                      className={`px-3 py-2 text-sm rounded-lg transition-colors ${icon === i
                        ? 'bg-[#e31e24] text-white'
                        : 'bg-gray-100 text-gray-600 hover:text-[#1a1a2e]'
                        }`}
                    >
                      {i}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                className="flex-1 px-4 py-2 bg-[#1a1a25] text-[#e4e4e7] rounded-lg hover:bg-[#2a2a3a] transition-colors"
              >
                Cancel
              </button>
              <button onClick={handleSave} className="flex-1 btn-cyber-solid">
                {editingCategory ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card-cyber max-w-md w-full bg-white shadow-2xl">
            <h3 className="text-xl font-bold text-[#1a1a2e] mb-4">Delete Category?</h3>
            <p className="text-gray-600 mb-6">
              Posts in this category will not be deleted, but they will be uncategorized.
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
