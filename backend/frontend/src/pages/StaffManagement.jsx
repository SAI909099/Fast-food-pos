import { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import api from '../api';
import {
  Users, Plus, Edit2, Trash2, X, Save, Check, Eye, EyeOff,
  Shield, User, Lock, Settings
} from 'lucide-react';

const PERMISSION_PAGES = [
  { key: 'dashboard', label: 'Bosh sahifa', category: 'Asosiy' },
  { key: 'mahsulotlar', label: 'Mahsulotlar', category: 'Asosiy' },
  { key: 'stollar', label: 'Stollar', category: 'Asosiy' },
  { key: 'buyurtma', label: 'Buyurtmalar', category: 'Asosiy' },
  { key: 'oshxona', label: 'Oshxona TV', category: 'TV' },
  { key: 'mijoz-displey', label: 'Mijoz displey', category: 'TV' },
  { key: 'topshirish', label: 'Topshirish', category: 'TV' },
  { key: 'buxgalteriya', label: 'Buxgalteriya', category: 'Moliya' },
  { key: 'hisobotlar', label: 'Hisobotlar', category: 'Moliya' },
  { key: 'arxiv', label: 'Arxiv', category: 'Boshqa' },
  { key: 'bekor-qilish', label: 'Bekor qilish', category: 'Boshqa' },
  { key: 'chek-sozlamalar', label: 'Chek sozlamalari', category: 'Sozlamalar' },
  { key: 'xodimlar', label: 'Xodimlar', category: 'Sozlamalar' },
  { key: 'sozlamalar', label: 'Sozlamalar', category: 'Sozlamalar' },
  { key: 'inventar', label: 'Inventar (barcha sahifalar)', category: 'Inventar' },
];

function Toggle({ checked, onChange }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-colors ${checked ? 'bg-[#FF5C35]' : 'bg-white/10'}`}
    >
      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform shadow-md ${checked ? 'left-6' : 'left-1'}`} />
    </button>
  );
}

function PermissionToggle({ label, checked, onChange }) {
  return (
    <div className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-white/5 transition-colors">
      <span className="text-sm text-slate-300">{label}</span>
      <Toggle checked={checked} onChange={onChange} />
    </div>
  );
}

