import { useState, useEffect, useRef, useCallback } from 'react';
import api from '../api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, Legend } from 'recharts';
import {
  TrendingDown, TrendingUp, Plus, X, Calendar, ArrowUpRight, ArrowDownRight,
  Wallet, Landmark, ArrowLeftRight, Receipt, Banknote, CreditCard, Smartphone,
  ChevronDown, Search, Filter, Download, RefreshCw, Clock, User, FileText,
  CircleDollarSign, AlertCircle, CheckCircle2, Loader2, DollarSign, TrendingUpIcon,
  BarChart3, PieChart as PieChartIcon, Activity, Zap, Target, Briefcase
} from 'lucide-react';
import DarkSelect from '../components/DarkSelect';

function formatPrice(val) {
  const num = Number(val);
  if (num === 0) return '0 so\'m';
  return num.toLocaleString('uz-UZ') + ' so\'m';
}

const CATEGORIES = [
  { value: 'mahsulot', label: 'Mahsulotlar', color: '#FF5C35' },
  { value: 'kommunal', label: 'Kommunal', color: '#F59E0B' },
  { value: 'ish_haqi', label: 'Ish haqi', color: '#10B981' },
  { value: 'reklama', label: 'Reklama', color: '#3B82F6' },
  { value: 'transport', label: 'Transport', color: '#8B5CF6' },
  { value: 'boshqa', label: 'Boshqa', color: '#EC4899' },
];

const INCOME_CATEGORIES = [
  { value: 'dine_in', label: 'Buyurtma (Stol)', color: '#10B981' },
  { value: 'yandex', label: 'Yandex', color: '#FACC15' },
  { value: 'uzum', label: 'Uzum', color: '#8B5CF6' },
  { value: 'delivery', label: 'Yetkazib berish', color: '#3B82F6' },
  { value: 'sotuv', label: 'Sotuv daromadi', color: '#10B981' },
  { value: 'qarz', label: 'Qarz qaytarish', color: '#8B5CF6' },
  { value: 'sovg\'a', label: 'Sov\'a karta', color: '#EC4899' },
  { value: 'qo\'shimcha', label: 'Qo\'shimcha daromad', color: '#F59E0B' },
  { value: 'boshqa_kirim', label: 'Boshqa kirim', color: '#EC4899' },
];

const INKASSO_DIRECTIONS = [
  { value: 'kassa_to_safe', label: 'Kassa → Omborxona', from: 'Kassa', to: 'Omborxona' },
  { value: 'safe_to_kassa', label: 'Omborxona → Kassa', from: 'Omborxona', to: 'Kassa' },
  { value: 'kassa_to_bank', label: 'Kassa → Bank', from: 'Kassa', to: 'Bank' },
  { value: 'bank_to_kassa', label: 'Bank → Kassa', from: 'Bank', to: 'Kassa' },
];

const ACCOUNTS = [
  { value: 'kassa', label: 'Kassa', icon: Wallet, color: '#10B981' },
  { value: 'click', label: 'Click', icon: Smartphone, color: '#3B82F6' },
  { value: 'payme', label: 'Payme', icon: Smartphone, color: '#F59E0B' },
  { value: 'bank', label: 'Bank', icon: Landmark, color: '#8B5CF6' },
  { value: 'uzum', label: 'Uzum', icon: Wallet, color: '#EC4899' },
  { value: 'yandex', label: 'Yandex', icon: Wallet, color: '#FACC15' },
];

const PAYMENT_METHODS = [
  { value: 'cash', label: 'Naqd', icon: Banknote, color: '#10B981' },
  { value: 'card', label: 'Karta', icon: CreditCard, color: '#3B82F6' },
  { value: 'click', label: 'Click', icon: Smartphone, color: '#8B5CF6' },
  { value: 'payme', label: 'Payme', icon: Smartphone, color: '#F59E0B' },
];

const OPERATION_TYPES = [
  { value: 'income', label: 'Kirim', color: '#10B981', icon: ArrowUpRight },
  { value: 'expense', label: 'Chiqim', color: '#FF5C35', icon: ArrowDownRight },
  { value: 'inkasso', label: 'Inkassa', color: '#F59E0B', icon: Landmark },
  { value: 'transfer', label: 'Transfer', color: '#3B82F6', icon: ArrowLeftRight },
];

