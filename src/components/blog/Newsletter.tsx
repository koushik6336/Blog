import { useState } from 'react';
import { Mail, ArrowRight, CheckCircle, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus('loading');
    setErrorMessage('');

    try {
      const { error } = await supabase
        .from('newsletter_subscribers')
        .insert({
          email: email.trim().toLowerCase(),
          is_active: true,
          subscribed_at: new Date().toISOString()
        });

      if (error) {
        if (error.code === '23505') {
          setErrorMessage('You are already subscribed!');
          setStatus('error');
        } else {
          throw error;
        }
      } else {
        setStatus('success');
        setEmail('');
      }
    } catch {
      setErrorMessage('Something went wrong. Please try again.');
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className="text-center py-4">
        <CheckCircle className="w-10 h-10 text-green-500 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-gray-900 mb-2">You're subscribed!</h3>
        <p className="text-gray-600 text-sm">
          Thanks for subscribing. You'll receive the latest security insights directly in your inbox.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-lg bg-[#e31e24]/10 flex items-center justify-center">
          <Mail className="w-5 h-5 text-[#e31e24]" />
        </div>
        <div>
          <h3 className="font-bold text-gray-900">Stay Updated</h3>
          <p className="text-xs text-gray-500">Get the latest security insights</p>
        </div>
      </div>
      <p className="text-gray-600 text-sm mb-4">
        Subscribe to receive weekly digests of cybersecurity research, vulnerability alerts, and expert analysis.
      </p>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="relative">
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 pr-12 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:border-[#e31e24] focus:ring-1 focus:ring-[#e31e24] text-sm"
            required
          />
          <button
            type="submit"
            disabled={status === 'loading'}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[#e31e24] hover:bg-[#e31e24]/10 rounded-lg transition-colors disabled:opacity-50"
          >
            {status === 'loading' ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <ArrowRight className="w-5 h-5" />
            )}
          </button>
        </div>
        {status === 'error' && (
          <p className="text-red-500 text-sm">{errorMessage}</p>
        )}
        <p className="text-gray-400 text-xs">
          No spam, unsubscribe at any time.
        </p>
      </form>
    </div>
  );
}
