import { useState, useEffect, useRef, useCallback } from 'react';
import api from '../api';
import { useAuth } from '../AuthContext';
import {
  Maximize, Minimize, Volume2, VolumeX, Settings, X,
  Clock, UtensilsCrossed, ChevronDown
} from 'lucide-react';

const STATUS_CONFIG = {
  new: { color: '#F59E0B', bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.3)', label: 'Yangi' },
  preparing: { color: '#F59E0B', bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.3)', label: 'Tayyorlanmoqda' },
  ready: { color: '#10B981', bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.3)', label: 'Tayyor' },
  delivered: { color: '#6B7280', bg: 'rgba(107,114,128,0.12)', border: 'rgba(107,114,128,0.3)', label: 'Topshirildi' },
  completed: { color: '#6B7280', bg: 'rgba(107,114,128,0.12)', border: 'rgba(107,114,128,0.3)', label: 'Tugallangan' },
  cancelled: { color: '#EF4444', bg: 'rgba(239,68,68,0.12)', border: 'rgba(239,68,68,0.3)', label: 'Bekor qilindi' },
};

const ORDER_TYPE_ICONS = {
  dine_in: '🍽',
  takeaway: '🥡',
  delivery: '🚗',
  yandex: '🛵',
  uzum: '📦',
};

