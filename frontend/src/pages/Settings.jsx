import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../AuthContext';
import api from '../api';
import {
  Store, Users, Shield, Settings as SettingsIcon,
  Plus, Edit2, Trash2, X, Save, Check, Printer
} from 'lucide-react';
import DarkSelect from '../components/DarkSelect';
import { getPrintSettings, savePrintSettings } from '../utils/printReceipt';

const ROLE_LABELS = {
  owner: 'Ega',
  admin: 'Admin',
  kassir: 'Kassir',
  oshxona: 'Oshxona xodimi',
  buxgalter: 'Buxgalter',
};

const ROLE_COLORS = {
  owner: { bg: 'bg-[#FF5C35]/15', text: 'text-[#FF5C35]' },
  admin: { bg: 'bg-[#FF5C35]/15', text: 'text-[#FF5C35]' },
  kassir: { bg: 'bg-amber-500/15', text: 'text-amber-400' },
  oshxona: { bg: 'bg-emerald-500/15', text: 'text-emerald-400' },
  buxgalter: { bg: 'bg-blue-500/15', text: 'text-blue-400' },
};

const PERMISSIONS = [
  {
    role: 'Admin / Ega',
    color: '#FF5C35',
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
  const [printSettings, setPrintSettings] = useState({ auto_print: true, silent_print: true, print_copies: 1 });
  const logoInputRef = useRef(null);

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

  const handleSavePrintSettings = () => {
    savePrintSettings(printSettings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setRestaurantForm(prev => ({ ...prev, logoPreview: ev.target.result }));
      const formData = new FormData();
      formData.append('logo', file);
      api.put('/restaurants/me/', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then(r => {
          updateRestaurant(r.data);
          setSaved(true);
          setTimeout(() => setSaved(false), 2000);
        });
    };
    reader.readAsDataURL(file);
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
  useEffect(() => { setPrintSettings(getPrintSettings()); }, []);

  if (loading) {
    return <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-[#FF5C35] border-t-transparent rounded-full animate-spin"></div></div>;
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Sozlamalar</h1>
          <p className="text-[#94A3B8] mt-1">Tizim konfiguratsiyasi</p>
        </div>
        {isReadOnly ? (
          <div className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-[#94A3B8] bg-slate-700/50 border border-slate-600">
            <Save className="w-5 h-5" /> Obuna yangilang
          </div>
        ) : (
          <button onClick={handleSaveRestaurant}
            className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity"
            style={{ background: saved ? '#10B981' : 'linear-gradient(135deg, #FF5C35, #BE123C)' }}>
            {saved ? <><Check className="w-5 h-5" /> Saqlandi</> : <><Save className="w-5 h-5" /> Saqlash</>}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Restaurant Info */}
        <div className="rounded-2xl border border-white/5 overflow-hidden" style={{ background: '#222B3A' }}>
          <div className="px-6 py-5 border-b border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#FF5C35]/10">
                <Store className="w-5 h-5 text-[#FF5C35]" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Restoran ma'lumotlari</h3>
                <p className="text-xs text-[#64748B]">Asosiy ma'lumotlar</p>
              </div>
            </div>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Restoran nomi</label>
              <input type="text" value={restaurantForm.name} onChange={e => setRestaurantForm({...restaurantForm, name: e.target.value})}
                disabled={isReadOnly}
                className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-[#FF5C35] transition-all disabled:opacity-50 disabled:cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Telefon</label>
              <input type="text" value={restaurantForm.phone} onChange={e => setRestaurantForm({...restaurantForm, phone: e.target.value})}
                disabled={isReadOnly}
                className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-[#FF5C35] transition-all disabled:opacity-50 disabled:cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Manzil</label>
              <input type="text" value={restaurantForm.address} onChange={e => setRestaurantForm({...restaurantForm, address: e.target.value})}
                disabled={isReadOnly}
                className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-[#FF5C35] transition-all disabled:opacity-50 disabled:cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Logo</label>
              <div className="flex items-center gap-4">
                {restaurantForm.logoPreview ? (
                  <img src={restaurantForm.logoPreview} alt="Logo" className="w-16 h-16 rounded-xl object-cover" />
                ) : restaurant?.logo ? (
                  <img src={restaurant.logo} alt="Logo" className="w-16 h-16 rounded-xl object-cover" />
                ) : (
                  <div className="w-16 h-16 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #FF5C35, #F59E0B)' }}>
                    <span className="text-xl font-extrabold text-white">FF</span>
                  </div>
                )}
                <input ref={logoInputRef} type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                <button disabled={isReadOnly} onClick={() => logoInputRef.current?.click()}
                  className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-300 border border-slate-600 hover:bg-slate-700/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                  Logo yuklash
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Print Settings */}
      <div className="rounded-2xl border border-white/5 overflow-hidden" style={{ background: '#222B3A' }}>
        <div className="px-6 py-5 border-b border-white/5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-blue-500/10">
                <Printer className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Chop etish sozlamalari</h3>
                <p className="text-xs text-[#64748B]">Avtomatik chop etish konfiguratsiyasi</p>
              </div>
            </div>
            {!isReadOnly && (
              <button onClick={handleSavePrintSettings}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white hover:opacity-90 transition-opacity"
                style={{ background: saved ? '#10B981' : 'linear-gradient(135deg, #3B82F6, #2563EB)' }}>
                {saved ? <><Check className="w-4 h-4" /> Saqlandi</> : <><Save className="w-4 h-4" /> Saqlash</>}
              </button>
            )}
          </div>
        </div>
        <div className="p-6 space-y-5">
          {/* Auto Print Toggle */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <div>
              <p className="text-sm font-semibold text-white">Avtomatik chop etish</p>
              <p className="text-xs text-[#64748B] mt-0.5">Buyurtma yaratilgandan keyin chek avtomatik chop etiladi</p>
            </div>
            <button onClick={() => setPrintSettings(p => ({ ...p, auto_print: !p.auto_print }))}
              className={`relative w-12 h-6 rounded-full transition-colors ${printSettings.auto_print ? 'bg-[#FF5C35]' : 'bg-white/10'}`}>
              <div className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${printSettings.auto_print ? 'translate-x-6' : ''}`}></div>
            </button>
          </div>

          {/* Silent Print Toggle */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <div>
              <p className="text-sm font-semibold text-white">Jimgina chop etish</p>
              <p className="text-xs text-[#64748B] mt-0.5">Chop etish oynasi ko'rsatilmasdan avtomatik chop etiladi</p>
            </div>
            <button onClick={() => setPrintSettings(p => ({ ...p, silent_print: !p.silent_print }))}
              className={`relative w-12 h-6 rounded-full transition-colors ${printSettings.silent_print ? 'bg-[#FF5C35]' : 'bg-white/10'}`}>
              <div className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${printSettings.silent_print ? 'translate-x-6' : ''}`}></div>
            </button>
          </div>

          {/* Print Copies */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <div>
              <p className="text-sm font-semibold text-white">Nusxalar soni</p>
              <p className="text-xs text-[#64748B] mt-0.5">Har bir chek uchun necha marta chop etiladi</p>
            </div>
            <div className="flex items-center gap-2">
              {[1, 2, 3].map(n => (
                <button key={n} onClick={() => setPrintSettings(p => ({ ...p, print_copies: n }))}
                  className={`w-10 h-10 rounded-xl text-sm font-bold transition-all ${printSettings.print_copies === n
                    ? 'bg-[#FF5C35] text-white'
                    : 'bg-white/[0.05] text-[#94A3B8] hover:bg-white/[0.08]'}`}>
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Permissions */}
      <div className="rounded-2xl border border-white/5 overflow-hidden" style={{ background: '#222B3A' }}>
        <div className="px-6 py-5 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-emerald-500/10">
              <Shield className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Ruxsatlar</h3>
              <p className="text-xs text-[#64748B]">Rolga asoslangan kirish huquqlari</p>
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
                  <div key={j} className="flex items-center gap-2 text-xs text-[#94A3B8]">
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
      <div className="rounded-2xl border border-white/5 overflow-hidden" style={{ background: '#222B3A' }}>
        <div className="px-6 py-5 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-blue-500/10">
              <SettingsIcon className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Tizim sozlamalari</h3>
              <p className="text-xs text-[#64748B]">Umumiy konfiguratsiya</p>
            </div>
          </div>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Til</label>
            <DarkSelect
              value="uz"
              options={[{ value: 'uz', label: "O'zbek" }]}
              disabled
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Valyuta</label>
            <DarkSelect
              value="uzs"
              options={[{ value: 'uzs', label: "so'm (UZS)" }]}
              disabled
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Tema</label>
            <DarkSelect
              value="dark"
              options={[
                { value: 'dark', label: 'Dark' },
                { value: 'light', label: 'Light' },
              ]}
            />
          </div>
        </div>
      </div>

      {/* User Modal */}
      {showUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }}>
          <div className="w-full max-w-md rounded-2xl p-6 border border-white/5 animate-fade-in" style={{ background: '#222B3A' }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-white">{editUser ? 'Xodimni tahrirlash' : 'Yangi xodim'}</h2>
              <button onClick={() => setShowUserModal(false)} className="p-2 rounded-lg hover:bg-white/5 text-[#94A3B8] hover:text-white transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveUser} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Login</label>
                <input type="text" value={userForm.username} onChange={e => setUserForm({...userForm, username: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-[#FF5C35] transition-all" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Ism</label>
                  <input type="text" value={userForm.first_name} onChange={e => setUserForm({...userForm, first_name: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-[#FF5C35] transition-all" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Familiya</label>
                  <input type="text" value={userForm.last_name} onChange={e => setUserForm({...userForm, last_name: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-[#FF5C35] transition-all" required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Rol</label>
                <DarkSelect
                  value={userForm.role}
                  onChange={e => setUserForm({...userForm, role: e.target.value})}
                  options={[
                    { value: 'admin', label: 'Admin' },
                    { value: 'kassir', label: 'Kassir' },
                    { value: 'oshxona', label: 'Oshxona xodimi' },
                    { value: 'buxgalter', label: 'Buxgalter' },
                  ]}
                />
              </div>
              {!editUser && (
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Parol</label>
                  <input type="password" value={userForm.password} onChange={e => setUserForm({...userForm, password: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-[#FF5C35] transition-all" required />
                </div>
              )}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowUserModal(false)} className="flex-1 py-3 rounded-xl text-sm font-medium text-slate-300 border border-slate-600 hover:bg-white/5 transition-all">Bekor qilish</button>
                <button type="submit" className="flex-1 py-3 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity" style={{ background: 'linear-gradient(135deg, #FF5C35, #BE123C)' }}>Saqlash</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
