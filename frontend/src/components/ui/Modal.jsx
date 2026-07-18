import { useEffect } from 'react';
import { X } from 'lucide-react';
import { theme } from './theme';

export default function Modal({ open, onClose, title, children, size = 'md', footer }) {
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  const maxWidths = { sm: '440px', md: '560px', lg: '720px', xl: '900px' };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0" style={{ background: theme.bg.overlay, backdropFilter: 'blur(4px)' }} />
      <div
        className="relative w-full rounded-2xl shadow-2xl animate-in"
        style={{ background: theme.bg.card, border: `1px solid ${theme.border.default}`, maxWidth: maxWidths[size], maxHeight: '90vh', overflow: 'hidden' }}
        onClick={e => e.stopPropagation()}
      >
        {title && (
          <div className="flex items-center justify-between px-6 py-5" style={{ borderBottom: `1px solid ${theme.border.default}` }}>
            <h2 className="font-bold text-white" style={{ fontSize: theme.font.size.xl }}>{title}</h2>
            <button onClick={onClose} className="w-10 h-10 rounded-xl flex items-center justify-center transition-colors" style={{ background: 'rgba(255,255,255,0.05)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}>
              <X size={20} style={{ color: theme.text.secondary }} />
            </button>
          </div>
        )}
        <div className="px-6 py-5 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 140px)' }}>
          {children}
        </div>
        {footer && (
          <div className="px-6 py-4 flex items-center justify-end gap-3" style={{ borderTop: `1px solid ${theme.border.default}` }}>
            {footer}
          </div>
        )}
      </div>
      <style>{`
        @keyframes modalIn { from { opacity: 0; transform: scale(0.95) translateY(10px); } to { opacity: 1; transform: scale(1) translateY(0); } }
        .animate-in { animation: modalIn 0.2s ease-out; }
      `}</style>
    </div>
  );
}