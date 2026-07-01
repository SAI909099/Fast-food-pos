import { useState, useEffect, useRef } from 'react';
import api from '../api';
import { Clock, CheckCircle, ChefHat, Volume2 } from 'lucide-react';

function formatPrice(val) {
  return Number(val).toLocaleString('uz-UZ') + ' so\'m';
}

export default function KitchenTV() {
  const [preparing, setPreparing] = useState([]);
  const [ready, setReady] = useState([]);
  const [loading, setLoading] = useState(true);
  const wsRef = useRef(null);
  const reconnectRef = useRef(null);

  const loadOrders = () => {
    Promise.all([
      api.get('/orders/', { params: { status: 'new' } }),
      api.get('/orders/', { params: { status: 'preparing' } }),
      api.get('/orders/', { params: { status: 'ready' } }),
    ]).then(([nRes, pRes, rRes]) => {
      setPreparing([...nRes.data, ...pRes.data]);
      setReady(rRes.data);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadOrders();
    connectWS();
    const interval = setInterval(loadOrders, 10000);
    return () => {
      clearInterval(interval);
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  const connectWS = () => {
    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/ws/kitchen/`);
      wsRef.current = ws;

      ws.onmessage = (e) => {
        const data = JSON.parse(e.data);
        if (data.type === 'order_update') {
          loadOrders();
        }
      };

      ws.onclose = () => {
        reconnectRef.current = setTimeout(connectWS, 3000);
      };
    } catch (err) {
      reconnectRef.current = setTimeout(connectWS, 3000);
    }
  };

  const markReady = (orderId) => {
    api.post(`/orders/${orderId}/update_status/`, { status: 'ready' }).then(() => loadOrders());
  };

  const markCompleted = (orderId) => {
    api.post(`/orders/${orderId}/update_status/`, { status: 'completed' }).then(() => loadOrders());
  };

  if (loading) {
    return <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-rose-500 border-t-transparent rounded-full animate-spin"></div></div>;
  }

  return (
    <div className="h-[calc(100vh-3rem)] flex flex-col animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #E11D48, #F59E0B)' }}>
            <ChefHat className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Oshxona TV</h1>
            <p className="text-slate-400">Buyurtmalar real vaqtda</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
          Ulashilmoqda
        </div>
      </div>

      <div className="flex-1 grid grid-cols-2 gap-6 overflow-hidden">
        <div className="flex flex-col overflow-hidden">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-semibold text-amber-400">TAYYORLANMOQDA</h2>
            <span className="ml-auto px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/20 text-amber-400">{preparing.length}</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            {preparing.length === 0 ? (
              <div className="text-center py-10 text-slate-500">
                <Clock className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>Yangi buyurtmalar yo'q</p>
              </div>
            ) : preparing.map(order => (
              <div key={order.id} className="rounded-2xl p-5 border-2 border-amber-500/30 glow-pulse" style={{ background: '#1E293B' }}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white">Buyurtma #{order.id}</h3>
                    {order.table_number && (
                      <p className="text-sm text-slate-400 mt-1">Stol {order.table_number}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-slate-400">{new Date(order.created_at).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>
                <div className="space-y-2 mb-4">
                  {order.items?.map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50">
                      <span className="text-white font-medium">{item.product_name}</span>
                      <span className="text-amber-400 font-bold">x{item.quantity}</span>
                    </div>
                  ))}
                </div>
                <button onClick={() => markReady(order.id)}
                  className="w-full py-3 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity"
                  style={{ background: 'linear-gradient(135deg, #F59E0B, #D97706)' }}>
                  <CheckCircle className="w-5 h-5 inline mr-2" /> Tayyor
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col overflow-hidden">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-semibold text-emerald-400">TAYYOR</h2>
            <span className="ml-auto px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/20 text-emerald-400">{ready.length}</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            {ready.length === 0 ? (
              <div className="text-center py-10 text-slate-500">
                <CheckCircle className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>Tayyor buyurtmalar yo'q</p>
              </div>
            ) : ready.map(order => (
              <div key={order.id} className="rounded-2xl p-5 border-2 border-emerald-500/30" style={{ background: '#1E293B' }}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white">Buyurtma #{order.id}</h3>
                    {order.table_number && (
                      <p className="text-sm text-slate-400 mt-1">Stol {order.table_number}</p>
                    )}
                  </div>
                </div>
                <div className="space-y-2 mb-4">
                  {order.items?.map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50">
                      <span className="text-white font-medium">{item.product_name}</span>
                      <span className="text-emerald-400 font-bold">x{item.quantity}</span>
                    </div>
                  ))}
                </div>
                <button onClick={() => markCompleted(order.id)}
                  className="w-full py-3 rounded-xl text-sm font-semibold text-white border border-emerald-500/50 hover:bg-emerald-500/10 transition-all">
                  Berildi
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
