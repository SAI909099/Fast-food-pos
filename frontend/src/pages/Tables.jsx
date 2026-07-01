import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { Plus, Edit2, Trash2, X, Sofa, Users } from 'lucide-react';

export default function Tables() {
  const [tables, setTables] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editTable, setEditTable] = useState(null);
  const [form, setForm] = useState({ number: '', capacity: 4 });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const load = () => { api.get('/tables/').then(r => { setTables(r.data); setLoading(false); }); };
  useEffect(() => { load(); }, []);

  const openAdd = () => { setEditTable(null); setForm({ number: '', capacity: 4 }); setShowModal(true); };
  const openEdit = (t) => { setEditTable(t); setForm({ number: t.number, capacity: t.capacity }); setShowModal(true); };

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = { ...form, number: Number(form.number), capacity: Number(form.capacity) };
    const req = editTable ? api.put(`/tables/${editTable.id}/`, data) : api.post('/tables/', data);
    req.then(() => { setShowModal(false); load(); });
  };

  const handleDelete = (id) => {
    if (confirm('Stolni o\'chirishni xohlaysizmi?')) {
      api.delete(`/tables/${id}/`).then(() => load());
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Stollar</h1>
          <p className="text-slate-400 mt-1">Restoran stollarini boshqarish</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity" style={{ background: 'linear-gradient(135deg, #E11D48, #BE123C)' }}>
          <Plus className="w-5 h-5" /> Stol qo'shish
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-rose-500 border-t-transparent rounded-full animate-spin"></div></div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
          {tables.map((t) => (
            <div
              key={t.id}
              onClick={() => navigate(`/buyurtma/${t.id}`)}
              className={`rounded-2xl p-6 border-2 cursor-pointer hover:scale-[1.03] transition-all duration-200 text-center group ${
                t.is_occupied
                  ? 'border-amber-500/50 hover:border-amber-400'
                  : 'border-emerald-500/30 hover:border-emerald-400'
              }`}
              style={{ background: '#1E293B' }}
            >
              <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center ${
                t.is_occupied ? 'bg-amber-500/20' : 'bg-emerald-500/20'
              }`}>
                <Sofa className={`w-8 h-8 ${t.is_occupied ? 'text-amber-400' : 'text-emerald-400'}`} />
              </div>
              <h3 className="text-xl font-bold text-white">Stol {t.number}</h3>
              <div className="flex items-center justify-center gap-1 mt-2 text-slate-400">
                <Users className="w-4 h-4" />
                <span className="text-sm">{t.capacity} kishi</span>
              </div>
              <span className={`inline-block mt-3 px-3 py-1 rounded-full text-xs font-medium ${
                t.is_occupied ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'
              }`}>
                {t.is_occupied ? 'Band' : 'Bo\'sh'}
              </span>
              <div className="flex justify-center gap-2 mt-4 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => openEdit(t)} className="p-2 rounded-lg bg-slate-700/50 text-slate-300 hover:text-white hover:bg-slate-600/50 transition-all">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(t.id)} className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }}>
          <div className="w-full max-w-md rounded-2xl p-6 border border-slate-700/50 animate-fade-in" style={{ background: '#1E293B' }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-white">{editTable ? 'Stolni tahrirlash' : 'Yangi stol'}</h2>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-lg hover:bg-slate-700/50 text-slate-400 hover:text-white transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Stol raqami</label>
                <input type="number" value={form.number} onChange={e => setForm({...form, number: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-rose-500 transition-all" required min="1" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Sig'im</label>
                <input type="number" value={form.capacity} onChange={e => setForm({...form, capacity: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-rose-500 transition-all" required min="1" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 rounded-xl text-sm font-medium text-slate-300 border border-slate-600 hover:bg-slate-700/50 transition-all">Bekor qilish</button>
                <button type="submit" className="flex-1 py-3 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity" style={{ background: 'linear-gradient(135deg, #E11D48, #BE123C)' }}>Saqlash</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
