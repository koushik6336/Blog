import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { CheckCircle, AlertCircle, Loader2, MailQuestion } from 'lucide-react';

export function UnsubscribePage() {
    const [searchParams] = useSearchParams();
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const token = searchParams.get('token');

    const handleUnsubscribe = async () => {
        if (!token) {
            setStatus('error');
            return;
        }

        setStatus('loading');
        try {
            const { data, error } = await supabase.functions.invoke('unsubscribe', {
                body: { token }
            });

            if (error || (data && data.error)) {
                throw new Error(error?.message || data?.error || 'Unsubscribe failed');
            }

            setStatus('success');
        } catch (err) {
            console.error('Unsubscribe error:', err);
            setStatus('error');
        }
    };

    return (
        <div className="min-h-screen bg-[#f8f9fa] flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 text-center border border-gray-100">
                {status === 'idle' && (
                    <div className="py-8">
                        <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <MailQuestion className="w-10 h-10 text-blue-500" />
                        </div>
                        <h1 className="text-2xl font-bold text-[#1a1a2e] mb-2">Unsubscribe?</h1>
                        <p className="text-gray-500 mb-8">
                            Are you sure you want to unsubscribe from the Ajak Cyber Academy mailing list?
                        </p>
                        <button
                            onClick={handleUnsubscribe}
                            className="w-full btn-cyber-solid bg-[#e31e24] hover:bg-[#c4151b] text-white py-4 rounded-xl font-bold transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-red-200"
                        >
                            Yes, unsubscribe me
                        </button>
                        <Link to="/" className="mt-4 inline-block text-gray-400 hover:text-gray-600 font-medium">
                            No, take me back
                        </Link>
                    </div>
                )}

                {status === 'loading' && (
                    <div className="py-12">
                        <Loader2 className="w-16 h-16 text-[#e31e24] animate-spin mx-auto mb-6" />
                        <h1 className="text-2xl font-bold text-[#1a1a2e] mb-2">Processing...</h1>
                        <p className="text-gray-500">Updating your preferences.</p>
                    </div>
                )}

                {status === 'success' && (
                    <div className="py-8">
                        <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <CheckCircle className="w-10 h-10 text-green-500" />
                        </div>
                        <h1 className="text-2xl font-bold text-[#1a1a2e] mb-2">Unsubscribed Successfully</h1>
                        <p className="text-gray-500 mb-8">
                            We've removed you from our list. You can subscribe again anytime on our website.
                        </p>
                        <Link to="/" className="btn-cyber-solid inline-block">
                            Back to Home
                        </Link>
                    </div>
                )}

                {status === 'error' && (
                    <div className="py-8">
                        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <AlertCircle className="w-10 h-10 text-red-500" />
                        </div>
                        <h1 className="text-2xl font-bold text-[#1a1a2e] mb-2">Something went wrong</h1>
                        <p className="text-gray-500 mb-8">
                            We couldn't process your request. The link might be expired or invalid.
                        </p>
                        <Link to="/" className="btn-cyber-solid inline-block bg-[#1a1a2e]">
                            Back to Home
                        </Link>
                    </div>
                )}

                <div className="mt-8 pt-8 border-t border-gray-100 text-xs text-gray-400">
                    <p>© {new Date().getFullYear()} Ajak Cyber Academy. All rights reserved.</p>
                </div>
            </div>
        </div>
    );
}