function DisplaySettings({ settings, onClose, onSave }) {
  const [form, setForm] = useState(settings || {});

  const handleSubmit = (e) => {
    e.preventDefault();
    api.put('/customer-display/settings/', form).then(r => { onSave(r.data); onClose(); });
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-[100] flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-[#222B3A] rounded-2xl border border-white/10 w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Settings className="w-5 h-5" /> Displey sozlamalari
          </h2>
          <button onClick={onClose} className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center">
            <X className="w-5 h-5 text-[#94A3B8]" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <label className="flex items-center gap-3 p-3 rounded-xl bg-[#0F172A] cursor-pointer">
              <input type="checkbox" checked={form.is_enabled || false} onChange={e => setForm({...form, is_enabled: e.target.checked})} className="w-4 h-4 rounded" />
              <span className="text-sm text-slate-300">Displey yoqilgan</span>
            </label>
            <label className="flex items-center gap-3 p-3 rounded-xl bg-[#0F172A] cursor-pointer">
              <input type="checkbox" checked={form.sound_enabled || false} onChange={e => setForm({...form, sound_enabled: e.target.checked})} className="w-4 h-4 rounded" />
              <span className="text-sm text-slate-300">Ovoz yoqilgan</span>
            </label>
            <label className="flex items-center gap-3 p-3 rounded-xl bg-[#0F172A] cursor-pointer">
              <input type="checkbox" checked={form.voice_enabled || false} onChange={e => setForm({...form, voice_enabled: e.target.checked})} className="w-4 h-4 rounded" />
              <span className="text-sm text-slate-300">Ovozli e'lon</span>
            </label>
            <label className="flex items-center gap-3 p-3 rounded-xl bg-[#0F172A] cursor-pointer">
              <input type="checkbox" checked={form.show_logo || false} onChange={e => setForm({...form, show_logo: e.target.checked})} className="w-4 h-4 rounded" />
              <span className="text-sm text-slate-300">Logo ko'rsatish</span>
            </label>
            <label className="flex items-center gap-3 p-3 rounded-xl bg-[#0F172A] cursor-pointer">
              <input type="checkbox" checked={form.show_customer_name || false} onChange={e => setForm({...form, show_customer_name: e.target.checked})} className="w-4 h-4 rounded" />
              <span className="text-sm text-slate-300">Mijoz nomi</span>
            </label>
            <label className="flex items-center gap-3 p-3 rounded-xl bg-[#0F172A] cursor-pointer">
              <input type="checkbox" checked={form.fullscreen || false} onChange={e => setForm({...form, fullscreen: e.target.checked})} className="w-4 h-4 rounded" />
              <span className="text-sm text-slate-300">To'liq ekran</span>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Til</label>
              <select value={form.voice_language || 'uz'} onChange={e => setForm({...form, voice_language: e.target.value})}
                className="w-full h-11 px-4 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm">
                <option value="uz">O'zbekcha</option>
                <option value="en">English</option>
                <option value="ru">Русский</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Mavzu</label>
              <select value={form.theme || 'dark'} onChange={e => setForm({...form, theme: e.target.value})}
                className="w-full h-11 px-4 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm">
                <option value="dark">Qorong'u</option>
                <option value="light">Yorug'</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Shrift o'lchami</label>
              <select value={form.font_size || 'large'} onChange={e => setForm({...form, font_size: e.target.value})}
                className="w-full h-11 px-4 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm">
                <option value="normal">Oddiy</option>
                <option value="large">Katta</option>
                <option value="xlarge">Juda katta</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Max buyurtmalar</label>
              <input type="number" min="1" max="20" value={form.max_orders_per_column || 8}
                onChange={e => setForm({...form, max_orders_per_column: Number(e.target.value)})}
                className="w-full h-11 px-4 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl bg-white/5 text-[#94A3B8] hover:bg-white/10 text-sm font-medium">Bekor qilish</button>
            <button type="submit" className="px-5 py-2.5 rounded-xl text-white text-sm font-semibold" style={{ background: 'linear-gradient(135deg, #FF5C35, #BE123C)' }}>Saqlash</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function OrderCard({ order, settings, animation }) {
  const config = STATUS_CONFIG[order.status] || STATUS_CONFIG.new;
  const isReady = order.status === 'ready';
  const isLarge = settings?.font_size === 'xlarge';
  const isCompact = settings?.compact_mode;

  return (
    <div
      className={`rounded-2xl border-2 overflow-hidden transition-all duration-500 ${animation}`}
      style={{
        background: config.bg,
        borderColor: config.border,
        boxShadow: isReady ? `0 0 30px ${config.color}40, 0 0 60px ${config.color}20` : 'none',
      }}
    >
      <div className={`p-4 ${isCompact ? 'p-3' : 'p-5'}`}>
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <span className={`${isLarge ? 'text-3xl' : 'text-2xl'}`}>{ORDER_TYPE_ICONS[order.order_type] || '📋'}</span>
            <div>
              <div className={`font-black text-white ${isLarge ? 'text-4xl' : 'text-3xl'}`}>{order.order_number}</div>
              <div className="text-xs text-[#94A3B8] mt-0.5">{order.order_type_display}</div>
            </div>
          </div>
          {isReady && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full animate-pulse"
              style={{ background: `${config.color}20`, border: `1px solid ${config.color}40` }}>
              <div className="w-2 h-2 rounded-full animate-bounce" style={{ background: config.color }} />
              <span className="text-xs font-bold" style={{ color: config.color }}>TAYYOR</span>
            </div>
          )}
        </div>

        {settings?.show_customer_name && order.customer_name && (
          <div className="text-sm text-slate-300 mb-2">{order.customer_name}</div>
        )}

        <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: `${config.color}20` }}>
          {order.table_number && (
            <div className="text-xs text-[#94A3B8]">Stol {order.table_number}</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CustomerDisplay() {
  const { user, restaurant } = useAuth();
  const [orders, setOrders] = useState([]);
  const [settings, setSettings] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const prevOrderIds = useRef(new Set());
  const containerRef = useRef(null);
  const audioRef = useRef(null);

  const playNotification = useCallback(() => {
    if (!soundEnabled || !settings?.sound_enabled) return;
    try {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      }
    } catch (e) {}
  }, [soundEnabled, settings]);

  const speakAnnouncement = useCallback((orderNumber) => {
    if (!settings?.voice_enabled) return;
    try {
      const lang = settings.voice_language || 'uz';
      const messages = {
        uz: `Buyurtma ${orderNumber} tayyor. Iltimos, buyurtmani oling.`,
        en: `Order number ${orderNumber} is ready. Please collect your order.`,
        ru: `Заказ номер ${orderNumber} готов. Пожалуйста, заберите заказ.`,
      };
      const utterance = new SpeechSynthesisUtterance(messages[lang] || messages.uz);
      utterance.lang = lang === 'uz' ? 'uz-UZ' : lang === 'ru' ? 'ru-RU' : 'en-US';
      utterance.rate = 0.9;
      utterance.volume = 1;
      window.speechSynthesis.speak(utterance);
    } catch (e) {}
  }, [settings]);

  const loadOrders = useCallback(() => {
    api.get('/customer-display/orders/').then(r => {
      const newOrders = r.data;
      const currentIds = new Set(newOrders.map(o => o.id));
      const readyOrders = newOrders.filter(o => o.status === 'ready');
      readyOrders.forEach(o => {
        if (!prevOrderIds.current.has(o.id) || !prevOrderIds.current.has(`ready_${o.id}`)) {
          playNotification();
          speakAnnouncement(o.order_number);
        }
      });
      prevOrderIds.current = new Set([...currentIds, ...readyOrders.map(o => `ready_${o.id}`)]);
      setOrders(newOrders);
    }).catch(() => {});
  }, [playNotification, speakAnnouncement]);

  const loadSettings = useCallback(() => {
    api.get('/customer-display/settings/').then(r => setSettings(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    loadOrders();
    loadSettings();
    const orderInterval = setInterval(loadOrders, 5000);
    const timeInterval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => { clearInterval(orderInterval); clearInterval(timeInterval); };
  }, [loadOrders, loadSettings]);

  useEffect(() => {
    if (settings?.sound_enabled !== undefined) setSoundEnabled(settings.sound_enabled);
  }, [settings]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  const preparingOrders = orders.filter(o => ['new', 'preparing'].includes(o.status));
  const readyOrders = orders.filter(o => o.status === 'ready');
  const maxOrders = settings?.max_orders_per_column || 8;
  const isLight = settings?.theme === 'light';

  const dayNames = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];
  const monthNames = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];

  return (
    <div ref={containerRef} className={`min-h-screen transition-colors duration-300 ${isLight ? 'bg-gray-50' : 'bg-[#0B1120]'}`}
      style={{ cursor: settings?.hide_cursor ? 'none' : 'default' }}>
      <audio ref={audioRef} preload="auto" src="data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVggoKIe2FMPG6DhYV8Z09CbX2ChHtnTEBtgYOEfGlSQm2Ag4R8aE9CbYCDhHxoUENugIOEfGhQQ26Ag4R8aFBEb4GDhH1pUERvgYOEfWlQRG+BgoR9aVBEb4GDhH1pUEVwgYKEfWlQRXCBgoR9aVBFcIGChH1pUEVwgYKEfWlQRXCBgoR9aVBFcIGChH1pUEVwgYKEfWlQRXCBgoR9aVBFcIGChH1pUEVwgYKEfWlQRXCBgoR9aVBFcA==" />
      {/* Header */}
      <header className={`flex items-center justify-between px-8 py-5 border-b ${isLight ? 'border-gray-200 bg-white' : 'border-white/5 bg-[#0F172A]'}`}>
        <div className="flex items-center gap-4">
          {settings?.show_logo && restaurant?.logo ? (
            <img src={restaurant.logo} alt="" className="w-14 h-14 rounded-2xl object-cover" />
          ) : (
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #FF5C35, #F59E0B)' }}>
              <UtensilsCrossed className="w-7 h-7 text-white" />
            </div>
          )}
          <div>
            <h1 className={`text-2xl font-black ${isLight ? 'text-gray-900' : 'text-white'}`}>{restaurant?.name || 'SWIFT POS'}</h1>
            <p className={`text-sm ${isLight ? 'text-gray-500' : 'text-[#64748B]'}`}>Buyurtma displeyi</p>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right">
            <div className={`text-3xl font-black tabular-nums ${isLight ? 'text-gray-900' : 'text-white'}`}>
              {currentTime.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </div>
            <div className={`text-sm ${isLight ? 'text-gray-500' : 'text-[#64748B]'}`}>
              {dayNames[currentTime.getDay()]}, {currentTime.getDate()} {monthNames[currentTime.getMonth()]} {currentTime.getFullYear()}
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setSoundEnabled(!soundEnabled)}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${soundEnabled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/5 text-[#64748B]'}`}>
              {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>
            <button onClick={toggleFullscreen}
              className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-[#94A3B8]">
              {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
            </button>
            <button onClick={() => setShowSettings(true)}
              className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-[#94A3B8]">
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex gap-6 p-6" style={{ height: 'calc(100vh - 100px)' }}>
        {/* Preparing Column */}
        <div className="flex-1 flex flex-col">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-4 h-4 rounded-full bg-amber-400 animate-pulse" />
            <h2 className={`text-xl font-black uppercase tracking-wider ${isLight ? 'text-gray-900' : 'text-white'}`}>
              Tayyorlanmoqda
            </h2>
            <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 text-sm font-bold">{preparingOrders.length}</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin">
            {preparingOrders.length === 0 ? (
              <div className={`flex items-center justify-center h-full rounded-2xl border-2 border-dashed ${isLight ? 'border-gray-200 text-gray-400' : 'border-white/10 text-slate-600'}`}>
                <div className="text-center">
                  <Clock className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-lg font-medium">Buyurtmalar yo'q</p>
                </div>
              </div>
            ) : preparingOrders.slice(0, maxOrders).map(order => (
              <OrderCard key={order.id} order={order} settings={settings} animation="animate-fade-in" />
            ))}
          </div>
        </div>

        {/* Ready Column */}
        <div className="flex-1 flex flex-col">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-4 h-4 rounded-full bg-emerald-400 animate-pulse" />
            <h2 className={`text-xl font-black uppercase tracking-wider ${isLight ? 'text-gray-900' : 'text-white'}`}>
              Tayyor
            </h2>
            <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-sm font-bold">{readyOrders.length}</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin">
            {readyOrders.length === 0 ? (
              <div className={`flex items-center justify-center h-full rounded-2xl border-2 border-dashed ${isLight ? 'border-gray-200 text-gray-400' : 'border-white/10 text-slate-600'}`}>
                <div className="text-center">
                  <Clock className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-lg font-medium">Tayyor buyurtmalar yo'q</p>
                </div>
              </div>
            ) : readyOrders.slice(0, maxOrders).map(order => (
              <OrderCard key={order.id} order={order} settings={settings} animation="animate-slide-in" />
            ))}
          </div>
        </div>
      </main>

      {/* Settings Modal */}
      {showSettings && (
        <DisplaySettings settings={settings} onClose={() => setShowSettings(false)} onSave={(s) => { setSettings(s); loadSettings(); }} />
      )}

      <style>{`
        @keyframes slideIn { from { opacity: 0; transform: translateX(40px) scale(0.95); } to { opacity: 1; transform: translateX(0) scale(1); } }
        .animate-slide-in { animation: slideIn 0.5s ease-out; }
        .scrollbar-thin::-webkit-scrollbar { width: 6px; }
        .scrollbar-thin::-webkit-scrollbar-track { background: transparent; }
        .scrollbar-thin::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 3px; }
      `}</style>
    </div>
  );
}