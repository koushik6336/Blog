import { useEffect, useState } from 'react';
import { Mail, Download, Trash2, Search, Users } from 'lucide-react';
import { useSubscribers } from '../../hooks/useData';
import { supabase } from '../../lib/supabase';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { useToast } from '../../components/ui/Toast';
import { formatDate } from '../../lib/utils';

export function AdminSubscribers() {
  const { subscribers, loading, refetch } = useSubscribers();
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Subscribers - Admin';
  }, []);

  const filteredSubscribers = subscribers.filter(sub =>
    sub.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeSubscribers = subscribers.filter(sub => sub.is_active);

  const handleDelete = async (id: string) => {
    try {
      await supabase.from('newsletter_subscribers').delete().eq('id', id);
      showToast('Subscriber removed', 'success');
      refetch();
      setDeleteConfirm(null);
    } catch {
      showToast('Failed to remove subscriber', 'error');
    }
  };

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    try {
      await supabase
        .from('newsletter_subscribers')
        .update({
          is_active: !currentStatus,
          unsubscribed_at: currentStatus ? new Date().toISOString() : null,
        } as never)
        .eq('id', id);
      showToast(currentStatus ? 'Subscriber deactivated' : 'Subscriber activated', 'success');
      refetch();
    } catch {
      showToast('Failed to update subscriber', 'error');
    }
  };

  const exportSubscribers = () => {
    const activeEmails = activeSubscribers.map(sub => sub.email);
    const csv = `email\n${activeEmails.join('\n')}`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `subscribers-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${activeEmails.length} subscribers`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#1a1a2e] mb-2">Subscribers</h1>
          <p className="text-gray-500">
            {activeSubscribers.length} active subscribers
          </p>
        </div>
        <button
          onClick={exportSubscribers}
          disabled={activeSubscribers.length === 0}
          className="btn-cyber flex items-center gap-2 disabled:opacity-50"
        >
          <Download className="w-5 h-5" />
          Export CSV
        </button>
      </div>

      <div className="relative">
        <input
          type="text"
          placeholder="Search by email..."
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
      ) : filteredSubscribers.length > 0 ? (
        <div className="card-cyber overflow-hidden p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left p-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Email</th>
                <th className="text-left p-4 text-xs font-bold text-gray-400 uppercase tracking-widest hidden sm:table-cell">
                  Status
                </th>
                <th className="text-left p-4 text-xs font-bold text-gray-400 uppercase tracking-widest hidden md:table-cell">
                  Subscribed
                </th>
                <th className="text-right p-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSubscribers.map((subscriber) => (
                <tr
                  key={subscriber.id}
                  className="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors"
                >
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
                        <Mail className="w-5 h-5 text-[#e31e24]" />
                      </div>
                      <span className="text-[#1a1a2e] font-medium">{subscriber.email}</span>
                    </div>
                  </td>
                  <td className="p-4 hidden sm:table-cell">
                    <span
                      className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${subscriber.is_active
                        ? 'bg-[#00ff41]/10 text-[#00ff41]'
                        : 'bg-[#71717a]/10 text-[#71717a]'
                        }`}
                    >
                      {subscriber.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="p-4 hidden md:table-cell text-sm text-gray-500">
                    {formatDate(subscriber.subscribed_at)}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleToggleActive(subscriber.id, subscriber.is_active)}
                        className={`px-3 py-1 text-sm rounded-lg transition-colors ${subscriber.is_active
                          ? 'text-[#71717a] hover:text-[#e4e4e7] hover:bg-[#1a1a25]'
                          : 'text-[#00ff41] hover:bg-[#00ff41]/10'
                          }`}
                      >
                        {subscriber.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(subscriber.id)}
                        className="p-2 text-[#71717a] hover:text-[#ff0040] hover:bg-[#ff0040]/10 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-12 card-cyber">
          <Users className="w-12 h-12 text-[#71717a] mx-auto mb-4" />
          <p className="text-[#71717a]">
            {searchQuery ? 'No subscribers match your search' : 'No subscribers yet'}
          </p>
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card-cyber max-w-md w-full bg-white shadow-2xl border-[#ff0040]/30">
            <h3 className="text-xl font-bold text-[#1a1a2e] mb-4">Remove Subscriber?</h3>
            <p className="text-gray-600 mb-6">
              This subscriber will be permanently removed from your list.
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
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