export default function StaffManagement() {
  const { user, isReadOnly } = useAuth();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [editStaff, setEditStaff] = useState(null);
  const [form, setForm] = useState({
    username: '',
    first_name: '',
    last_name: '',
    password: '',
    role: 'kassir',
    permissions: {}
  });
  const [passwordForm, setPasswordForm] = useState({ password: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadStaff();
  }, []);

  const loadStaff = () => {
    setLoading(true);
    api.get('/users/').then(r => {
      setStaff(r.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  const openAdd = () => {
    setEditStaff(null);
    setForm({
      username: '',
      first_name: '',
      last_name: '',
      password: '',
      role: 'kassir',
      permissions: {}
    });
    PERMISSION_PAGES.forEach(p => {
      setForm(prev => ({
        ...prev,
        permissions: { ...prev.permissions, [p.key]: true }
      }));
    });
    setShowModal(true);
  };

  const openEdit = (u) => {
    setEditStaff(u);
    const perms = {};
    PERMISSION_PAGES.forEach(p => {
      perms[p.key] = u.permissions?.[p.key] !== false;
    });
    setForm({
      username: u.username,
      first_name: u.first_name || '',
      last_name: u.last_name || '',
      password: '',
      role: u.role || 'kassir',
      permissions: perms
    });
    setShowModal(true);
  };

  const openPasswordModal = (u) => {
    setEditStaff(u);
    setPasswordForm({ password: '', confirmPassword: '' });
    setShowPasswordModal(true);
  };

  const handleSave = () => {
    if (!form.first_name || !form.username) {
      alert("Ism va login kiritilishi kerak");
      return;
    }
    if (!editStaff && !form.password) {
      alert("Parol kiritilishi kerak");
      return;
    }
    setSaving(true);
    const data = {
      username: form.username,
      first_name: form.first_name,
      last_name: form.last_name,
      role: form.role,
    };
    if (form.password) {
      data.password = form.password;
    }
    console.log('Sending data:', data);
    const promise = editStaff
      ? api.put(`/users/${editStaff.id}/`, data).then(() => {
          api.post(`/users/${editStaff.id}/update_permissions/`, { permissions: form.permissions });
        })
      : api.post('/users/', data).then(res => {
          const userId = res.data.id;
          api.post(`/users/${userId}/update_permissions/`, { permissions: form.permissions });
        });
    promise.then(() => {
      setSaving(false);
      setSaved(true);
      setShowModal(false);
      loadStaff();
      setTimeout(() => setSaved(false), 2000);
    }).catch(err => {
      setSaving(false);
      console.error('Create user error:', err.response?.data);
      const errorMsg = err.response?.data?.detail || err.response?.data?.username?.[0] || err.response?.data?.password?.[0] || JSON.stringify(err.response?.data) || err.message;
      alert("Xatolik: " + errorMsg);
    });
  };

  const handlePasswordSave = () => {
    if (!passwordForm.password) {
      alert("Parol kiritilishi kerak");
      return;
    }
    if (passwordForm.password !== passwordForm.confirmPassword) {
      alert("Parollar mos kelmadi");
      return;
    }
    api.post(`/users/${editStaff.id}/change_password/`, { password: passwordForm.password })
      .then(() => {
        setShowPasswordModal(false);
        alert("Parol muvaffaqiyatli o'zgartirildi");
      }).catch(err => {
        alert("Xatolik: " + (err.response?.data?.detail || err.message));
      });
  };

  const handleToggleActive = (u) => {
    api.put(`/users/${u.id}/`, { is_active: !u.is_active, role: u.role })
      .then(() => loadStaff())
      .catch(err => alert("Xatolik: " + (err.response?.data?.detail || err.message)));
  };

  const handleDelete = (u) => {
    if (confirm(`"${u.first_name} ${u.last_name}" ni o'chirishni xohlaysizmi?`)) {
      api.delete(`/users/${u.id}/`).then(() => loadStaff());
    }
  };

  const groupedPages = PERMISSION_PAGES.reduce((acc, page) => {
    if (!acc[page.category]) acc[page.category] = [];
    acc[page.category].push(page);
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-[#FF5C35] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Xodimlar</h1>
          <p className="text-[#94A3B8] mt-1">Xodimlarni boshqarish va ruxsatlar</p>
        </div>
        <button
          onClick={openAdd}
          disabled={isReadOnly}
          className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, #FF5C35, #BE123C)' }}
        >
          <Plus size={18} /> Xodim qo'shish
        </button>
      </div>

      <div className="rounded-2xl border border-white/5 overflow-hidden" style={{ background: '#1A2235' }}>
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/5 text-left">
              <th className="px-6 py-4 text-sm font-semibold text-[#94A3B8]">Xodim</th>
              <th className="px-6 py-4 text-sm font-semibold text-[#94A3B8]">Login</th>
              <th className="px-6 py-4 text-sm font-semibold text-[#94A3B8]">Rol</th>
              <th className="px-6 py-4 text-sm font-semibold text-[#94A3B8]">Holat</th>
              <th className="px-6 py-4 text-sm font-semibold text-[#94A3B8] text-right">Amallar</th>
            </tr>
          </thead>
          <tbody>
            {staff.map(u => (
              <tr key={u.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white" style={{ background: 'linear-gradient(135deg, #FF5C35, #F59E0B)' }}>
                      {u.first_name?.[0]}{u.last_name?.[0]}
                    </div>
                    <span className="text-white font-medium">{u.first_name} {u.last_name}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-400">{u.username}</td>
                <td className="px-6 py-4">
                  <span className="px-3 py-1 rounded-lg text-xs font-semibold" style={{ background: 'rgba(255,92,53,0.15)', color: '#FF5C35' }}>
                    {u.role}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => handleToggleActive(u)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      u.is_active !== false
                        ? 'bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25'
                        : 'bg-red-500/15 text-red-400 hover:bg-red-500/25'
                    }`}
                  >
                    {u.is_active !== false ? <Check size={14} /> : <X size={14} />}
                    {u.is_active !== false ? 'Faol' : 'Nofaol'}
                  </button>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => openPasswordModal(u)} className="p-2 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors" title="Parol o'zgartirish">
                      <Lock size={16} />
                    </button>
                    <button onClick={() => openEdit(u)} disabled={isReadOnly} className="p-2 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors disabled:opacity-50" title="Tahrirlash">
                      <Edit2 size={16} />
                    </button>
                    <button onClick={() => handleDelete(u)} disabled={isReadOnly} className="p-2 rounded-lg hover:bg-red-500/15 text-slate-400 hover:text-red-400 transition-colors disabled:opacity-50" title="O'chirish">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {staff.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                  Xodimlar topilmadi
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" style={{ top: '48px' }}>
          <div className="rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden" style={{ background: '#1A2235' }}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
              <h2 className="text-lg font-bold text-white">{editStaff ? 'Xodimni tahrirlash' : 'Yangi xodim'}</h2>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 130px)' }}>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Ism *</label>
                  <input
                    type="text"
                    value={form.first_name}
                    onChange={e => setForm(p => ({ ...p, first_name: e.target.value }))}
                    className="w-full h-11 px-4 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none"
                    placeholder="Ali"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Familiya</label>
                  <input
                    type="text"
                    value={form.last_name}
                    onChange={e => setForm(p => ({ ...p, last_name: e.target.value }))}
                    className="w-full h-11 px-4 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none"
                    placeholder="Valiyev"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Login *</label>
                  <input
                    type="text"
                    value={form.username}
                    onChange={e => setForm(p => ({ ...p, username: e.target.value }))}
                    className="w-full h-11 px-4 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none"
                    placeholder="ali_valiyev"
                    disabled={!!editStaff}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Rol *</label>
                  <select
                    value={form.role}
                    onChange={e => setForm(p => ({ ...p, role: e.target.value }))}
                    className="w-full h-11 px-4 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none appearance-none"
                  >
                    <option value="kassir">Kassir</option>
                    <option value="oshxona">Oshxona xodimi</option>
                    <option value="buxgalter">Buxgalter</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  {editStaff ? 'Yangi parol (tastaxab qolish uchun bo\'sh qoldiring)' : 'Parol *'}
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  className="w-full h-11 px-4 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none"
                  placeholder={editStaff ? 'Tasdiqlash uchun yangi parol' : 'Parol kiriting'}
                />
              </div>
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <Shield size={16} className="text-[#FF5C35]" /> Sahifa ruxsatatlari
                </h3>
                {Object.entries(groupedPages).map(([category, pages]) => (
                  <div key={category} className="mb-4">
                    <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2">{category}</h4>
                    <div className="rounded-xl border border-white/5 overflow-hidden" style={{ background: '#0F172A' }}>
                      {pages.map(page => (
                        <PermissionToggle
                          key={page.key}
                          label={page.label}
                          checked={form.permissions[page.key] !== false}
                          onChange={(v) => setForm(p => ({
                            ...p,
                            permissions: { ...p.permissions, [page.key]: v }
                          }))}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-white/5">
              <button
                onClick={() => setShowModal(false)}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                Bekor qilish
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                style={{ background: saved ? '#10B981' : 'linear-gradient(135deg, #FF5C35, #BE123C)' }}
              >
                {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={16} />}
                {saved ? 'Saqlandi!' : 'Saqlash'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" style={{ top: '48px' }}>
          <div className="rounded-2xl w-full max-w-md overflow-hidden" style={{ background: '#1A2235' }}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
              <h2 className="text-lg font-bold text-white">Parol o'zgartirish</h2>
              <button onClick={() => setShowPasswordModal(false)} className="p-2 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Yangi parol</label>
                <input
                  type="password"
                  value={passwordForm.password}
                  onChange={e => setPasswordForm(p => ({ ...p, password: e.target.value }))}
                  className="w-full h-11 px-4 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none"
                  placeholder="Yangi parol"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Parolni tasdiqlang</label>
                <input
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={e => setPasswordForm(p => ({ ...p, confirmPassword: e.target.value }))}
                  className="w-full h-11 px-4 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none"
                  placeholder="Parolni qayta kiriting"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-white/5">
              <button
                onClick={() => setShowPasswordModal(false)}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                Bekor qilish
              </button>
              <button
                onClick={handlePasswordSave}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
                style={{ background: 'linear-gradient(135deg, #FF5C35, #BE123C)' }}
              >
                <Lock size={16} /> Saqlash
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
