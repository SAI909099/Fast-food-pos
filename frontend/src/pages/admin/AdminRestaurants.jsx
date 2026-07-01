import { useState, useEffect } from 'react';
import api from '../../api';
import {
  Search, Plus, Power, PowerOff, Trash2, Eye, X, Edit2
} from 'lucide-react';

export default function AdminRestaurants() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [newRestaurant, setNewRestaurant] = useState({ name: '', phone: '', address: '' });

  const fetchRestaurants = () => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (filter) params.set('active', filter);
    api.get(`/super/restaurants/?${params}`).then(res => {
      setRestaurants(res.data);
      setLoading(false);
    });
  };

  useEffect(() => { fetchRestaurants(); }, [search, filter]);

  const toggleRestaurant = async (id) => {
    await api.post(`/super/restaurants/${id}/toggle/`);
    fetchRestaurants();
    if (selectedRestaurant?.id === id) {
      const res = await api.get(`/super/restaurants/${id}/`);
      setSelectedRestaurant(res.data);
    }
  };

  const viewRestaurant = async (id) => {
    const res = await api.get(`/super/restaurants/${id}/`);
    setSelectedRestaurant(res.data);
    setShowDetail(true);
  };

  const deleteRestaurant = async (id) => {
    if (!confirm("Restoranni o'chirishni xohlaysizmi?")) return;
    await api.delete(`/super/restaurants/${id}/`);
    setShowDetail(false);
    fetchRestaurants();
  };

  const addRestaurant = async () => {
    if (!newRestaurant.name) return;
    await api.post('/super/restaurants/', newRestaurant);
    setShowAdd(false);
    setNewRestaurant({ name: '', phone: '', address: '' });
    fetchRestaurants();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Restoranlar</h1>
          <p className="text-slate-400 text-sm mt-1">{restaurants.length} ta restoran</p>
        </div>
        <button onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-white transition-all"
          style={{ background: 'linear-gradient(135deg, #F59E0B, #E11D48)' }}>
          <Plus className="w-4 h-4" /> Yangi restoran
        </button>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Qidirish..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-amber-500/50" />
        </div>
        <select value={filter} onChange={e => setFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none"
          style={{ colorScheme: 'dark' }}>
          <option value="">Hammasi</option>
          <option value="true">Faol</option>
          <option value="false">Nofaol</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div></div>
      ) : (
        <div className="rounded-2xl border border-white/5 overflow-hidden" style={{ background: '#1E293B' }}>
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Restoran</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Telefon</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Holat</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Obuna</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Xodimlar</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Daromad</th>
                <th className="text-right px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Amallar</th>
              </tr>
            </thead>
            <tbody>
              {restaurants.map((r) => (
                <tr key={r.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {r.logo ? (
                        <img src={r.logo} alt="" className="w-10 h-10 rounded-xl object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white"
                          style={{ background: 'linear-gradient(135deg, #F59E0B, #E11D48)' }}>
                          {r.name[0]}
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-semibold text-white">{r.name}</p>
                        <p className="text-xs text-slate-500">{r.address || 'Manzil kiritilmagan'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-300">{r.phone || '-'}</td>
                  <td className="px-5 py-4">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${r.is_active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                      {r.is_active ? 'Faol' : 'Nofaol'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-300">
                    {r.subscription_expires || 'Belgilanmagan'}
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-300">{r.users_count}</td>
                  <td className="px-5 py-4 text-sm font-medium text-white">
                    {Number(r.revenue).toLocaleString('uz-UZ')} so'm
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => viewRestaurant(r.id)}
                        className="p-2 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-all">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button onClick={() => toggleRestaurant(r.id)}
                        className={`p-2 rounded-lg transition-all ${r.is_active ? 'hover:bg-red-500/10 text-slate-400 hover:text-red-400' : 'hover:bg-emerald-500/10 text-slate-400 hover:text-emerald-400'}`}>
                        {r.is_active ? <PowerOff className="w-4 h-4" /> : <Power className="w-4 h-4" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail Modal */}
      {showDetail && selectedRestaurant && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setShowDetail(false)}>
          <div className="rounded-2xl border border-white/10 w-full max-w-lg p-6 space-y-4" style={{ background: '#1E293B' }}
            onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Restoran ma'lumotlari</h2>
              <button onClick={() => setShowDetail(false)} className="p-2 rounded-lg hover:bg-white/10 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between p-3 rounded-xl bg-white/5">
                <span className="text-sm text-slate-400">Nomi</span>
                <span className="text-sm font-medium text-white">{selectedRestaurant.name}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-white/5">
                <span className="text-sm text-slate-400">Telefon</span>
                <span className="text-sm font-medium text-white">{selectedRestaurant.phone || '-'}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-white/5">
                <span className="text-sm text-slate-400">Manzil</span>
                <span className="text-sm font-medium text-white">{selectedRestaurant.address || '-'}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-white/5">
                <span className="text-sm text-slate-400">Holat</span>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${selectedRestaurant.is_active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                  {selectedRestaurant.is_active ? 'Faol' : 'Nofaol'}
                </span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-white/5">
                <span className="text-sm text-slate-400">Xodimlar soni</span>
                <span className="text-sm font-medium text-white">{selectedRestaurant.users_count}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-white/5">
                <span className="text-sm text-slate-400">Buyurtmalar</span>
                <span className="text-sm font-medium text-white">{selectedRestaurant.orders_count}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-white/5">
                <span className="text-sm text-slate-400">Jami daromad</span>
                <span className="text-sm font-semibold text-amber-400">{Number(selectedRestaurant.revenue).toLocaleString('uz-UZ')} so'm</span>
              </div>
              {selectedRestaurant.users?.length > 0 && (
                <div className="p-3 rounded-xl bg-white/5">
                  <p className="text-sm text-slate-400 mb-2">Xodimlar</p>
                  <div className="space-y-2">
                    {selectedRestaurant.users.map(u => (
                      <div key={u.id} className="flex items-center justify-between">
                        <span className="text-sm text-white">{u.first_name} {u.last_name}</span>
                        <span className="text-xs text-slate-500">{u.role}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => toggleRestaurant(selectedRestaurant.id)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 transition-all">
                {selectedRestaurant.is_active ? "To'xtatish" : "Faollashtirish"}
              </button>
              <button onClick={() => deleteRestaurant(selectedRestaurant.id)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-white bg-red-600 hover:bg-red-700 transition-all">
                O'chirish
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setShowAdd(false)}>
          <div className="rounded-2xl border border-white/10 w-full max-w-md p-6 space-y-4" style={{ background: '#1E293B' }}
            onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Yangi restoran</h2>
              <button onClick={() => setShowAdd(false)} className="p-2 rounded-lg hover:bg-white/10 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <input type="text" value={newRestaurant.name} onChange={e => setNewRestaurant({...newRestaurant, name: e.target.value})}
                placeholder="Restoran nomi"
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-amber-500/50" />
              <input type="text" value={newRestaurant.phone} onChange={e => setNewRestaurant({...newRestaurant, phone: e.target.value})}
                placeholder="Telefon"
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-amber-500/50" />
              <input type="text" value={newRestaurant.address} onChange={e => setNewRestaurant({...newRestaurant, address: e.target.value})}
                placeholder="Manzil"
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-amber-500/50" />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => setShowAdd(false)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-400 hover:text-white transition-all">
                Bekor qilish
              </button>
              <button onClick={addRestaurant}
                className="px-4 py-2 rounded-xl text-sm font-medium text-white"
                style={{ background: 'linear-gradient(135deg, #F59E0B, #E11D48)' }}>
                Qo'shish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
