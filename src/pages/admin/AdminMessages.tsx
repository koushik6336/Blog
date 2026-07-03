import { useEffect, useState } from 'react';
import { MessageSquare, Trash2, Search, CheckCircle, Mail, Clock, Eye } from 'lucide-react';
import { useAdminMessages, ContactMessage } from '../../hooks/useAdmin';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { useToast } from '../../components/ui/Toast';
import { formatDate } from '../../lib/utils';

export function AdminMessages() {
    const { messages, loading, fetchMessages, updateMessageStatus, deleteMessage } = useAdminMessages();
    const { showToast } = useToast();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

    useEffect(() => {
        document.title = 'Inquiries - Admin';
        fetchMessages();
    }, [fetchMessages]);

    const filteredMessages = messages.filter((msg: ContactMessage) =>
        msg.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        msg.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        msg.subject.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleDelete = async (id: string) => {
        try {
            await deleteMessage(id);
            showToast('Message deleted', 'success');
            setDeleteConfirm(null);
            if (selectedMessage?.id === id) {
                setSelectedMessage(null);
            }
        } catch {
            showToast('Failed to delete message', 'error');
        }
    };

    const handleUpdateStatus = async (id: string, status: 'read' | 'replied') => {
        try {
            await updateMessageStatus(id, status);
            showToast('Status updated', 'success');
            if (selectedMessage?.id === id) {
                setSelectedMessage({ ...selectedMessage, status });
            }
        } catch {
            showToast('Failed to update status', 'error');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-[#1a1a2e] mb-2">Contact Inquiries</h1>
                    <p className="text-gray-500">
                        Manage and respond to student inquiries from the contact form.
                    </p>
                </div>
            </div>

            <div className="relative">
                <input
                    type="text"
                    placeholder="Search by name, email or subject..."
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
            ) : filteredMessages.length > 0 ? (
                <div className="grid lg:grid-cols-3 gap-6">
                    {/* List Section */}
                    <div className="lg:col-span-1 space-y-4 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
                        {filteredMessages.map((msg) => (
                            <div
                                key={msg.id}
                                onClick={() => {
                                    setSelectedMessage(msg as ContactMessage);
                                    if (msg.status === 'new') handleUpdateStatus(msg.id, 'read');
                                }}
                                className={`p-4 rounded-xl border cursor-pointer transition-all ${selectedMessage?.id === msg.id
                                    ? 'bg-white border-[#e31e24] shadow-lg shadow-[#e31e24]/10'
                                    : 'bg-white border-gray-100 hover:border-gray-300'
                                    }`}
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${msg.status === 'new' ? 'bg-[#e31e24]/10 text-[#e31e24]' :
                                        msg.status === 'read' ? 'bg-blue-50/20 text-blue-600' : 'bg-green-50/20 text-green-600'
                                        }`}>
                                        {msg.status}
                                    </span>
                                    <span className="text-[10px] text-gray-400 flex items-center gap-1">
                                        <Clock className="w-3 h-3" /> {formatDate(msg.created_at)}
                                    </span>
                                </div>
                                <h3 className="text-sm font-bold text-[#1a1a2e] truncate">{msg.full_name}</h3>
                                <p className="text-xs text-gray-500 truncate mb-2">{msg.subject}</p>
                                <p className="text-[11px] text-gray-400 line-clamp-2">{msg.message}</p>
                            </div>
                        ))}
                    </div>

                    {/* Details Section */}
                    <div className="lg:col-span-2">
                        {selectedMessage ? (
                            <div className="card-cyber h-full flex flex-col p-8">
                                <div className="flex justify-between items-start border-b border-[#2a2a3a] pb-6 mb-6">
                                    <div>
                                        <h2 className="text-2xl font-bold text-[#1a1a2e] mb-1">{selectedMessage.full_name}</h2>
                                        <div className="flex items-center gap-4 text-sm text-gray-500">
                                            <span className="flex items-center gap-1.5"><Mail className="w-4 h-4" /> {selectedMessage.email}</span>
                                            <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {formatDate(selectedMessage.created_at)}</span>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => setDeleteConfirm(selectedMessage.id)}
                                            className="p-2 text-[#71717a] hover:text-[#ff0040] hover:bg-[#ff0040]/10 rounded-lg transition-colors"
                                            title="Delete Inquiry"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>

                                <div className="flex-1">
                                    <div className="mb-4">
                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Subject</span>
                                        <p className="text-lg font-bold text-[#1a1a2e]">{selectedMessage.subject}</p>
                                    </div>
                                    <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 text-gray-700 leading-relaxed whitespace-pre-wrap">
                                        {selectedMessage.message}
                                    </div>
                                </div>

                                <div className="mt-8 flex items-center justify-between pt-6 border-t border-[#2a2a3a]">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-gray-600">Current Status:</span>
                                        <span className={`px-2 py-1 rounded text-xs font-bold uppercase transition-colors ${selectedMessage.status === 'new' ? 'bg-[#e31e24]/20 text-[#e31e24]' :
                                            selectedMessage.status === 'read' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'
                                            }`}>
                                            {selectedMessage.status}
                                        </span>
                                    </div>
                                    <div className="flex gap-3">
                                        {selectedMessage.status !== 'replied' && (
                                            <button
                                                onClick={() => handleUpdateStatus(selectedMessage.id, 'replied')}
                                                className="px-6 py-2 bg-gray-100 text-[#1a1a2e] font-bold rounded-lg hover:bg-gray-200 transition-all flex items-center gap-2"
                                            >
                                                <CheckCircle className="w-4 h-4" />
                                                Mark as Replied
                                            </button>
                                        )}
                                        <a
                                            href={`mailto:${selectedMessage.email}?subject=Re: ${selectedMessage.subject}`}
                                            className="px-6 py-2 bg-[#e31e24] text-white rounded-lg font-bold hover:bg-[#c1181e] transition-all flex items-center gap-2"
                                        >
                                            <Mail className="w-4 h-4" />
                                            Reply via Email
                                        </a>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="card-cyber h-full flex flex-col items-center justify-center text-center p-12 py-24 bg-white">
                                <div className="p-6 rounded-full bg-gray-50 mb-6">
                                    <Eye className="w-12 h-12 text-gray-300" />
                                </div>
                                <h3 className="text-xl font-bold text-[#1a1a2e] mb-2">Select an inquiry</h3>
                                <p className="text-gray-500 max-w-sm">
                                    Choose a message from the list to view full details and respond to the student.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="text-center py-24 card-cyber bg-white">
                    <MessageSquare className="w-16 h-16 text-gray-200 mx-auto mb-6 opacity-50" />
                    <h3 className="text-xl font-bold text-[#1a1a2e] mb-2">No Inquiries Found</h3>
                    <p className="text-gray-500">
                        {searchQuery ? 'Try adjusting your search filters.' : 'Your inbox is clear! No student inquiries yet.'}
                    </p>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteConfirm && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="card-cyber max-w-md w-full bg-white shadow-2xl border-[#ff0040]/30 p-8">
                        <h3 className="text-xl font-bold text-[#1a1a2e] mb-4 flex items-center gap-2">
                            <Trash2 className="w-6 h-6 text-[#ff0040]" /> Confirm Deletion
                        </h3>
                        <p className="text-gray-600 mb-8 leading-relaxed">
                            Are you sure you want to permanently delete this inquiry? This action cannot be undone.
                        </p>
                        <div className="flex gap-4">
                            <button
                                onClick={() => setDeleteConfirm(null)}
                                className="flex-1 px-6 py-3 bg-gray-100 text-[#1a1a2e] rounded-xl font-bold hover:bg-gray-200 transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => handleDelete(deleteConfirm)}
                                className="flex-1 px-6 py-3 bg-[#ff0040] text-white rounded-xl font-bold hover:bg-[#ff0040]/80 transition-all shadow-lg shadow-[#ff0040]/20"
                            >
                                Delete Forever
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
