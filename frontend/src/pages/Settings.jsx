import { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import api from '../api';
import {
  Store, ReceiptText, Users, Shield, Settings as SettingsIcon,
  Plus, Edit2, Trash2, X, Save, Check
} from 'lucide-react';

const ROLE_LABELS = {
  owner: 'Ega',
  admin: 'Admin',
  kassir: 'Kassir',
  oshxona: 'Oshxona xodimi',
  buxgalter: 'Buxgalter',
};

const ROLE_COLORS = {
  owner: { bg: 'bg-rose-500/15', text: 'text-rose-400' },
  admin: { bg: 'bg-rose-500/15', text: 'text-rose-400' },
  kassir: { bg: 'bg-amber-500/15', text: 'text-amber-400' },
  oshxona: { bg: 'bg-emerald-500/15', text: 'text-emerald-400' },
  buxgalter: { bg: 'bg-blue-500/15', text: 'text-blue-400' },
};

const PERMISSIONS = [
  {
    role: 'Admin / Ega',
    color: '#E11D48',
    access: ['Bosh sahifa', 'Mahsulotlar', 'Stollar', 'Buyurtmalar', 'Oshxona TV', 'Buxgalteriya', 'Hisobotlar', 'Sozlamalar'],
  },
  {
    role: 'Kassir',
    color: '#F59E0B',
    access: ['Bosh sahifa', 'Buyurtmalar', 'Stollar'],
  },
  {
    role: 'Oshxona xodimi',
    color: '#10B981',
    access: ['Oshxona TV'],
  },
  {
    role: 'Buxgalter',
    color: '#3B82F6',
    access: ['Bosh sahifa', 'Buxgalteriya', 'Hisobotlar'],
  },
];

export default function Settings() {
  const { restaurant, updateRestaurant, isReadOnly } = useAuth();
  const [restaurantForm, setRestaurantForm] = useState({
    name: '',
    phone: '',
    address: '',
    receipt_header: '',
    receipt_footer: '',
  });
  const [users, setUsers] = useState([]);
  const [showUserModal, setShowUserModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [userForm, setUserForm] = useState({ username: '', first_name: '', last_name: '', role: 'kassir', password: '' });
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (restaurant) {
      api.get('/restaurants/me/').then(r => {
        setRestaurantForm({
          name: r.data.name || '',
          phone: r.data.phone || '',
          address: r.data.address || '',
          receipt_header: r.data.receipt_header || '',
          receipt_footer: r.data.receipt_footer || '',
        });
        setLoading(false);
      }).catch(() => setLoading(false));
    }
  }, [restaurant]);

  const handleSaveRestaurant = () => {
    api.put('/restaurants/me/', restaurantForm).then(r => {
      updateRestaurant(r.data);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    });
  };

  const openAddUser = () => {
    setEditUser(null);
    setUserForm({ username: '', first_name: '', last_name: '', role: 'kassir', password: '' });
    setShowUserModal(true);
  };

  const openEditUser = (u) => {
    setEditUser(u);
    setUserForm({ username: u.username, first_name: u.first_name, last_name: u.last_name, role: u.role, password: '' });
    setShowUserModal(true);
  };

  const handleSaveUser = (e) => {
    e.preventDefault();
    if (editUser) {
      api.put(`/users/${editUser.id}/`, { first_name: userForm.first_name, last_name: userForm.last_name, role: userForm.role })
        .then(() => { setShowUserModal(false); loadUsers(); });
    } else {
      api.post('/users/', { ...userForm, restaurant: restaurant.id })
        .then(() => { setShowUserModal(false); loadUsers(); });
    }
  };

  const handleDeleteUser = (id) => {
    if (confirm("Xodimni o'chirishni xohlaysizmi?")) {
      api.delete(`/users/${id}/`).then(() => loadUsers());
    }
  };

  const loadUsers = () => {
    api.get('/users/').then(r => setUsers(r.data));
  };

  useEffect(() => { loadUsers(); }, []);

  if (loading) {
    return <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-rose-500 border-t-transparent rounded-full animate-spin"></div></div>;
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Sozlamalar</h1>
          <p className="text-slate-400 mt-1">Tizim konfiguratsiyasi</p>
        </div>
        {isReadOnly ? (
          <div className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-slate-400 bg-slate-700/50 border border-slate-600">
            <Save className="w-5 h-5" /> Obuna yangilang
          </div>
        ) : (
          <button onClick={handleSaveRestaurant}
            className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity"
            style={{ background: saved ? '#10B981' : 'linear-gradient(135deg, #E11D48, #BE123C)' }}>
            {saved ? <><Check className="w-5 h-5" /> Saqlandi</> : <><Save className="w-5 h-5" /> Saqlash</>}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Restaurant Info */}
        <div className="rounded-2xl border border-white/5 overflow-hidden" style={{ background: '#1E293B' }}>
          <div className="px-6 py-5 border-b border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-rose-500/10">
                <Store className="w-5 h-5 text-rose-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Restoran ma'lumotlari</h3>
                <p className="text-xs text-slate-500">Asosiy ma'lumotlar</p>
              </div>
            </div>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Restoran nomi</label>
              <input type="text" value={restaurantForm.name} onChange={e => setRestaurantForm({...restaurantForm, name: e.target.value})}
                disabled={isReadOnly}
                className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-rose-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Telefon</label>
              <input type="text" value={restaurantForm.phone} onChange={e => setRestaurantForm({...restaurantForm, phone: e.target.value})}
                disabled={isReadOnly}
                className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-rose-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Manzil</label>
              <input type="text" value={restaurantForm.address} onChange={e => setRestaurantForm({...restaurantForm, address: e.target.value})}
                disabled={isReadOnly}
                className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-rose-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Logo</label>
              <div className="flex items-center gap-4">
                {restaurant?.logo ? (
                  <img src={restaurant.logo} alt="Logo" className="w-16 h-16 rounded-xl object-cover" />
                ) : (
                  <div className="w-16 h-16 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #E11D48, #F59E0B)' }}>
                    <span className="text-xl font-extrabold text-white">FF</span>
                  </div>
                )}
                <button disabled={isReadOnly} className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-300 border border-slate-600 hover:bg-slate-700/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                  Logo yuklash
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Receipt Settings */}
        <div className="rounded-2xl border border-white/5 overflow-hidden" style={{ background: '#1E293B' }}>
          <div className="px-6 py-5 border-b border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-amber-500/10">
                <ReceiptText className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Chek sozlamalari</h3>
                <p className="text-xs text-slate-500">Chop etiladigan chek formati</p>
              </div>
            </div>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Chek sarlavhasi</label>
              <input type="text" value={restaurantForm.receipt_header} onChange={e => setRestaurantForm({...restaurantForm, receipt_header: e.target.value})}
                disabled={isReadOnly}
                className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-rose-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Chek pastki matni</label>
              <input type="text" value={restaurantForm.receipt_footer} onChange={e => setRestaurantForm({...restaurantForm, receipt_footer: e.target.value})}
                disabled={isReadOnly}
                className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-rose-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed" />
            </div>
            {/* Receipt Preview */}
            <div className="mt-4 p-5 rounded-xl bg-white text-black">
              <div className="text-center">
                <p className="text-lg font-extrabold">{restaurantForm.receipt_header || restaurant?.name || 'FAST FOOD'}</p>
                {restaurantForm.name && <p className="text-xs text-gray-500 mt-1">{restaurantForm.name}</p>}
                {restaurantForm.phone && <p className="text-xs text-gray-500">{restaurantForm.phone}</p>}
              </div>
              <div className="border-t border-dashed border-gray-300 my-3"></div>
              <div className="text-center text-xs text-gray-600">
                <p className="font-bold">Buyurtma #105</p>
                <p>Stol #5</p>
              </div>
              <div className="border-t border-dashed border-gray-300 my-3"></div>
              <div className="text-xs space-y-1">
                <div className="flex justify-between"><span>Burger x2</span><span className="font-bold">90 000 so'm</span></div>
                <div className="flex justify-between"><span>Cola x1</span><span className="font-bold">10 000 so'm</span></div>
              </div>
              <div className="border-t border-dashed border-gray-300 my-3"></div>
              <div className="flex justify-between text-sm font-extrabold">
                <span>JAMI:</span><span>100 000 so'm</span>
              </div>
              <div className="border-t border-dashed border-gray-300 my-3"></div>
              <p className="text-center text-xs text-gray-500">{restaurantForm.receipt_footer || 'Tashrifingiz uchun rahmat!'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Permissions */}
      <div className="rounded-2xl border border-white/5 overflow-hidden" style={{ background: '#1E293B' }}>
        <div className="px-6 py-5 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-emerald-500/10">
              <Shield className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Ruxsatlar</h3>
              <p className="text-xs text-slate-500">Rolga asoslangan kirish huquqlari</p>
            </div>
          </div>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {PERMISSIONS.map((perm, i) => (
            <div key={i} className="rounded-xl p-4 border border-white/5" style={{ background: '#0F172A' }}>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-3 h-3 rounded-full" style={{ background: perm.color }}></div>
                <span className="text-sm font-bold text-white">{perm.role}</span>
              </div>
              <div className="space-y-1.5">
                {perm.access.map((item, j) => (
                  <div key={j} className="flex items-center gap-2 text-xs text-slate-400">
                    <Check className="w-3 h-3 text-emerald-400" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* System Settings */}
      <div className="rounded-2xl border border-white/5 overflow-hidden" style={{ background: '#1E293B' }}>
        <div className="px-6 py-5 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-blue-500/10">
              <SettingsIcon className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Tizim sozlamalari</h3>
              <p className="text-xs text-slate-500">Umumiy konfiguratsiya</p>
            </div>
          </div>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Til</label>
            <select className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-rose-500 appearance-none">
              <option>O'zbek</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Valyuta</label>
            <select className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-rose-500 appearance-none">
              <option>so'm (UZS)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Tema</label>
            <select className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-rose-500 appearance-none">
              <option>Dark</option>
              <option>Light</option>
            </select>
          </div>
        </div>
      </div>

      {/* User Modal */}
      {showUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }}>
          <div className="w-full max-w-md rounded-2xl p-6 border border-white/5 animate-fade-in" style={{ background: '#1E293B' }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-white">{editUser ? 'Xodimni tahrirlash' : 'Yangi xodim'}</h2>
              <button onClick={() => setShowUserModal(false)} className="p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveUser} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Login</label>
                <input type="text" value={userForm.username} onChange={e => setUserForm({...userForm, username: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-rose-500 transition-all" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Ism</label>
                  <input type="text" value={userForm.first_name} onChange={e => setUserForm({...userForm, first_name: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-rose-500 transition-all" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Familiya</label>
                  <input type="text" value={userForm.last_name} onChange={e => setUserForm({...userForm, last_name: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-rose-500 transition-all" required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Rol</label>
                <select value={userForm.role} onChange={e => setUserForm({...userForm, role: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-rose-500 appearance-none">
                  <option value="admin">Admin</option>
                  <option value="kassir">Kassir</option>
                  <option value="oshxona">Oshxona xodimi</option>
                  <option value="buxgalter">Buxgalter</option>
                </select>
              </div>
              {!editUser && (
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Parol</label>
                  <input type="password" value={userForm.password} onChange={e => setUserForm({...userForm, password: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-rose-500 transition-all" required />
                </div>
              )}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowUserModal(false)} className="flex-1 py-3 rounded-xl text-sm font-medium text-slate-300 border border-slate-600 hover:bg-white/5 transition-all">Bekor qilish</button>
                <button type="submit" className="flex-1 py-3 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity" style={{ background: 'linear-gradient(135deg, #E11D48, #BE123C)' }}>Saqlash</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
