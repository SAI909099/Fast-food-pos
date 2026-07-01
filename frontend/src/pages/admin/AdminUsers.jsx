import { useState, useEffect } from 'react';
import api from '../../api';
import { Search, Power, PowerOff, Trash2, X, Edit2, UserPlus } from 'lucide-react';

const roleLabels = {
  superadmin: 'Super Admin',
  owner: 'Ega',
  admin: 'Admin',
  kassir: 'Kassir',
  oshxona: 'Oshxona xodimi',
  buxgalter: 'Buxgalter',
};

const roleColors = {
  superadmin: 'bg-amber-500/20 text-amber-400',
  owner: 'bg-rose-500/20 text-rose-400',
  admin: 'bg-blue-500/20 text-blue-400',
  kassir: 'bg-emerald-500/20 text-emerald-400',
  oshxona: 'bg-orange-500/20 text-orange-400',
  buxgalter: 'bg-purple-500/20 text-purple-400',
};

const emptyForm = {
  username: '',
  password: '',
  first_name: '',
  last_name: '',
  role: 'owner',
  restaurant_name: '',
  restaurant_phone: '',
  restaurant_address: '',
  restaurant_id: '',
  isNewRestaurant: true,
};

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [restaurantFilter, setRestaurantFilter] = useState('');
  const [editUser, setEditUser] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({...emptyForm});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchUsers = () => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (roleFilter) params.set('role', roleFilter);
    if (restaurantFilter) params.set('restaurant', restaurantFilter);
    api.get(`/super/users/?${params}`).then(res => {
      setUsers(res.data);
      setLoading(false);
    });
  };

  useEffect(() => {
    api.get('/super/restaurants/').then(res => setRestaurants(res.data));
  }, []);

  useEffect(() => { fetchUsers(); }, [search, roleFilter, restaurantFilter]);

  const toggleUser = async (id) => {
    await api.post(`/super/users/${id}/toggle/`);
    fetchUsers();
  };

  const deleteUser = async (id) => {
    if (!confirm("Foydalanuvchini o'chirishni xohlaysizmi?")) return;
    await api.delete(`/super/users/${id}/`);
    fetchUsers();
  };

  const saveUser = async () => {
    if (!editUser) return;
    await api.put(`/super/users/${editUser.id}/`, {
      first_name: editUser.first_name,
      last_name: editUser.last_name,
      role: editUser.role,
    });
    setEditUser(null);
    fetchUsers();
  };

  const createUser = async () => {
    setFormError('');
    if (!form.username || !form.password || !form.first_name || !form.last_name) {
      setFormError("Barcha maydonlarni to'ldiring");
      return;
    }
    if (form.role === 'owner' && form.isNewRestaurant && !form.restaurant_name) {
      setFormError("Restoran nomi kiritilishi shart");
      return;
    }
    if (form.role === 'owner' && !form.isNewRestaurant && !form.restaurant_id) {
      setFormError("Restoran tanlash kerak");
      return;
    }
    if (form.role !== 'owner' && !form.restaurant_id) {
      setFormError("Restoran tanlash kerak");
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/super/users/create/', form);
      setShowCreate(false);
      setForm({...emptyForm});
      fetchUsers();
    } catch (err) {
      setFormError(err.response?.data?.error || "Xatolik yuz berdi");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Foydalanuvchilar</h1>
          <p className="text-slate-400 text-sm mt-1">{users.length} ta foydalanuvchi</p>
        </div>
        <button onClick={() => { setForm({...emptyForm}); setFormError(''); setShowCreate(true); }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-white transition-all hover:scale-105"
          style={{ background: 'linear-gradient(135deg, #F59E0B, #E11D48)' }}>
          <UserPlus className="w-4 h-4" />
          Yangi foydalanuvchi
        </button>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Qidirish..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-amber-500/50" />
        </div>
        <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none"
          style={{ colorScheme: 'dark' }}>
          <option value="">Barcha rollar</option>
          {Object.entries(roleLabels).filter(([k]) => k !== 'superadmin').map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <select value={restaurantFilter} onChange={e => setRestaurantFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none"
          style={{ colorScheme: 'dark' }}>
          <option value="">Barcha restoranlar</option>
          {restaurants.map(r => (
            <option key={r.id} value={r.id}>{r.name}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div></div>
      ) : (
        <div className="rounded-2xl border border-white/5 overflow-hidden" style={{ background: '#1E293B' }}>
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Foydalanuvchi</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Login</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Rol</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Restoran</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Holat</th>
                <th className="text-right px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Amallar</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold text-white"
                        style={{ background: 'linear-gradient(135deg, #F59E0B, #E11D48)' }}>
                        {u.first_name?.[0]}{u.last_name?.[0]}
                      </div>
                      <p className="text-sm font-medium text-white">{u.first_name} {u.last_name}</p>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-300">{u.username}</td>
                  <td className="px-5 py-4">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${roleColors[u.role] || 'bg-slate-500/20 text-slate-400'}`}>
                      {roleLabels[u.role] || u.role}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-300">{u.restaurant_name || '-'}</td>
                  <td className="px-5 py-4">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${u.is_active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                      {u.is_active ? 'Faol' : 'Nofaol'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => setEditUser({...u})}
                        className="p-2 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-all">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => toggleUser(u.id)}
                        className={`p-2 rounded-lg transition-all ${u.is_active ? 'hover:bg-red-500/10 text-slate-400 hover:text-red-400' : 'hover:bg-emerald-500/10 text-slate-400 hover:text-emerald-400'}`}>
                        {u.is_active ? <PowerOff className="w-4 h-4" /> : <Power className="w-4 h-4" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr><td colSpan="6" className="px-5 py-10 text-center text-slate-500 text-sm">Foydalanuvchilar topilmadi</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Modal */}
      {editUser && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setEditUser(null)}>
          <div className="rounded-2xl border border-white/10 w-full max-w-md p-6 space-y-4" style={{ background: '#1E293B' }}
            onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Foydalanuvchini tahrirlash</h2>
              <button onClick={() => setEditUser(null)} className="p-2 rounded-lg hover:bg-white/10 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Ism</label>
                <input type="text" value={editUser.first_name} onChange={e => setEditUser({...editUser, first_name: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-500/50" />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Familiya</label>
                <input type="text" value={editUser.last_name} onChange={e => setEditUser({...editUser, last_name: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-500/50" />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Rol</label>
                <select value={editUser.role} onChange={e => setEditUser({...editUser, role: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none"
                  style={{ colorScheme: 'dark' }}>
                  {Object.entries(roleLabels).filter(([k]) => k !== 'superadmin').map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => setEditUser(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-400 hover:text-white transition-all">
                Bekor qilish
              </button>
              <button onClick={saveUser}
                className="px-4 py-2 rounded-xl text-sm font-medium text-white"
                style={{ background: 'linear-gradient(135deg, #F59E0B, #E11D48)' }}>
                Saqlash
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create User Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setShowCreate(false)}>
          <div className="rounded-2xl border border-white/10 w-full max-w-lg p-6 space-y-4" style={{ background: '#1E293B' }}
            onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Yangi foydalanuvchi qo'shish</h2>
              <button onClick={() => setShowCreate(false)} className="p-2 rounded-lg hover:bg-white/10 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-2.5 rounded-xl">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Ism *</label>
                <input type="text" value={form.first_name} onChange={e => setForm({...form, first_name: e.target.value})}
                  placeholder="Ism"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-amber-500/50" />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Familiya *</label>
                <input type="text" value={form.last_name} onChange={e => setForm({...form, last_name: e.target.value})}
                  placeholder="Familiya"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-amber-500/50" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Login *</label>
                <input type="text" value={form.username} onChange={e => setForm({...form, username: e.target.value})}
                  placeholder="username"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-amber-500/50" />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Parol *</label>
                <input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})}
                  placeholder="********"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-amber-500/50" />
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-400 mb-1 block">Rol *</label>
              <select value={form.role} onChange={e => setForm({...form, role: e.target.value, restaurant_name: '', restaurant_id: '', isNewRestaurant: true})}
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none"
                style={{ colorScheme: 'dark' }}>
                {Object.entries(roleLabels).filter(([k]) => k !== 'superadmin').map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>

            {form.role === 'owner' ? (
              <>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Restoran *</label>
                  <select value={form.restaurant_id || '__new__'} onChange={e => {
                    const val = e.target.value;
                    if (val === '__new__') {
                      setForm({...form, restaurant_id: '', restaurant_name: '', isNewRestaurant: true});
                    } else {
                      setForm({...form, restaurant_id: val, restaurant_name: '', isNewRestaurant: false});
                    }
                  }}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none"
                    style={{ colorScheme: 'dark' }}>
                    <option value="__new__">+ Yangi restoran yaratish</option>
                    {restaurants.map(r => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                </div>
                {form.isNewRestaurant && (
                  <>
                    <div>
                      <label className="text-xs text-slate-400 mb-1 block">Restoran nomi *</label>
                      <input type="text" value={form.restaurant_name} onChange={e => setForm({...form, restaurant_name: e.target.value})}
                        placeholder="Restoran nomi"
                        className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-amber-500/50" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-slate-400 mb-1 block">Telefon</label>
                        <input type="text" value={form.restaurant_phone} onChange={e => setForm({...form, restaurant_phone: e.target.value})}
                          placeholder="+998 XX XXX XX XX"
                          className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-amber-500/50" />
                      </div>
                      <div>
                        <label className="text-xs text-slate-400 mb-1 block">Manzil</label>
                        <input type="text" value={form.restaurant_address} onChange={e => setForm({...form, restaurant_address: e.target.value})}
                          placeholder="Manzil"
                          className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-amber-500/50" />
                      </div>
                    </div>
                  </>
                )}
              </>
            ) : (
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Restoran *</label>
                <select value={form.restaurant_id} onChange={e => setForm({...form, restaurant_id: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none"
                  style={{ colorScheme: 'dark' }}>
                  <option value="">Restoran tanlang</option>
                  {restaurants.map(r => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => setShowCreate(false)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-400 hover:text-white transition-all">
                Bekor qilish
              </button>
              <button onClick={createUser} disabled={submitting}
                className="px-5 py-2 rounded-xl text-sm font-medium text-white disabled:opacity-50 transition-all"
                style={{ background: 'linear-gradient(135deg, #F59E0B, #E11D48)' }}>
                {submitting ? 'Yaratilmoqda...' : 'Yaratish'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
