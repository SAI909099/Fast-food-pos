import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { Search, XCircle, RotateCcw, AlertTriangle, Package, Clock, CheckCircle, X, ArrowLeft, Filter } from 'lucide-react';
import DarkSelect from '../components/DarkSelect';

function formatPrice(val) {
  return Number(val).toLocaleString('uz-UZ') + ' so\'m';
}

const statusColors = {
  new: 'bg-blue-500/20 text-blue-400',
  preparing: 'bg-amber-500/20 text-amber-400',
  ready: 'bg-emerald-500/20 text-emerald-400',
  completed: 'bg-slate-500/20 text-[#94A3B8]',
  cancelled: 'bg-red-500/20 text-red-400',
};

const statusLabels = {
  new: 'Yangi',
  preparing: 'Tayyorlanmoqda',
  ready: 'Tayyor',
  completed: 'Tugallangan',
  cancelled: 'Bekor qilingan',
};

const orderTypeLabels = {
  dine_in: 'Buyurtma',
  yandex: 'Yandex',
  uzum: 'Uzum',
  delivery: 'Yetkazib berish',
};

export default function CancelOrder() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [refunds, setRefunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [tab, setTab] = useState('orders');
  const [cancelModal, setCancelModal] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [refundAmount, setRefundAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchOrders = () => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (statusFilter) params.set('status', statusFilter);
    api.get(`/orders/?${params}`).then(res => {
      setOrders(res.data);
      setLoading(false);
    });
  };

  const fetchRefunds = () => {
    api.get('/orders/refunds/').then(res => {
      setRefunds(res.data);
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchOrders();
    fetchRefunds();
  }, [search, statusFilter]);

  const openCancelModal = (order) => {
    setCancelModal(order);
    setCancelReason('');
    setRefundAmount(String(order.total));
  };

  const handleCancel = async () => {
    if (!cancelModal) return;
    setSubmitting(true);
    try {
      await api.post(`/orders/${cancelModal.id}/cancel_order/`, {
        reason: cancelReason,
        refund_amount: Number(refundAmount),
      });
      setCancelModal(null);
      fetchOrders();
      fetchRefunds();
    } catch (err) {
      alert(err.response?.data?.error || 'Xatolik yuz berdi');
    } finally {
      setSubmitting(false);
    }
  };

  const activeOrders = orders.filter(o => o.status !== 'cancelled');

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => window.history.back()} className="p-2 rounded-xl bg-white/[0.04]/50 border border-white/[0.08]/50 text-slate-300 hover:text-white transition-all">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-white">Bekor qilish / Qaytarish</h1>
            <p className="text-[#94A3B8] text-sm mt-1">Buyurtmalarni bekor qilish va pulni qaytarish</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <button onClick={() => setTab('orders')}
          className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${tab === 'orders' ? 'bg-[#FF5C35]/20 text-[#FF5C35] border border-[#FF5C35]/30' : 'text-[#94A3B8] hover:text-white border border-transparent'}`}>
          Buyurtmalar
        </button>
        <button onClick={() => setTab('refunds')}
          className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${tab === 'refunds' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'text-[#94A3B8] hover:text-white border border-transparent'}`}>
          Qaytarishlar ({refunds.length})
        </button>
      </div>

      {/* Filters */}
      {tab === 'orders' && (
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Buyurtma qidirish..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-amber-500/50" />
          </div>
          <DarkSelect
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            placeholder="Barcha holatlar"
            options={[
              { value: 'new', label: 'Yangi' },
              { value: 'preparing', label: 'Tayyorlanmoqda' },
              { value: 'ready', label: 'Tayyor' },
              { value: 'completed', label: 'Tugallangan' },
              { value: 'cancelled', label: 'Bekor qilingan' },
            ]}
            style={{ minWidth: '180px' }}
          />
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div></div>
      ) : tab === 'orders' ? (
        /* Orders Table */
        <div className="rounded-2xl border border-white/5 overflow-hidden" style={{ background: '#222B3A' }}>
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Buyurtma</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Turi</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Buyurtmalar</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Summa</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Vaqt</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Holat</th>
                <th className="text-right px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Amallar</th>
              </tr>
            </thead>
            <tbody>
              {activeOrders.map((order) => (
                <tr key={order.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold text-white" style={{ background: 'linear-gradient(135deg, #FF5C35, #F59E0B)' }}>
                        #{order.daily_number}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">Buyurtma #{order.daily_number}</p>
                        {order.table_number && <p className="text-xs text-[#94A3B8]">Stol {order.table_number}</p>}
                        {order.delivery_name && <p className="text-xs text-[#94A3B8]">{order.delivery_name}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-white/5 text-slate-300">
                      {orderTypeLabels[order.order_type] || 'Buyurtma'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="text-sm text-slate-300">
                      {order.items?.slice(0, 2).map((item, i) => (
                        <p key={i}>{item.product_name} x{item.quantity}</p>
                      ))}
                      {order.items?.length > 2 && <p className="text-[#64748B]">+{order.items.length - 2} ta</p>}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-sm font-semibold" style={{ color: '#F59E0B' }}>{formatPrice(order.total)}</span>
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-sm text-slate-300">{new Date(order.created_at).toLocaleDateString('uz-UZ')}</p>
                    <p className="text-xs text-[#64748B]">{new Date(order.created_at).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })}</p>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColors[order.status] || 'bg-slate-500/20 text-[#94A3B8]'}`}>
                      {statusLabels[order.status] || order.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end">
                      {order.status !== 'cancelled' && (
                        <button onClick={() => openCancelModal(order)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-400 hover:bg-red-500/10 border border-red-500/20 transition-all">
                          <XCircle className="w-3.5 h-3.5" />
                          Bekor qilish
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {activeOrders.length === 0 && (
                <tr><td colSpan="7" className="px-5 py-10 text-center text-[#64748B] text-sm">Buyurtmalar topilmadi</td></tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        /* Refunds Table */
        <div className="rounded-2xl border border-white/5 overflow-hidden" style={{ background: '#222B3A' }}>
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">ID</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Buyurtma</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Qaytarilgan summa</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Sabab</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Sana</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Amalga oshirgan</th>
              </tr>
            </thead>
            <tbody>
              {refunds.map((refund) => (
                <tr key={refund.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-5 py-4">
                    <span className="text-sm font-medium text-white">#{refund.id}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-sm text-slate-300">Buyurtma #{refund.order_id}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-sm font-semibold text-red-400">-{formatPrice(refund.refund_amount)}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-sm text-slate-300">{refund.reason || '-'}</span>
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-sm text-slate-300">{new Date(refund.created_at).toLocaleDateString('uz-UZ')}</p>
                    <p className="text-xs text-[#64748B]">{new Date(refund.created_at).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })}</p>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-sm text-slate-300">{refund.created_by_name || '-'}</span>
                  </td>
                </tr>
              ))}
              {refunds.length === 0 && (
                <tr><td colSpan="6" className="px-5 py-10 text-center text-[#64748B] text-sm">Qaytarishlar yo'q</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Cancel Modal */}
      {cancelModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setCancelModal(null)}>
          <div className="rounded-2xl border border-white/10 w-full max-w-md p-6 space-y-5" style={{ background: '#222B3A' }}
            onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                </div>
                <h2 className="text-lg font-bold text-white">Buyurtmani bekor qilish</h2>
              </div>
              <button onClick={() => setCancelModal(null)} className="p-2 rounded-lg hover:bg-white/10 text-[#94A3B8]">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Order Info */}
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-[#94A3B8]">Buyurtma ID:</span>
                <span className="text-white font-medium">#{cancelModal.id}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#94A3B8]">Buyurtmalar:</span>
                <span className="text-white">{cancelModal.items?.map(i => `${i.product_name} x${i.quantity}`).join(', ')}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#94A3B8]">Jami summa:</span>
                <span className="font-semibold" style={{ color: '#F59E0B' }}>{formatPrice(cancelModal.total)}</span>
              </div>
            </div>

            {/* Refund Amount */}
            <div>
              <label className="text-xs text-[#94A3B8] mb-1.5 block">Qaytariladigan summa</label>
              <input type="number" value={refundAmount} onChange={e => setRefundAmount(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-500/50"
                placeholder="Summa" />
              <p className="text-xs text-[#64748B] mt-1">Maksimal: {formatPrice(cancelModal.total)}</p>
            </div>

            {/* Reason */}
            <div>
              <label className="text-xs text-[#94A3B8] mb-1.5 block">Bekor qilish sababi</label>
              <textarea value={cancelReason} onChange={e => setCancelReason(e.target.value)}
                rows={3}
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-amber-500/50 resize-none"
                placeholder="Sababini yozing (ixtiyoriy)" />
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => setCancelModal(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-[#94A3B8] hover:text-white transition-all">
                Bekor qilish
              </button>
              <button onClick={handleCancel} disabled={submitting}
                className="px-5 py-2 rounded-xl text-sm font-medium text-white bg-red-500 hover:bg-red-600 disabled:opacity-50 transition-all flex items-center gap-2">
                {submitting ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <RotateCcw className="w-4 h-4" />
                )}
                {submitting ? 'Qaytarilmoqda...' : 'Pulni qaytarish'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