const periods = [
  { key: 'today', label: 'Bugun', icon: Clock },
  { key: 'week', label: 'Hafta', icon: Calendar },
  { key: 'month', label: 'Oy', icon: Calendar },
  { key: 'year', label: 'Yil', icon: Calendar },
];

function Modal({ isOpen, onClose, title, icon: Icon, color, children }) {
  const modalRef = useRef(null);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
      modalRef.current?.focus();
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
      <div
        ref={modalRef}
        tabIndex={-1}
        className="w-full max-w-lg rounded-2xl border border-white/[0.08] shadow-2xl animate-fade-in outline-none"
        style={{ background: '#222B3A', boxShadow: `0 0 60px ${color}15` }}
      >
        <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}20` }}>
              <Icon className="w-5 h-5" style={{ color }} />
            </div>
            <h2 className="text-lg font-semibold text-white">{title}</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/[0.06] text-[#94A3B8] hover:text-white transition-all">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
}

function KPICard({ title, value, icon: Icon, color, trend, trendLabel }) {
  return (
    <div className="rounded-2xl p-5 border border-white/[0.06] hover:border-white/[0.12] transition-all group" style={{ background: '#222B3A' }}>
      <div className="flex items-start justify-between mb-4">
        <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: `${color}18` }}>
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${trend >= 0 ? 'text-emerald-400 bg-emerald-500/10' : 'text-red-400 bg-red-500/10'}`}>
            {trend >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <p className="text-sm text-[#94A3B8] mb-1">{title}</p>
      <p className="text-2xl font-bold text-white">{formatPrice(value)}</p>
      {trendLabel && <p className="text-xs text-[#64748B] mt-1">{trendLabel}</p>}
    </div>
  );
}

function OperationButton({ type, onClick }) {
  const Icon = type.icon;
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-2.5 p-4 rounded-2xl border border-white/[0.06] hover:border-white/[0.15] transition-all group"
      style={{ background: '#222B3A' }}
    >
      <div className="w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110" style={{ background: `${type.color}18` }}>
        <Icon className="w-6 h-6" style={{ color: type.color }} />
      </div>
      <span className="text-sm font-medium text-slate-300 group-hover:text-white transition-colors">{type.label}</span>
    </button>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-300 mb-2">{label}</label>
      {children}
    </div>
  );
}

function Input({ ...props }) {
  return (
    <input
      {...props}
      className={`w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20 transition-all ${props.className || ''}`}
    />
  );
}

function ActionButtons({ onCancel, onSubmit, submitLabel, submitColor = '#FF5C35', loading = false }) {
  return (
    <div className="flex gap-3 pt-4">
      <button
        type="button"
        onClick={onCancel}
        className="flex-1 py-3 rounded-xl text-sm font-medium text-slate-300 border border-white/[0.08] hover:bg-white/[0.04] transition-all"
      >
        Bekor qilish
      </button>
      <button
        type="submit"
        disabled={loading}
        className="flex-1 py-3 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
        style={{ background: `linear-gradient(135deg, ${submitColor}, ${submitColor}dd)` }}
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        {submitLabel}
      </button>
    </div>
  );
}

