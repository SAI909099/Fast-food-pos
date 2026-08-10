import { useState, useEffect, useRef } from 'react';
import api from '../api';
import { Clock, CheckCircle, ChefHat, Store, Truck } from 'lucide-react';

const orderTypeConfig = {
  dine_in: { label: 'Buyurtma', icon: Store, color: '#FF5C35' },
  yandex: { label: 'Yandex', icon: Truck, color: '#FACC15' },
  uzum: { label: 'Uzum', icon: Truck, color: '#8B5CF6' },
  delivery: { label: 'Yetkazib berish', icon: Truck, color: '#10B981' },
};

function OrderBadge({ orderType, delivery_name, delivery_address, table_number }) {
  const config = orderTypeConfig[orderType] || orderTypeConfig.dine_in;
  const Icon = config.icon;
  return (
    <div className="space-y-1.5">
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold" style={{ background: `${config.color}20`, color: config.color }}>
        <Icon className="w-3 h-3" />
        {config.label}
      </div>
      {orderType !== 'dine_in' && (delivery_name || delivery_address) && (
        <div className="text-xs text-[#94A3B8] space-y-0.5">
          {delivery_name && <p>{delivery_name}</p>}
          {delivery_address && <p className="truncate max-w-[200px]">{delivery_address}</p>}
        </div>
      )}
      {orderType === 'dine_in' && table_number && (
        <p className="text-sm text-[#94A3B8]">Stol {table_number}</p>
      )}
    </div>
  );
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
    return <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-[#FF5C35] border-t-transparent rounded-full animate-spin"></div></div>;
  }

  return (
    <div className="h-[calc(100vh-3rem)] flex flex-col animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #FF5C35, #F59E0B)' }}>
            <ChefHat className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Oshxona TV</h1>
            <p className="text-[#94A3B8]">Buyurtmalar real vaqtda</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm text-[#94A3B8]">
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
              <div className="text-center py-10 text-[#64748B]">
                <Clock className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>Yangi buyurtmalar yo'q</p>
              </div>
            ) : preparing.map(order => (
              <div key={order.id} className="rounded-2xl p-5 border-2 border-amber-500/30 glow-pulse" style={{ background: '#222B3A' }}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white">#{order.daily_number}</h3>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-[#94A3B8]">{new Date(order.created_at).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>
                <OrderBadge orderType={order.order_type} delivery_name={order.delivery_name} delivery_address={order.delivery_address} table_number={order.table_number} />
                <div className="space-y-2 mb-4 mt-3">
                  {order.items?.map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.04]">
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
              <div className="text-center py-10 text-[#64748B]">
                <CheckCircle className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>Tayyor buyurtmalar yo'q</p>
              </div>
            ) : ready.map(order => (
              <div key={order.id} className="rounded-2xl p-5 border-2 border-emerald-500/30" style={{ background: '#222B3A' }}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white">#{order.daily_number}</h3>
                  </div>
                </div>
                <OrderBadge orderType={order.order_type} delivery_name={order.delivery_name} delivery_address={order.delivery_address} table_number={order.table_number} />
                <div className="space-y-2 mb-4 mt-3">
                  {order.items?.map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.04]">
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
