import { useState, useEffect, useRef } from 'react';
import api from '../api';
import DarkSelect from '../components/DarkSelect';
import {
  ChefHat, Plus, Edit2, Trash2, X, Search, Printer, Wifi, WifiOff,
  Clock, CheckCircle2, AlertCircle, Loader2, Package, ArrowRight,
  ChevronDown, Settings, RefreshCw, Wifi as WifiIcon, Zap
} from 'lucide-react';

const STATION_COLORS = [
  '#FF5C35', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6',
  '#EC4899', '#F97316', '#06B6D4', '#84CC16', '#6366F1'
];

const PRINTER_OPTIONS = [
  { value: 'Kassa printer', label: 'Kassa printer' },
  { value: 'Kitchen Printer 1', label: 'Kitchen Printer 1' },
  { value: 'Kitchen Printer 2', label: 'Kitchen Printer 2' },
  { value: 'Bar Printer', label: 'Bar Printer' },
  { value: 'Network Printer', label: 'Network Printer' },
  { value: 'USB Printer', label: 'USB Printer' },
];

function formatPrice(val) {
  return Number(val).toLocaleString('uz-UZ') + ' so\'m';
}

function StationCard({ station, onEdit, onDelete }) {
  return (
    <div className="rounded-2xl border border-white/[0.06] overflow-hidden transition-all hover:border-white/[0.12] group"
      style={{ background: '#222B3A' }}>
      <div className="h-2" style={{ background: station.color }} />
      <div className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: `${station.color}20` }}>
              <ChefHat className="w-5 h-5" style={{ color: station.color }} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">{station.name}</h3>
              <p className="text-xs text-[#94A3B8] mt-0.5">{station.description || 'Tavsif yo\'q'}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => onEdit(station)}
              className="p-1.5 rounded-lg hover:bg-white/[0.06] text-[#94A3B8] hover:text-white transition-all">
              <Edit2 className="w-4 h-4" />
            </button>
            <button onClick={() => onDelete(station.id)}
              className="p-1.5 rounded-lg hover:bg-red-500/10 text-[#94A3B8] hover:text-red-400 transition-all">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
            style={{ background: station.is_enabled ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', color: station.is_enabled ? '#10B981' : '#EF4444' }}>
            {station.is_enabled ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            {station.is_enabled ? 'Online' : 'Offline'}
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-white/[0.04] text-[#94A3B8]">
            <Printer className="w-3 h-3" />
            {station.printer_name || 'Printer tanlanmagan'}
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/[0.04]">
          <div className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
            <Package className="w-3.5 h-3.5" />
            <span>{station.product_count} ta mahsulot</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {station.products?.slice(0, 3).map(p => (
              <span key={p.id} className="px-2 py-0.5 rounded text-[10px] font-medium bg-white/[0.04] text-[#94A3B8]">
                {p.name}
              </span>
            ))}
            {station.products?.length > 3 && (
              <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-white/[0.04] text-[#94A3B8]">
                +{station.products.length - 3}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StationModal({ isOpen, onClose, station, products, onSave }) {
  const [form, setForm] = useState({
    name: '',
    description: '',
    color: STATION_COLORS[0],
    printer_name: '',
    is_enabled: true,
    product_ids: [],
  });
  const [search, setSearch] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (station) {
      setForm({
        name: station.name,
        description: station.description || '',
        color: station.color || STATION_COLORS[0],
        printer_name: station.printer_name || '',
        is_enabled: station.is_enabled,
        product_ids: station.products?.map(p => p.id) || [],
      });
    } else {
      setForm({
        name: '',
        description: '',
        color: STATION_COLORS[0],
        printer_name: '',
        is_enabled: true,
        product_ids: [],
      });
    }
  }, [station]);

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const toggleProduct = (productId) => {
    setForm(prev => ({
      ...prev,
      product_ids: prev.product_ids.includes(productId)
        ? prev.product_ids.filter(id => id !== productId)
        : [...prev.product_ids, productId]
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);
    onSave(form).finally(() => setSubmitting(false));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
      <div className="w-full max-w-2xl rounded-2xl border border-white/[0.08] shadow-2xl animate-fade-in"
        style={{ background: '#222B3A' }}>
        <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: `${form.color}20` }}>
              <ChefHat className="w-5 h-5" style={{ color: form.color }} />
            </div>
            <h2 className="text-lg font-semibold text-white">
              {station ? 'Stantsiyani tahrirlash' : 'Yangi stantsiya'}
            </h2>
          </div>
          <button onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/[0.06] text-[#94A3B8] hover:text-white transition-all">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Stantsiya nomi *</label>
              <input type="text" value={form.name}
                onChange={e => setForm({...form, name: e.target.value})}
                placeholder="Masalan: Grill stantsiyasi"
                className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50 transition-all"
                required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Printer</label>
              <DarkSelect
                value={form.printer_name}
                onChange={e => setForm({...form, printer_name: e.target.value})}
                placeholder="Printer tanlang"
                options={PRINTER_OPTIONS}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Tavsif</label>
            <input type="text" value={form.description}
              onChange={e => setForm({...form, description: e.target.value})}
              placeholder="Qo'shimcha ma'lumot"
              className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50 transition-all" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Rang</label>
            <div className="flex gap-2">
              {STATION_COLORS.map(color => (
                <button key={color} type="button"
                  onClick={() => setForm({...form, color})}
                  className={`w-8 h-8 rounded-lg transition-all ${form.color === color ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-800 scale-110' : 'hover:scale-105'}`}
                  style={{ background: color }} />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <label className="text-sm font-medium text-slate-300">Faol</label>
            <button type="button"
              onClick={() => setForm({...form, is_enabled: !form.is_enabled})}
              className={`relative w-11 h-6 rounded-full transition-all ${form.is_enabled ? 'bg-amber-500' : 'bg-slate-600'}`}>
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${form.is_enabled ? 'left-6' : 'left-1'}`} />
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Mahsulotlar ({form.product_ids.length} ta tanlangan)</label>
            <div className="relative mb-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
              <input type="text" value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Mahsulot qidirish..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-slate-500 focus:outline-none focus:border-amber-500/50 transition-all" />
            </div>
            <div className="max-h-48 overflow-y-auto space-y-1 rounded-xl bg-white/[0.02] border border-white/[0.04] p-2">
              {filteredProducts.length === 0 ? (
                <p className="text-center text-[#64748B] text-sm py-4">Mahsulot topilmadi</p>
              ) : (
                filteredProducts.map(product => (
                  <button key={product.id} type="button"
                    onClick={() => toggleProduct(product.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all ${
                      form.product_ids.includes(product.id)
                        ? 'bg-amber-500/10 border border-amber-500/30'
                        : 'hover:bg-white/[0.04] border border-transparent'
                    }`}>
                    <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all ${
                      form.product_ids.includes(product.id)
                        ? 'bg-amber-500 border-amber-500'
                        : 'border-slate-600'
                    }`}>
                      {form.product_ids.includes(product.id) && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-white">{product.name}</p>
                      <p className="text-xs text-[#64748B]">{product.category_name || 'Kategoriyasiz'}</p>
                    </div>
                    <span className="text-xs text-[#94A3B8]">{formatPrice(product.price)}</span>
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-3 rounded-xl text-sm font-medium text-slate-300 border border-white/[0.08] hover:bg-white/[0.04] transition-all">
              Bekor qilish
            </button>
            <button type="submit" disabled={submitting}
              className="flex-1 py-3 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
              style={{ background: `linear-gradient(135deg, ${form.color}, ${form.color}dd)` }}>
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Saqlash
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function PrintJobRow({ job }) {
  const statusConfig = {
    pending: { color: '#F59E0B', bg: 'rgba(245,158,11,0.1)', label: 'Kutilmoqda', icon: Clock },
    printing: { color: '#3B82F6', bg: 'rgba(59,130,246,0.1)', label: 'Chop etilmoqda', icon: Loader2 },
    completed: { color: '#10B981', bg: 'rgba(16,185,129,0.1)', label: 'Tugallangan', icon: CheckCircle2 },
    failed: { color: '#EF4444', bg: 'rgba(239,68,68,0.1)', label: 'Xatolik', icon: AlertCircle },
  };

  const status = statusConfig[job.status] || statusConfig.pending;
  const StatusIcon = status.icon;

  return (
    <div className="flex items-center gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/[0.04] hover:bg-white/[0.04] transition-all">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center"
        style={{ background: status.bg }}>
        <StatusIcon className={`w-5 h-5 ${job.status === 'printing' ? 'animate-spin' : ''}`}
          style={{ color: status.color }} />
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium text-white">Buyurtma #{job.order_id}</p>
        <p className="text-xs text-[#94A3B8] mt-0.5">{job.station_name} → {job.printer_name}</p>
      </div>
      <div className="text-right">
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium"
          style={{ background: status.bg, color: status.color }}>
          {status.label}
        </span>
        <p className="text-xs text-[#64748B] mt-1">
          {new Date(job.created_at).toLocaleTimeString('uz-UZ')}
        </p>
      </div>
    </div>
  );
}

export default function KitchenRouting() {
  const [stations, setStations] = useState([]);
  const [products, setProducts] = useState([]);
  const [printJobs, setPrintJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editStation, setEditStation] = useState(null);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('stations');

  useEffect(() => {
    Promise.all([
      api.get('/kitchen-stations/'),
      api.get('/products/', { params: { is_active: true } }),
      api.get('/print-jobs/'),
    ]).then(([sRes, pRes, jRes]) => {
      setStations(sRes.data);
      setProducts(pRes.data);
      setPrintJobs(jRes.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleSave = async (form) => {
    try {
      if (editStation) {
        await api.put(`/kitchen-stations/${editStation.id}/`, form);
      } else {
        await api.post('/kitchen-stations/', form);
      }
      const res = await api.get('/kitchen-stations/');
      setStations(res.data);
      setShowModal(false);
      setEditStation(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Stantsiyani o\'chirishni xohlaysizmi?')) return;
    try {
      await api.delete(`/kitchen-stations/${id}/`);
      setStations(prev => prev.filter(s => s.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (station) => {
    setEditStation(station);
    setShowModal(true);
  };

  const filteredStations = stations.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="rounded-2xl border border-white/[0.06] overflow-hidden animate-pulse"
              style={{ background: '#222B3A' }}>
              <div className="h-2 bg-white/[0.06]" />
              <div className="p-5 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/[0.06]" />
                  <div className="space-y-2">
                    <div className="h-4 w-24 bg-white/[0.06] rounded" />
                    <div className="h-3 w-16 bg-white/[0.06] rounded" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="h-6 w-16 bg-white/[0.06] rounded-full" />
                  <div className="h-6 w-20 bg-white/[0.06] rounded-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Oshxona yo'naltirish</h1>
          <p className="text-[#94A3B8] mt-1">Stantsiya va printerlarni boshqarish</p>
        </div>
        <button onClick={() => { setEditStation(null); setShowModal(true); }}
          className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity"
          style={{ background: 'linear-gradient(135deg, #FF5C35, #BE123C)' }}>
          <Plus className="w-5 h-5" />
          Stantsiya qo'shish
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl p-5 border border-white/[0.06]" style={{ background: '#222B3A' }}>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-emerald-500/10">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <p className="text-xs text-[#94A3B8]">Faol stantsiyalar</p>
              <p className="text-xl font-bold text-white">{stations.filter(s => s.is_enabled).length}</p>
            </div>
          </div>
        </div>
        <div className="rounded-2xl p-5 border border-white/[0.06]" style={{ background: '#222B3A' }}>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-amber-500/10">
              <Printer className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <p className="text-xs text-[#94A3B8]">Printerlar</p>
              <p className="text-xl font-bold text-white">{new Set(stations.map(s => s.printer_name).filter(Boolean)).size}</p>
            </div>
          </div>
        </div>
        <div className="rounded-2xl p-5 border border-white/[0.06]" style={{ background: '#222B3A' }}>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-blue-500/10">
              <Package className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <p className="text-xs text-[#94A3B8]">Yonaltilgan mahsulotlar</p>
              <p className="text-xl font-bold text-white">{stations.reduce((sum, s) => sum + (s.product_count || 0), 0)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 border-b border-white/[0.06] pb-4">
        <button onClick={() => setActiveTab('stations')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'stations' ? 'bg-amber-500/10 text-amber-400' : 'text-[#94A3B8] hover:text-white'
          }`}>
          Stantsiyalar
        </button>
        <button onClick={() => setActiveTab('printers')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'printers' ? 'bg-amber-500/10 text-amber-400' : 'text-[#94A3B8] hover:text-white'
          }`}>
          Printer holati
        </button>
        <button onClick={() => setActiveTab('jobs')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'jobs' ? 'bg-amber-500/10 text-amber-400' : 'text-[#94A3B8] hover:text-white'
          }`}>
          Chop etish tarixi
        </button>
        <div className="flex-1" />
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
          <input type="text" value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Qidirish..."
            className="pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-slate-500 focus:outline-none focus:border-amber-500/50 transition-all" />
        </div>
      </div>

      {activeTab === 'stations' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStations.map(station => (
            <StationCard
              key={station.id}
              station={station}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
          {filteredStations.length === 0 && (
            <div className="col-span-full text-center py-12">
              <ChefHat className="w-12 h-12 mx-auto mb-3 text-slate-600" />
              <p className="text-[#94A3B8]">Stantsiyalar topilmadi</p>
              <button onClick={() => { setEditStation(null); setShowModal(true); }}
                className="mt-4 px-4 py-2 rounded-xl text-sm font-medium text-amber-400 hover:bg-amber-500/10 transition-all">
                + Yangi stantsiya qo'shish
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'printers' && (
        <div className="rounded-2xl border border-white/[0.06] overflow-hidden" style={{ background: '#222B3A' }}>
          <div className="p-5 border-b border-white/[0.06]">
            <h3 className="text-lg font-semibold text-white">Printer holati</h3>
          </div>
          <div className="p-5">
            <div className="space-y-3">
              {PRINTER_OPTIONS.map(printer => {
                const assignedStation = stations.find(s => s.printer_name === printer.value);
                return (
                  <div key={printer.value}
                    className="flex items-center gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      assignedStation?.is_enabled ? 'bg-emerald-500/10' : 'bg-slate-500/10'
                    }`}>
                      <Printer className={`w-5 h-5 ${
                        assignedStation?.is_enabled ? 'text-emerald-400' : 'text-[#64748B]'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-white">{printer.label}</p>
                      <p className="text-xs text-[#94A3B8] mt-0.5">
                        {assignedStation ? `← ${assignedStation.name}` : 'Tayinlanmagan'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`w-2.5 h-2.5 rounded-full ${
                        assignedStation?.is_enabled ? 'bg-emerald-400' : 'bg-slate-500'
                      }`} />
                      <span className="text-xs text-[#94A3B8]">
                        {assignedStation?.is_enabled ? 'Online' : 'Offline'}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-[#64748B]">Oxirgi chop etish</p>
                      <p className="text-xs text-[#94A3B8]">—</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-[#64748B]">Navbat</p>
                      <p className="text-xs text-[#94A3B8]">0</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'jobs' && (
        <div className="rounded-2xl border border-white/[0.06] overflow-hidden" style={{ background: '#222B3A' }}>
          <div className="p-5 border-b border-white/[0.06]">
            <h3 className="text-lg font-semibold text-white">Chop etish tarixi</h3>
          </div>
          <div className="p-5">
            {printJobs.length === 0 ? (
              <div className="text-center py-8">
                <Printer className="w-12 h-12 mx-auto mb-3 text-slate-600" />
                <p className="text-[#94A3B8]">Chop etish ishlari yo'q</p>
              </div>
            ) : (
              <div className="space-y-3">
                {printJobs.map(job => (
                  <PrintJobRow key={job.id} job={job} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <StationModal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditStation(null); }}
        station={editStation}
        products={products}
        onSave={handleSave}
      />
    </div>
  );
}
