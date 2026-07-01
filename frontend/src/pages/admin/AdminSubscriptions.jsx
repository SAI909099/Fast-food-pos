import { useState, useEffect } from 'react';
import api from '../../api';
import { CreditCard, Edit2, X, Calendar, Users, Package, MessageSquare } from 'lucide-react';

export default function AdminSubscriptions() {
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editSub, setEditSub] = useState(null);

  const fetchSubs = () => {
    api.get('/super/subscriptions/').then(res => {
      setSubs(res.data);
      setLoading(false);
    });
  };

  useEffect(() => { fetchSubs(); }, []);

  const saveSub = async () => {
    if (!editSub) return;
    await api.put('/super/subscriptions/', {
      id: editSub.id,
      subscription_expires: editSub.subscription_expires || null,
      max_users: editSub.max_users,
      max_products: editSub.max_products,
      grace_message: editSub.grace_message,
      readonly_message: editSub.readonly_message,
      blocked_message: editSub.blocked_message,
      payment_info: editSub.payment_info,
    });
    setEditSub(null);
    fetchSubs();
  };

  const statusConfig = {
    active: { label: 'Faol', color: 'bg-emerald-500/20 text-emerald-400' },
    inactive: { label: 'Nofaol', color: 'bg-red-500/20 text-red-400' },
    expired: { label: 'Muddati tugagan', color: 'bg-amber-500/20 text-amber-400' },
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Obunalar</h1>
        <p className="text-slate-400 text-sm mt-1">Restoran obunalarini boshqarish</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div></div>
      ) : (
        <div className="rounded-2xl border border-white/5 overflow-hidden" style={{ background: '#1E293B' }}>
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Restoran</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Holat</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Obuna muddati</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Max xodimlar</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Max mahsulotlar</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Xabarlar</th>
                <th className="text-right px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Amallar</th>
              </tr>
            </thead>
            <tbody>
              {subs.map((s) => (
                <tr key={s.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold text-white"
                        style={{ background: 'linear-gradient(135deg, #F59E0B, #E11D48)' }}>
                        {s.name[0]}
                      </div>
                      <span className="text-sm font-medium text-white">{s.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusConfig[s.status]?.color || 'bg-slate-500/20 text-slate-400'}`}>
                      {statusConfig[s.status]?.label || s.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-300">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-500" />
                      {s.subscription_expires || 'Belgilanmagan'}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <Users className="w-4 h-4 text-slate-500" />
                      {s.max_users}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <Package className="w-4 h-4 text-slate-500" />
                      {s.max_products}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <MessageSquare className="w-4 h-4 text-slate-500" />
                      <span className="truncate max-w-[120px]">{s.payment_info || 'Belgilanmagan'}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end">
                      <button onClick={() => setEditSub({...s})}
                        className="p-2 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-all">
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Modal */}
      {editSub && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setEditSub(null)}>
          <div className="rounded-2xl border border-white/10 w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto" style={{ background: '#1E293B' }}
            onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Obunani tahrirlash - {editSub.name}</h2>
              <button onClick={() => setEditSub(null)} className="p-2 rounded-lg hover:bg-white/10 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Obuna muddati</label>
                <input type="date" value={editSub.subscription_expires ? editSub.subscription_expires.split('.').reverse().join('-') : ''}
                  onChange={e => {
                    const d = e.target.value;
                    if (d) {
                      const parts = d.split('-');
                      setEditSub({...editSub, subscription_expires: `${parts[2]}.${parts[1]}.${parts[0]}`});
                    } else {
                      setEditSub({...editSub, subscription_expires: null});
                    }
                  }}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-500/50" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Max xodimlar soni</label>
                  <input type="number" value={editSub.max_users} onChange={e => setEditSub({...editSub, max_users: parseInt(e.target.value) || 0})}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-500/50" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Max mahsulotlar soni</label>
                  <input type="number" value={editSub.max_products} onChange={e => setEditSub({...editSub, max_products: parseInt(e.target.value) || 0})}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-500/50" />
                </div>
              </div>

              <div className="border-t border-white/10 pt-4">
                <p className="text-sm font-semibold text-amber-400 mb-3">Xabar matnlari</p>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-slate-400 mb-1 block">Ogohlantirish xabari (3 kun)</label>
                    <textarea value={editSub.grace_message || ''} onChange={e => setEditSub({...editSub, grace_message: e.target.value})}
                      rows={2}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-500/50 resize-none"
                      placeholder="Obuna muddati tugash arafasida..." />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 mb-1 block">Faqat o'qish xabari (4-7 kun)</label>
                    <textarea value={editSub.readonly_message || ''} onChange={e => setEditSub({...editSub, readonly_message: e.target.value})}
                      rows={2}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-500/50 resize-none"
                      placeholder="Obuna muddati tugagan..." />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 mb-1 block">Bloklangan xabari (8+ kun)</label>
                    <textarea value={editSub.blocked_message || ''} onChange={e => setEditSub({...editSub, blocked_message: e.target.value})}
                      rows={2}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-500/50 resize-none"
                      placeholder="Tizim bloklangan..." />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 mb-1 block">To'lov ma'lumotlari (karta raqam, telefon va boshqalar)</label>
                    <textarea value={editSub.payment_info || ''} onChange={e => setEditSub({...editSub, payment_info: e.target.value})}
                      rows={2}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-500/50 resize-none"
                      placeholder="To'lov uchun: Card 8600 1234 5678 9012" />
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => setEditSub(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-400 hover:text-white transition-all">
                Bekor qilish
              </button>
              <button onClick={saveSub}
                className="px-4 py-2 rounded-xl text-sm font-medium text-white"
                style={{ background: 'linear-gradient(135deg, #F59E0B, #E11D48)' }}>
                Saqlash
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
