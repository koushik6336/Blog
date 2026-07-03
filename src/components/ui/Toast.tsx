import { useState, useEffect, createContext, useContext, ReactNode, useCallback } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = crypto.randomUUID();
    setToasts(prev => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map(toast => (
          <ToastItem key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastItem({ toast, onClose }: { toast: Toast; onClose: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const icons = {
    success: <CheckCircle className="w-5 h-5 text-[#00ff41]" />,
    error: <AlertCircle className="w-5 h-5 text-[#ff0040]" />,
    info: <Info className="w-5 h-5 text-[#00d4ff]" />,
  };

  const borderColors = {
    success: 'border-[#00ff41]/30',
    error: 'border-[#ff0040]/30',
    info: 'border-[#00d4ff]/30',
  };

  return (
    <div
      className={`glass px-4 py-3 rounded-lg flex items-center gap-3 min-w-[300px] max-w-md
        animate-slide-in ${borderColors[toast.type]}`}
      style={{
        animation: 'slideIn 0.3s ease-out',
      }}
    >
      {icons[toast.type]}
      <p className="flex-1 text-sm text-[#e4e4e7]">{toast.message}</p>
      <button
        onClick={onClose}
        className="p-1 hover:bg-[#2a2a3a] rounded transition-colors"
      >
        <X className="w-4 h-4 text-[#71717a]" />
      </button>
    </div>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
}
