import { useState, useEffect, useRef } from 'react';
import api from '../api';

const STATUS_CONFIG = {
  preparing: {
    label: 'TAYYORLANMOQDA',
    color: '#F59E0B',
    bg: 'rgba(245, 158, 11, 0.1)',
    border: 'rgba(245, 158, 11, 0.4)',
    icon: '👨‍🍳',
  },
  ready: {
    label: 'TAYYOR',
    color: '#10B981',
    bg: 'rgba(16, 185, 129, 0.1)',
    border: 'rgba(16, 185, 129, 0.4)',
    icon: '✅',
  },
};

function formatTime(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });
}

function elapsedTime(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'hozir';
  if (mins < 60) return `${mins} daqiqa`;
  const hrs = Math.floor(mins / 60);
  return `${hrs} soat ${mins % 60} daqiqa`;
}

function OrderCard({ order, status }) {
  const cfg = STATUS_CONFIG[status];

  return (
    <div
      className="rounded-2xl p-5 border-2"
      style={{
        background: 'linear-gradient(135deg, #222B3A, #0F172A)',
        borderColor: cfg.border,
      }}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <span style={{ fontSize: '1.5rem' }}>{cfg.icon}</span>
            <h3 className="text-2xl font-extrabold text-white">#{order.daily_number}</h3>
          </div>
          {order.table_number && (
            <p className="text-base text-[#94A3B8] mt-1">Stol {order.table_number}</p>
          )}
        </div>
        <div className="text-right">
          <p className="text-lg font-bold" style={{ color: cfg.color }}>{formatTime(order.created_at)}</p>
          <p className="text-sm text-[#64748B]">{elapsedTime(order.created_at)}</p>
        </div>
      </div>
      <div className="space-y-2">
        {order.items?.map((item, i) => (
          <div
            key={i}
            className="flex items-center justify-between p-3 rounded-xl"
            style={{ background: 'rgba(255,255,255,0.05)' }}
          >
            <span className="text-white text-lg font-medium">{item.product_name}</span>
            <span
              className="text-xl font-extrabold"
              style={{ color: cfg.color }}
            >
              x{item.quantity}
            </span>
          </div>
        ))}
      </div>
      {order.note && (
        <p className="mt-3 text-sm text-amber-400 bg-amber-500/10 rounded-lg px-3 py-2">
          📝 {order.note}
        </p>
      )}
    </div>
  );
}

export default function TVDisplay() {
  const [orders, setOrders] = useState({ preparing: [], ready: [] });
  const [loading, setLoading] = useState(true);
  const [clock, setClock] = useState(new Date());
  const wsRef = useRef(null);
  const reconnectRef = useRef(null);

  const loadOrders = () => {
    Promise.all([
      api.get('/orders/', { params: { status: 'preparing' } }),
      api.get('/orders/', { params: { status: 'ready' } }),
    ]).then(([pRes, rRes]) => {
      setOrders({ preparing: pRes.data, ready: rRes.data });
      setLoading(false);
    });
  };

  useEffect(() => {
    loadOrders();
    connectWS();
    const pollInterval = setInterval(loadOrders, 10000);
    const clockInterval = setInterval(() => setClock(new Date()), 60000);
    return () => {
      clearInterval(pollInterval);
      clearInterval(clockInterval);
      if (wsRef.current) wsRef.current.close();
      if (reconnectRef.current) clearTimeout(reconnectRef.current);
    };
  }, []);

  const connectWS = () => {
    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/ws/kitchen/`);
      wsRef.current = ws;
      ws.onmessage = () => loadOrders();
      ws.onclose = () => {
        reconnectRef.current = setTimeout(connectWS, 3000);
      };
    } catch {
      reconnectRef.current = setTimeout(connectWS, 3000);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen" style={{ background: '#0F172A' }}>
        <div className="w-12 h-12 border-4 border-[#FF5C35] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div
      className="h-screen w-screen overflow-hidden flex flex-col"
      style={{ background: '#0F172A' }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-10 py-5"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}
      >
        <div className="flex items-center gap-4">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg"
            style={{ background: 'linear-gradient(135deg, #FF5C35, #F59E0B)' }}
          >
            <span className="text-2xl">🍔</span>
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">SWIFT POS</h1>
            <p className="text-base text-[#94A3B8]">Buyurtma holati monitori</p>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse"></div>
            <span className="text-base text-[#94A3B8]">Jonli</span>
          </div>
          <span className="text-2xl font-bold text-white">
            {clock.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>

      {/* Columns */}
      <div className="flex-1 grid grid-cols-2 gap-6 p-6 overflow-hidden">
        {Object.entries(STATUS_CONFIG).map(([statusKey, cfg]) => {
          const items = orders[statusKey] || [];
          return (
            <div key={statusKey} className="flex flex-col overflow-hidden">
              <div
                className="flex items-center gap-3 mb-4 px-4 py-3 rounded-xl"
                style={{ background: cfg.bg }}
              >
                <span style={{ fontSize: '1.5rem' }}>{cfg.icon}</span>
                <h2 className="text-xl font-extrabold" style={{ color: cfg.color }}>
                  {cfg.label}
                </h2>
                <span
                  className="ml-auto px-3 py-1 rounded-full text-sm font-bold"
                  style={{
                    background: cfg.color + '20',
                    color: cfg.color,
                  }}
                >
                  {items.length}
                </span>
              </div>
              <div className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-thin">
                {items.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-40 text-slate-600">
                    <span style={{ fontSize: '3rem' }}>📭</span>
                    <p className="text-lg mt-2">Buyurtma yo'q</p>
                  </div>
                ) : (
                  items.map(order => (
                    <OrderCard key={order.id} order={order} status={statusKey} />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
