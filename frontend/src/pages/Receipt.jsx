import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import api from '../api';
import { Printer, ArrowLeft, CheckCircle } from 'lucide-react';

function formatPrice(val) {
  return Number(val).toLocaleString('uz-UZ') + " so'm";
}

export default function Receipt() {
  const { orderId } = useParams();
  const { restaurant } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const receiptRef = useRef();

  useEffect(() => {
    if (orderId) {
      api.get(`/orders/${orderId}/`).then(r => { setOrder(r.data); setLoading(false); });
    } else {
      setLoading(false);
    }
  }, [orderId]);

  const handlePrint = () => {
    const content = receiptRef.current;
    if (!content) return;
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html><head><title>Chek</title>
      <style>
        body { font-family: monospace; padding: 20px; max-width: 300px; margin: 0 auto; }
        .center { text-align: center; }
        .bold { font-weight: bold; }
        .line { border-top: 1px dashed #000; margin: 10px 0; }
        .item { display: flex; justify-content: space-between; margin: 5px 0; }
        .total { font-size: 18px; font-weight: bold; border-top: 2px solid #000; padding-top: 10px; margin-top: 10px; }
        img { max-width: 80px; max-height: 80px; }
      </style></head><body>
      ${content.innerHTML}
      </body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  if (loading) return <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-rose-500 border-t-transparent rounded-full animate-spin"></div></div>;

  if (!order) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <CheckCircle className="w-16 h-16 mx-auto mb-4 text-slate-600" />
        <h2 className="text-xl font-semibold text-white mb-2">Buyurtma topilmadi</h2>
        <p className="text-slate-400">Buyurtma ID kiriting</p>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <button onClick={() => window.history.back()} className="p-2 rounded-xl bg-slate-800/50 border border-slate-700/50 text-slate-300 hover:text-white transition-all">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-white">Chek</h1>
          <p className="text-slate-400 mt-1">Buyurtma #{order.id}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-700/50 overflow-hidden" style={{ background: '#1E293B' }}>
        <div ref={receiptRef} className="p-6 bg-white text-black">
          <div className="center">
            {restaurant?.logo && (
              <img src={restaurant.logo} alt={restaurant.name} style={{ maxWidth: '80px', maxHeight: '80px', margin: '0 auto 10px' }} />
            )}
            <h1 className="bold" style={{ fontSize: '24px' }}>{restaurant?.name || 'FAST FOOD'}</h1>
            {restaurant?.address && <p style={{ fontSize: '11px', color: '#666' }}>{restaurant.address}</p>}
            {restaurant?.phone && <p style={{ fontSize: '11px', color: '#666' }}>{restaurant.phone}</p>}
          </div>

          <div className="line"></div>

          <div className="center">
            <p className="bold" style={{ fontSize: '16px' }}>Buyurtma #{order.id}</p>
            {order.table_number && <p>Stol #{order.table_number}</p>}
            <p style={{ fontSize: '12px', color: '#666' }}>
              {new Date(order.created_at).toLocaleString('uz-UZ')}
            </p>
          </div>

          <div className="line"></div>

          <div>
            <p className="bold" style={{ marginBottom: '8px' }}>Mahsulotlar:</p>
            {order.items?.map((item, i) => (
              <div key={i} className="item">
                <span>{item.product_name} x{item.quantity}</span>
                <span className="bold">{formatPrice(item.price)}</span>
              </div>
            ))}
          </div>

          <div className="line"></div>

          <div className="total">
            <div className="item">
              <span className="bold">JAMI:</span>
              <span className="bold">{formatPrice(order.total)}</span>
            </div>
          </div>

          <div className="line"></div>

          <div className="center" style={{ fontSize: '11px', color: '#999', marginTop: '15px' }}>
            <p>{restaurant?.receipt_footer || 'Tashrifingiz uchun rahmat!'}</p>
          </div>
        </div>

        <div className="p-4 border-t border-slate-700/50">
          <button onClick={handlePrint}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity"
            style={{ background: 'linear-gradient(135deg, #E11D48, #BE123C)' }}>
            <Printer className="w-5 h-5" /> Chop etish
          </button>
        </div>
      </div>

      <div className="rounded-2xl p-4 border border-slate-700/50" style={{ background: '#1E293B' }}>
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-400">Holat:</span>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
            order.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' :
            order.status === 'preparing' ? 'bg-amber-500/20 text-amber-400' :
            order.status === 'ready' ? 'bg-blue-500/20 text-blue-400' :
            'bg-slate-500/20 text-slate-400'
          }`}>{order.status_display}</span>
        </div>
      </div>
    </div>
  );
}