export default function Accounting() {
  const [data, setData] = useState(null);
  const [period, setPeriod] = useState('today');
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeModal, setActiveModal] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [expenseForm, setExpenseForm] = useState({
    name: '', category: 'boshqa', amount: '', date: new Date().toISOString().split('T')[0], payment_method: 'cash'
  });

  const [incomeForm, setIncomeForm] = useState({
    amount: '', category: 'sotuv', source: '', description: '', date: new Date().toISOString().split('T')[0]
  });

  const [inkassoForm, setInkassoForm] = useState({
    direction: 'kassa_to_safe', amount: '', comment: '', date: new Date().toISOString().split('T')[0]
  });

  const [transferForm, setTransferForm] = useState({
    from_account: 'kassa', to_account: 'click', amount: '', comment: '', date: new Date().toISOString().split('T')[0]
  });

  const loadData = useCallback(() => {
    setLoading(true);
    Promise.all([
      api.get('/accounting/', { params: { period } }),
      api.get('/expenses/', { params: { period } }),
    ]).then(([accRes, expRes]) => {
      setData(accRes.data);
      setExpenses(expRes.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [period]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleAddExpense = (e) => {
    e.preventDefault();
    setSubmitting(true);
    api.post('/expenses/', { ...expenseForm, amount: Number(expenseForm.amount) }).then(() => {
      setActiveModal(null);
      setExpenseForm({ name: '', category: 'boshqa', amount: '', date: new Date().toISOString().split('T')[0], payment_method: 'cash' });
      loadData();
    }).finally(() => setSubmitting(false));
  };

  const handleAddIncome = (e) => {
    e.preventDefault();
    setSubmitting(true);
    // Income endpoint placeholder — will be implemented when backend adds income model
    setTimeout(() => {
      setSubmitting(false);
      setActiveModal(null);
      setIncomeForm({ amount: '', category: 'sotuv', source: '', description: '', date: new Date().toISOString().split('T')[0] });
      loadData();
    }, 500);
  };

  const handleInkasso = (e) => {
    e.preventDefault();
    setSubmitting(true);
    // Inkasso endpoint placeholder
    setTimeout(() => {
      setSubmitting(false);
      setActiveModal(null);
      setInkassoForm({ direction: 'kassa_to_safe', amount: '', comment: '', date: new Date().toISOString().split('T')[0] });
      loadData();
    }, 500);
  };

  const handleTransfer = (e) => {
    e.preventDefault();
    setSubmitting(true);
    // Transfer endpoint placeholder
    setTimeout(() => {
      setSubmitting(false);
      setActiveModal(null);
      setTransferForm({ from_account: 'kassa', to_account: 'click', amount: '', comment: '', date: new Date().toISOString().split('T')[0] });
      loadData();
    }, 500);
  };

  const handleDeleteExpense = (id) => {
    if (confirm('Xarajatni o\'chirishni xohlaysizmi?')) {
      api.delete(`/expenses/${id}/`).then(() => loadData());
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="rounded-2xl p-5 border border-white/[0.06] animate-pulse" style={{ background: '#222B3A' }}>
              <div className="w-11 h-11 rounded-xl bg-white/[0.06] mb-4"></div>
              <div className="h-4 w-24 bg-white/[0.06] rounded mb-2"></div>
              <div className="h-7 w-32 bg-white/[0.06] rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-white">Buxgalteriya</h1>
          <p className="text-[#94A3B8] mt-1 text-sm">Moliyaviy hisobotlar</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0">
          <div className="flex rounded-xl bg-white/[0.03] border border-white/[0.06] p-1.5 gap-1 min-w-max">
            {periods.map(p => {
              const PIcon = p.icon;
              return (
                <button key={p.key} onClick={() => setPeriod(p.key)}
                  className={`flex items-center gap-1.5 px-3 md:px-4 py-2 rounded-lg text-xs md:text-sm font-medium transition-all ${
                    period === p.key ? 'text-white' : 'text-[#94A3B8] hover:text-white hover:bg-white/[0.04]'
                  }`}
                  style={period === p.key ? { background: 'linear-gradient(135deg, #FF5C35, #BE123C)' } : {}}>
                  <PIcon className="w-4 h-4" />
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <KPICard
          title="Kirim"
          value={data?.income || 0}
          icon={ArrowUpRight}
          color="#10B981"
          trend={12}
          trendLabel="O'tgan davrga nisbatan"
        />
        <KPICard
          title="Chiqim"
          value={data?.expenses || 0}
          icon={ArrowDownRight}
          color="#FF5C35"
          trend={-5}
          trendLabel="O'tgan davrga nisbatan"
        />
        <KPICard
          title="Kassa qoldig'i"
          value={Math.max(0, (data?.income || 0) - (data?.expenses || 0))}
          icon={Wallet}
          color="#F59E0B"
          trendLabel="Joriy balans"
        />
        <KPICard
          title="Sof foyda"
          value={data?.net_profit || 0}
          icon={TrendingUp}
          color="#3B82F6"
          trend={data?.net_profit > 0 ? 8 : -3}
          trendLabel="Foyda / Zarar"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-3 md:mb-4">
          <h2 className="text-base md:text-lg font-semibold text-white">Operatsiyalar</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4">
          <OperationButton type={OPERATION_TYPES[0]} onClick={() => setActiveModal('income')} />
          <OperationButton type={OPERATION_TYPES[1]} onClick={() => setActiveModal('expense')} />
          <OperationButton type={OPERATION_TYPES[2]} onClick={() => setActiveModal('inkasso')} />
          <OperationButton type={OPERATION_TYPES[3]} onClick={() => setActiveModal('transfer')} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        <div className="rounded-2xl p-4 md:p-6 border border-white/[0.06]" style={{ background: '#222B3A' }}>
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <h3 className="text-sm md:text-lg font-semibold text-white">Savdo grafigi</h3>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#FF5C35]"></div>
              <span className="text-xs text-[#94A3B8]">Daromad</span>
            </div>
          </div>
          <div className="h-48 md:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.daily_sales || []}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF5C35" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#FF5C35" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" stroke="#94A3B8" fontSize={10} />
                <YAxis stroke="#94A3B8" fontSize={10} />
                <Tooltip
                  contentStyle={{ background: '#222B3A', border: '1px solid #334155', borderRadius: '12px' }}
                  labelStyle={{ color: '#F8FAFC' }}
                  formatter={(value) => [formatPrice(value), 'Daromad']}
                />
                <Area type="monotone" dataKey="income" stroke="#FF5C35" strokeWidth={2} fill="url(#colorIncome)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl p-4 md:p-6 border border-white/[0.06]" style={{ background: '#222B3A' }}>
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <h3 className="text-sm md:text-lg font-semibold text-white">Xarajat grafigi</h3>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-amber-500"></div>
              <span className="text-xs text-[#94A3B8]">Xarajatlar</span>
            </div>
          </div>
          <div className="h-48 md:h-64">
            {data?.expense_breakdown?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.expense_breakdown}
                    dataKey="total"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={70}
                    paddingAngle={4}
                    label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                  >
                    {data.expense_breakdown.map((entry) => (
                      <Cell key={entry.category} fill={CATEGORIES.find(c => c.value === entry.category)?.color || '#EC4899'} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatPrice(value)} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-[#64748B]">
                <div className="text-center">
                  <PieChartIcon className="w-10 h-10 md:w-12 md:h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">Xarajatlar yo'q</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl p-4 md:p-6 border border-white/[0.06]" style={{ background: '#222B3A' }}>
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <h3 className="text-sm md:text-lg font-semibold text-white">Buyurtmalar bo'yicha daromad</h3>
          </div>
          <div className="h-48 md:h-64">
            {data?.income_by_order_type?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.income_by_order_type}
                    dataKey="total"
                    nameKey="order_type"
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={70}
                    paddingAngle={4}
                    label={({ order_type, percent }) => {
                      const cat = INCOME_CATEGORIES.find(c => c.value === order_type);
                      return `${cat?.label || order_type} ${(percent * 100).toFixed(0)}%`;
                    }}
                  >
                    {data.income_by_order_type.map((entry) => (
                      <Cell key={entry.order_type} fill={INCOME_CATEGORIES.find(c => c.value === entry.order_type)?.color || '#EC4899'} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatPrice(value)} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-[#64748B]">
                <div className="text-center">
                  <PieChartIcon className="w-10 h-10 md:w-12 md:h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">Buyurtmalar yo'q</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl p-4 md:p-6 border border-white/[0.06]" style={{ background: '#222B3A' }}>
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <h3 className="text-sm md:text-lg font-semibold text-white">To'lov usullari bo'yicha</h3>
          </div>
          <div className="h-48 md:h-64">
            {data?.income_by_payment?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.income_by_payment}
                    dataKey="total"
                    nameKey="payment_method"
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={70}
                    paddingAngle={4}
                    label={({ payment_method, percent }) => {
                      const method = PAYMENT_METHODS.find(p => p.value === payment_method);
                      return `${method?.label || payment_method} ${(percent * 100).toFixed(0)}%`;
                    }}
                  >
                    {data.income_by_payment.map((entry) => (
                      <Cell key={entry.payment_method} fill={PAYMENT_METHODS.find(p => p.value === entry.payment_method)?.color || '#EC4899'} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatPrice(value)} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-[#64748B]">
                <div className="text-center">
                  <PieChartIcon className="w-10 h-10 md:w-12 md:h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">To'lovlar yo'q</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-white/[0.06]" style={{ background: '#222B3A' }}>
        <div className="p-4 md:p-5 border-b border-white/[0.06]">
          <div className="flex items-center justify-between">
            <h3 className="text-sm md:text-lg font-semibold text-white">So'nggi operatsiyalar</h3>
            <div className="flex items-center gap-2 text-xs md:text-sm text-[#94A3B8]">
              <Clock className="w-4 h-4" />
              {expenses.length} ta
            </div>
          </div>
        </div>
        <div className="p-4 md:p-5">
          {expenses.length === 0 ? (
            <div className="text-center py-6 md:py-8">
              <Receipt className="w-10 h-10 md:w-12 md:h-12 mx-auto mb-3 text-slate-600" />
              <p className="text-[#94A3B8]">Operatsiyalar yo'q</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px]">
                <thead>
                  <tr className="text-left text-xs text-[#64748B] uppercase tracking-wider">
                    <th className="pb-3 pl-4 font-medium">Sana</th>
                    <th className="pb-3 font-medium">Tur</th>
                    <th className="pb-3 font-medium hidden sm:table-cell">Kategoriya</th>
                    <th className="pb-3 font-medium">Tavsif</th>
                    <th className="pb-3 font-medium">Summa</th>
                    <th className="pb-3 pr-4 font-medium text-right hidden md:table-cell">Foydalanuvchi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {expenses.map(exp => (
                    <tr key={exp.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3.5 pl-4">
                        <div className="flex items-center gap-2 text-xs md:text-sm text-slate-300">
                          <Calendar className="w-3.5 h-3.5 text-[#64748B]" />
                          {exp.date}
                        </div>
                      </td>
                      <td className="py-3.5">
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-400">
                          <ArrowDownRight className="w-3 h-3" />
                          Chiqim
                        </span>
                      </td>
                      <td className="py-3.5 hidden sm:table-cell">
                        {exp.category && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium"
                            style={{
                              background: (CATEGORIES.find(c => c.value === exp.category)?.color || '#EC4899') + '18',
                              color: CATEGORIES.find(c => c.value === exp.category)?.color || '#EC4899',
                            }}>
                            {exp.category_display || exp.category}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5">
                        <p className="text-xs md:text-sm text-white font-medium truncate max-w-[100px] md:max-w-none">{exp.name}</p>
                      </td>
                      <td className="py-3.5">
                        <span className="text-xs md:text-sm font-semibold text-red-400">-{formatPrice(exp.amount)}</span>
                      </td>
                      <td className="py-3.5 pr-4 text-right hidden md:table-cell">
                        <div className="flex items-center justify-end gap-2 text-xs text-[#94A3B8]">
                          <User className="w-3.5 h-3.5" />
                          {exp.created_by_name || '—'}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={activeModal === 'expense'} onClose={() => setActiveModal(null)} title="Chiqim qo'shish" icon={ArrowDownRight} color="#FF5C35">
        <form onSubmit={handleAddExpense} className="space-y-4">
          <FormField label="Xarajat nomi">
            <Input type="text" value={expenseForm.name} onChange={e => setExpenseForm({...expenseForm, name: e.target.value})} placeholder="Masalan: Kommunal to'lov" required />
          </FormField>
          <FormField label="Kategoriya">
            <DarkSelect value={expenseForm.category} onChange={e => setExpenseForm({...expenseForm, category: e.target.value})} options={CATEGORIES.map(c => ({ value: c.value, label: c.label }))} />
          </FormField>
          <FormField label="To'lov usuli">
            <DarkSelect value={expenseForm.payment_method} onChange={e => setExpenseForm({...expenseForm, payment_method: e.target.value})} options={PAYMENT_METHODS.map(p => ({ value: p.value, label: p.label }))} />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Summa (so'm)">
              <Input type="number" value={expenseForm.amount} onChange={e => setExpenseForm({...expenseForm, amount: e.target.value})} placeholder="0" min="0" required />
            </FormField>
            <FormField label="Sana">
              <Input type="date" value={expenseForm.date} onChange={e => setExpenseForm({...expenseForm, date: e.target.value})} required />
            </FormField>
          </div>
          <ActionButtons onCancel={() => setActiveModal(null)} submitLabel="Qo'shish" submitColor="#FF5C35" loading={submitting} />
        </form>
      </Modal>

      <Modal isOpen={activeModal === 'income'} onClose={() => setActiveModal(null)} title="Kirim qo'shish" icon={ArrowUpRight} color="#10B981">
        <form onSubmit={handleAddIncome} className="space-y-4">
          <FormField label="Summa (so'm)">
            <Input type="number" value={incomeForm.amount} onChange={e => setIncomeForm({...incomeForm, amount: e.target.value})} placeholder="0" min="0" required />
          </FormField>
          <FormField label="Kategoriya">
            <DarkSelect value={incomeForm.category} onChange={e => setIncomeForm({...incomeForm, category: e.target.value})} options={INCOME_CATEGORIES.map(c => ({ value: c.value, label: c.label }))} />
          </FormField>
          <FormField label="Manba">
            <Input type="text" value={incomeForm.source} onChange={e => setIncomeForm({...incomeForm, source: e.target.value})} placeholder="Masalan: Yetkazuvchi qaytarishi" />
          </FormField>
          <FormField label="Tavsif">
            <Input type="text" value={incomeForm.description} onChange={e => setIncomeForm({...incomeForm, description: e.target.value})} placeholder="Qo'shimcha ma'lumot" />
          </FormField>
          <FormField label="Sana">
            <Input type="date" value={incomeForm.date} onChange={e => setIncomeForm({...incomeForm, date: e.target.value})} required />
          </FormField>
          <ActionButtons onCancel={() => setActiveModal(null)} submitLabel="Qo'shish" submitColor="#10B981" loading={submitting} />
        </form>
      </Modal>

      <Modal isOpen={activeModal === 'inkasso'} onClose={() => setActiveModal(null)} title="Inkassa" icon={Landmark} color="#F59E0B">
        <form onSubmit={handleInkasso} className="space-y-4">
          <FormField label="Yo'nalish">
            <DarkSelect
              value={inkassoForm.direction}
              onChange={e => setInkassoForm({...inkassoForm, direction: e.target.value})}
              options={INKASSO_DIRECTIONS.map(d => ({ value: d.value, label: d.label }))}
            />
          </FormField>
          <FormField label="Summa (so'm)">
            <Input type="number" value={inkassoForm.amount} onChange={e => setInkassoForm({...inkassoForm, amount: e.target.value})} placeholder="0" min="0" required />
          </FormField>
          <FormField label="Izoh">
            <Input type="text" value={inkassoForm.comment} onChange={e => setInkassoForm({...inkassoForm, comment: e.target.value})} placeholder="Inkassa tavsifi" />
          </FormField>
          <FormField label="Sana">
            <Input type="date" value={inkassoForm.date} onChange={e => setInkassoForm({...inkassoForm, date: e.target.value})} required />
          </FormField>
          <ActionButtons onCancel={() => setActiveModal(null)} submitLabel="Tasdiqlash" submitColor="#F59E0B" loading={submitting} />
        </form>
      </Modal>

      <Modal isOpen={activeModal === 'transfer'} onClose={() => setActiveModal(null)} title="Transfer" icon={ArrowLeftRight} color="#3B82F6">
        <form onSubmit={handleTransfer} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Hisobdan">
              <DarkSelect
                value={transferForm.from_account}
                onChange={e => setTransferForm({...transferForm, from_account: e.target.value})}
                options={ACCOUNTS.map(a => ({ value: a.value, label: a.label }))}
              />
            </FormField>
            <FormField label="Hisobga">
              <DarkSelect
                value={transferForm.to_account}
                onChange={e => setTransferForm({...transferForm, to_account: e.target.value})}
                options={ACCOUNTS.map(a => ({ value: a.value, label: a.label }))}
              />
            </FormField>
          </div>
          <FormField label="Summa (so'm)">
            <Input type="number" value={transferForm.amount} onChange={e => setTransferForm({...transferForm, amount: e.target.value})} placeholder="0" min="0" required />
          </FormField>
          <FormField label="Izoh">
            <Input type="text" value={transferForm.comment} onChange={e => setTransferForm({...transferForm, comment: e.target.value})} placeholder="Transfer tavsifi" />
          </FormField>
          <FormField label="Sana">
            <Input type="date" value={transferForm.date} onChange={e => setTransferForm({...transferForm, date: e.target.value})} required />
          </FormField>
          <ActionButtons onCancel={() => setActiveModal(null)} submitLabel="O'tkazish" submitColor="#3B82F6" loading={submitting} />
        </form>
      </Modal>
    </div>
  );
}
