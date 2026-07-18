import { useState, useEffect, useCallback } from 'react';
import { CheckCircle, XCircle, Printer, X } from 'lucide-react';

const TOAST_STYLES = {
  success: { bg: '#166534', border: '#22C55E', icon: CheckCircle },
  error: { bg: '#7F1D1D', border: '#EF4444', icon: XCircle },
  info: { bg: '#1E3A5F', border: '#3B82F6', icon: Printer },
};

let toastId = 0;
let listeners = [];

export function showToast(message, type = 'info', duration = 3000) {
  const id = ++toastId;
  const toast = { id, message, type, duration };
  listeners.forEach(fn => fn(toast));
  return id;
}

export default function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((toast) => {
    setToasts(prev => [...prev, toast]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== toast.id));
    }, toast.duration || 3000);
  }, []);

  useEffect(() => {
    listeners.push(addToast);
    return () => { listeners = listeners.filter(fn => fn !== addToast); };
  }, [addToast]);

  if (toasts.length === 0) return null;

  return (
    <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8 }}>
      {toasts.map(toast => {
        const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
        const Icon = style.icon;
        return (
          <div key={toast.id} style={{
            background: style.bg,
            border: `1px solid ${style.border}`,
            borderRadius: 12,
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            minWidth: 280,
            maxWidth: 400,
            boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
            animation: 'slideInRight 0.3s ease-out',
          }}>
            <Icon size={18} style={{ color: style.border, flexShrink: 0 }} />
            <span style={{ color: '#fff', fontSize: 14, fontWeight: 500, flex: 1 }}>{toast.message}</span>
            <button onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
              style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', padding: 2 }}>
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
