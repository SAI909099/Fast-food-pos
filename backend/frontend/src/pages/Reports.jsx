import { useState, useEffect } from 'react';
import api from '../api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import {
  TrendingUp, TrendingDown, DollarSign, ShoppingCart, Package,
  Download, FileText, Calendar, BarChart3, Filter, Banknote, CreditCard, Smartphone, Wallet,
  Printer, X
} from 'lucide-react';
import { printReport } from '../utils/printReport';

function formatPrice(val) {
  const num = Number(val);
  if (num === 0) return "0 so'm";
  return num.toLocaleString('uz-UZ') + " so'm";
}

const STATUS_CONFIG = {
  new: { label: 'Yangi', bg: 'bg-blue-500/15', text: 'text-blue-400' },
  preparing: { label: 'Tayyorlanmoqda', bg: 'bg-amber-500/15', text: 'text-amber-400' },
  ready: { label: 'Tayyor', bg: 'bg-emerald-500/15', text: 'text-emerald-400' },
  completed: { label: 'Tugallangan', bg: 'bg-slate-500/15', text: 'text-[#94A3B8]' },
  cancelled: { label: 'Bekor qilingan', bg: 'bg-red-500/15', text: 'text-red-400' },
};

const paymentMethodConfig = {
  cash: { label: 'Naqd', icon: Banknote, color: '#10B981' },
  card: { label: 'Karta', icon: CreditCard, color: '#3B82F6' },
  click: { label: 'Click', icon: Smartphone, color: '#8B5CF6' },
  payme: { label: 'Payme', icon: Wallet, color: '#F59E0B' },
};

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.new;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${cfg.bg} ${cfg.text}`}>
      {cfg.label}
    </span>
  );
}

function PaymentBadge({ method }) {
  const cfg = paymentMethodConfig[method];
  if (!cfg) return <span className="text-xs text-[#94A3B8]">-</span>;
  const Icon = cfg.icon;
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium" style={{ background: `${cfg.color}15`, color: cfg.color }}>
      <Icon className="w-3 h-3" />
      {cfg.label}
    </span>
  );
}

export default function Reports() {
  const [data, setData] = useState(null);
  const [period, setPeriod] = useState('today');
  const [loading, setLoading] = useState(true);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [timeFrom, setTimeFrom] = useState('');
  const [timeTo, setTimeTo] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [printPeriod, setPrintPeriod] = useState('today');
  const [printDateFrom, setPrintDateFrom] = useState('');
  const [printDateTo, setPrintDateTo] = useState('');
  const [printTimeFrom, setPrintTimeFrom] = useState('');
  const [printTimeTo, setPrintTimeTo] = useState('');
  const [printPayment, setPrintPayment] = useState('');
  const [printData, setPrintData] = useState(null);
  const [printLoading, setPrintLoading] = useState(false);

  const loadData = () => {
    setLoading(true);
    const params = { period };
    if (dateFrom) params.date_from = dateFrom;
    if (dateTo) params.date_to = dateTo;
    if (timeFrom) params.time_from = timeFrom;
    if (timeTo) params.time_to = timeTo;
    if (paymentFilter) params.payment_method = paymentFilter;
    api.get('/reports/', { params }).then(r => {
      setData(r.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { loadData(); }, [period]);

  const periods = [
    { key: 'today', label: 'Bugun' },
    { key: 'week', label: 'Hafta' },
    { key: 'month', label: 'Oy' },
    { key: 'year', label: 'Yil' },
  ];

  const loadPrintData = (shouldPrint = false) => {
    setPrintLoading(true);
    const params = {};
    if (printPayment) {
      // Payment filter active — search across ALL dates
    } else if (printPeriod === 'custom') {
      if (printDateFrom) params.date_from = printDateFrom;
      if (printDateTo) params.date_to = printDateTo;
    } else {
      params.period = printPeriod;
    }
    if (printTimeFrom) params.time_from = printTimeFrom;
    if (printTimeTo) params.time_to = printTimeTo;
    if (printPayment) params.payment_method = printPayment;
    api.get('/reports/', { params }).then(r => {
      const data = { ...r.data, period: printPeriod, payment_method: printPayment, time_from: printTimeFrom, time_to: printTimeTo };
      setPrintData(data);
      setPrintLoading(false);
      if (shouldPrint) {
        setTimeout(() => printReport(data), 200);
      }
    }).catch(() => setPrintLoading(false));
  };

  useEffect(() => {
    if (showPrintModal) loadPrintData();
  }, [showPrintModal, printPeriod, printTimeFrom, printTimeTo, printPayment]);

  const handlePrint = () => {
    if (!printData) return;
    printReport(printData);
  };

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-3rem)]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-[#FF5C35] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-[#94A3B8]">Hisobotlar yuklanmoqda...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-end gap-4">
          <div>
            <h1 className="text-xl md:text-2xl font-extrabold text-white">Hisobotlar</h1>
            <p className="text-[#94A3B8] mt-1 text-sm">Biznes analitikasi</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <button onClick={() => { setShowPrintModal(true); setPrintPeriod(period); setPrintDateFrom(period === 'custom' ? dateFrom : ''); setPrintDateTo(period === 'custom' ? dateTo : ''); setPrintTimeFrom(timeFrom); setPrintTimeTo(timeTo); setPrintPayment(paymentFilter); setPrintData(data ? { ...data, period, payment_method: paymentFilter, time_from: timeFrom, time_to: timeTo } : null); }}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90"
            style={{ background: 'linear-gradient(135deg, #FF5C35, #F59E0B)' }}>
            <Printer className="w-4 h-4" /> Chop etish
          </button>
          <button onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all ${
              showFilters ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' : 'text-slate-300 border-slate-600 hover:bg-slate-700/50'
            }`}>
            <Filter className="w-4 h-4" /> <span className="sm:hidden">Filtr</span>
          </button>
          <div className="flex rounded-xl bg-white/[0.04]/50 border border-white/[0.08]/50 p-1.5 gap-1">
            {periods.map(p => (
              <button key={p.key} onClick={() => setPeriod(p.key)}
                className={`px-3 md:px-5 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all ${
                  period === p.key ? 'text-white' : 'text-[#94A3B8] hover:text-white hover:bg-white/5'
                }`}
                style={period === p.key ? { background: '#FF5C35' } : {}}>
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="rounded-2xl p-4 md:p-6 border border-white/5" style={{ background: '#222B3A' }}>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            <div>
              <label className="text-xs text-[#94A3B8] mb-1.5 block">Sana (dan)</label>
              <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-500/50" style={{ colorScheme: 'dark' }} />
            </div>
            <div>
              <label className="text-xs text-[#94A3B8] mb-1.5 block">Sana (gacha)</label>
              <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-500/50" style={{ colorScheme: 'dark' }} />
            </div>
            <div>
              <label className="text-xs text-[#94A3B8] mb-1.5 block">Vaqt (dan)</label>
              <input type="time" value={timeFrom} onChange={e => setTimeFrom(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-500/50" style={{ colorScheme: 'dark' }} />
            </div>
            <div>
              <label className="text-xs text-[#94A3B8] mb-1.5 block">Vaqt (gacha)</label>
              <input type="time" value={timeTo} onChange={e => setTimeTo(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-500/50" style={{ colorScheme: 'dark' }} />
            </div>
          </div>
          <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
            <div className="flex-1">
              <label className="text-xs text-[#94A3B8] mb-1.5 block">To'lov usuli</label>
              <div className="flex gap-2 flex-wrap">
                <button onClick={() => setPaymentFilter('')}
                  className={`px-3 py-2 rounded-lg text-xs font-medium border transition-all ${
                    !paymentFilter ? 'bg-white/10 text-white border-white/20' : 'text-[#94A3B8] border-slate-600/50 hover:text-white'
                  }`}>
                  Hammasi
                </button>
                {Object.entries(paymentMethodConfig).map(([key, cfg]) => (
                  <button key={key} onClick={() => setPaymentFilter(key)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium border transition-all flex items-center gap-1.5 ${
                      paymentFilter === key ? 'text-white border-transparent' : 'text-[#94A3B8] border-slate-600/50 hover:text-white'
                    }`}
                    style={paymentFilter === key ? { background: `${cfg.color}20`, borderColor: `${cfg.color}40` } : {}}>
                    <cfg.icon className="w-3 h-3" />
                    {cfg.label}
                  </button>
                ))}
              </div>
            </div>
            <button onClick={loadData}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity"
              style={{ background: 'linear-gradient(135deg, #FF5C35, #BE123C)' }}>
              Qo'llash
            </button>
            <button onClick={() => { setDateFrom(''); setDateTo(''); setTimeFrom(''); setTimeTo(''); setPaymentFilter(''); }}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#94A3B8] hover:text-white transition-all">
              Tozalash
            </button>
          </div>
        </div>
      )}

      {/* KPI Cards - 2 columns on mobile */}
      <div className="grid grid-cols-2 md:grid-cols-4" style={{ gap: '24px' }}>
        <div className="rounded-2xl p-4 md:p-6 border border-white/5" style={{ background: '#222B3A' }}>
          <div className="w-10 h-10 md:w-14 md:h-14 rounded-xl flex items-center justify-center mb-3 md:mb-4" style={{ background: '#FF5C3515' }}>
            <TrendingUp className="w-5 h-5 md:w-7 md:h-7 text-[#FF5C35]" />
          </div>
          <p className="text-xs md:text-sm text-[#94A3B8] font-medium">Bugungi savdo</p>
          <p className="text-xl md:text-3xl font-extrabold text-white mt-1 md:mt-2 tracking-tight">{formatPrice(data?.today_income)}</p>
        </div>
        <div className="rounded-2xl p-4 md:p-6 border border-white/5" style={{ background: '#222B3A' }}>
          <div className="w-10 h-10 md:w-14 md:h-14 rounded-xl flex items-center justify-center mb-3 md:mb-4" style={{ background: '#F59E0B15' }}>
            <BarChart3 className="w-5 h-5 md:w-7 md:h-7 text-amber-400" />
          </div>
          <p className="text-xs md:text-sm text-[#94A3B8] font-medium">Haftalik savdo</p>
          <p className="text-xl md:text-3xl font-extrabold text-white mt-1 md:mt-2 tracking-tight">{formatPrice(data?.week_income)}</p>
        </div>
        <div className="rounded-2xl p-4 md:p-6 border border-white/5" style={{ background: '#222B3A' }}>
          <div className="w-10 h-10 md:w-14 md:h-14 rounded-xl flex items-center justify-center mb-3 md:mb-4" style={{ background: '#10B98115' }}>
            <Calendar className="w-5 h-5 md:w-7 md:h-7 text-emerald-400" />
          </div>
          <p className="text-xs md:text-sm text-[#94A3B8] font-medium">Oylik savdo</p>
          <p className="text-xl md:text-3xl font-extrabold text-white mt-1 md:mt-2 tracking-tight">{formatPrice(data?.month_income)}</p>
        </div>
        <div className="rounded-2xl p-4 md:p-6 border border-white/5" style={{ background: '#222B3A' }}>
          <div className="w-10 h-10 md:w-14 md:h-14 rounded-xl flex items-center justify-center mb-3 md:mb-4" style={{ background: '#8B5CF615' }}>
            <DollarSign className="w-5 h-5 md:w-7 md:h-7 text-violet-400" />
          </div>
          <p className="text-xs md:text-sm text-[#94A3B8] font-medium">Sof foyda</p>
          <p className="text-xl md:text-3xl font-extrabold text-white mt-1 md:mt-2 tracking-tight">{formatPrice(data?.net_profit)}</p>
        </div>
      </div>

      {/* Sales Chart */}
      <div className="rounded-2xl p-4 md:p-6 border border-white/5" style={{ background: '#222B3A' }}>
        <h3 className="text-base md:text-lg font-bold text-white mb-4 md:mb-6">Savdo statistikasi</h3>
        <div className="h-52 md:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data?.daily_sales || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="date" stroke="#94A3B8" fontSize={10} />
              <YAxis stroke="#94A3B8" fontSize={10} />
              <Tooltip
                contentStyle={{ background: '#222B3A', border: '1px solid #334155', borderRadius: '12px' }}
                labelStyle={{ color: '#F8FAFC' }}
                formatter={(value, name) => [formatPrice(value), name === 'income' ? 'Daromad' : 'Xarajat']}
              />
              <Bar dataKey="income" fill="#FF5C35" radius={[4, 4, 0, 0]} name="income" />
              <Bar dataKey="expenses" fill="#F59E0B" radius={[4, 4, 0, 0]} name="expenses" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-8">
        {/* Product Stats */}
        <div className="rounded-2xl border border-white/5 overflow-hidden" style={{ background: '#222B3A' }}>
          <div className="px-4 md:px-6 py-4 md:py-5 border-b border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center bg-amber-500/10">
                <Package className="w-4 h-4 md:w-5 md:h-5 text-amber-400" />
              </div>
              <div>
                <h3 className="text-sm md:text-base font-bold text-white">Mahsulotlar</h3>
                <p className="text-xs text-[#64748B] hidden sm:block">Eng ko'p sotilgan</p>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[350px]">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left px-4 md:px-6 py-3 text-xs font-semibold text-[#64748B] uppercase tracking-wider">Mahsulot</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-[#64748B] uppercase tracking-wider">Sotilgan</th>
                  <th className="text-right px-4 md:px-6 py-3 text-xs font-semibold text-[#64748B] uppercase tracking-wider">Daromad</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data?.product_stats?.length > 0 ? data.product_stats.map((p, i) => (
                  <tr key={i} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 md:px-6 py-3 md:py-4">
                      <div className="flex items-center gap-2 md:gap-3">
                        <div className="w-6 h-6 md:w-8 md:h-8 rounded-lg bg-slate-700/50 flex items-center justify-center text-xs font-bold text-[#94A3B8]">
                          {i + 1}
                        </div>
                        <span className="text-xs md:text-sm font-medium text-white truncate max-w-[100px] md:max-w-none">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 md:py-4 text-center">
                      <span className="text-xs md:text-sm text-slate-300">{p.total_sold}</span>
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4 text-right">
                      <span className="text-xs md:text-sm font-bold" style={{ color: '#F59E0B' }}>{formatPrice(p.total_revenue)}</span>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="3" className="px-4 md:px-6 py-10 text-center text-[#64748B]">
                      Ma'lumotlar yo'q
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Orders Report */}
        <div className="rounded-2xl border border-white/5 overflow-hidden" style={{ background: '#222B3A' }}>
          <div className="px-4 md:px-6 py-4 md:py-5 border-b border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center bg-[#FF5C35]/10">
                <ShoppingCart className="w-4 h-4 md:w-5 md:h-5 text-[#FF5C35]" />
              </div>
              <div>
                <h3 className="text-sm md:text-base font-bold text-white">Buyurtmalar</h3>
                <p className="text-xs text-[#64748B] hidden sm:block">Ro'yxati</p>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[350px]">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left px-4 md:px-6 py-3 text-xs font-semibold text-[#64748B] uppercase tracking-wider">№</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-[#64748B] uppercase tracking-wider">To'lov</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-[#64748B] uppercase tracking-wider">Summa</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-[#64748B] uppercase tracking-wider hidden sm:table-cell">Holat</th>
                  <th className="text-right px-4 md:px-6 py-3 text-xs font-semibold text-[#64748B] uppercase tracking-wider hidden md:table-cell">Sana</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data?.orders?.length > 0 ? data.orders.map((o) => (
                  <tr key={o.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 md:px-6 py-3 md:py-4">
                      <span className="text-xs md:text-sm font-bold text-white">#{String(o.daily_number).padStart(3, '0')}</span>
                    </td>
                    <td className="px-4 py-3 md:py-4">
                      <PaymentBadge method={o.payment_method} />
                    </td>
                    <td className="px-4 py-3 md:py-4 text-right">
                      <span className="text-xs md:text-sm font-bold" style={{ color: '#F59E0B' }}>{formatPrice(o.total)}</span>
                    </td>
                    <td className="px-4 py-3 text-center hidden sm:table-cell">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4 text-right hidden md:table-cell">
                      <span className="text-xs md:text-sm text-[#94A3B8]">{o.created_at}</span>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="5" className="px-4 md:px-6 py-10 text-center text-[#64748B]">
                      Buyurtmalar yo'q
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Xarajat va Foyda */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-6">
        <div className="rounded-2xl p-4 md:p-6 border border-white/5" style={{ background: '#222B3A' }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs md:text-sm text-[#94A3B8] font-medium">Daromad</p>
              <p className="text-lg md:text-2xl font-extrabold text-emerald-400 mt-1 md:mt-2">{formatPrice(data?.period_income)}</p>
            </div>
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center bg-emerald-500/20">
              <TrendingUp className="w-5 h-5 md:w-6 md:h-6 text-emerald-400" />
            </div>
          </div>
        </div>
        <div className="rounded-2xl p-4 md:p-6 border border-white/5" style={{ background: '#222B3A' }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs md:text-sm text-[#94A3B8] font-medium">Xarajat</p>
              <p className="text-lg md:text-2xl font-extrabold text-red-400 mt-1 md:mt-2">{formatPrice(data?.period_expenses)}</p>
            </div>
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center bg-red-500/20">
              <TrendingDown className="w-5 h-5 md:w-6 md:h-6 text-red-400" />
            </div>
          </div>
        </div>
        <div className="rounded-2xl p-4 md:p-6 border border-white/5" style={{ background: '#222B3A' }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs md:text-sm text-[#94A3B8] font-medium">Sof foyda</p>
              <p className="text-lg md:text-2xl font-extrabold mt-1 md:mt-2" style={{ color: '#F59E0B' }}>{formatPrice(data?.net_profit)}</p>
            </div>
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center" style={{ background: '#F59E0B20' }}>
              <DollarSign className="w-5 h-5 md:w-6 md:h-6" style={{ color: '#F59E0B' }} />
            </div>
          </div>
        </div>
      </div>

      {/* Print Modal */}
      {showPrintModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
          <div className="w-full max-w-4xl rounded-2xl border border-white/[0.08] shadow-2xl animate-fade-in" style={{ background: '#1E293B' }}>
            <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(255,92,53,0.1)' }}>
                  <Printer className="w-5 h-5 text-[#FF5C35]" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">Hisobotni chop etish</h2>
                  <p className="text-xs text-[#94A3B8]">Hisobot parametrlarini sozlang</p>
                </div>
              </div>
              <button onClick={() => setShowPrintModal(false)} className="p-2 rounded-xl hover:bg-white/[0.06] text-[#94A3B8] hover:text-white transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              {/* Left: Config */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label className="text-xs text-[#94A3B8] mb-1.5 block">Davr</label>
                  <div className="flex rounded-xl bg-white/[0.03] border border-white/[0.06] p-1 gap-1">
                    {periods.map(p => (
                      <button key={p.key} onClick={() => { setPrintPeriod(p.key); setPrintDateFrom(''); setPrintDateTo(''); }}
                        className={`flex-1 px-2 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          printPeriod === p.key ? 'text-white' : 'text-[#94A3B8] hover:text-white hover:bg-white/5'
                        }`}
                        style={printPeriod === p.key ? { background: '#FF5C35' } : {}}>
                        {p.label}
                      </button>
                    ))}
                    <button onClick={() => setPrintPeriod('custom')}
                      className={`flex-1 px-2 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        printPeriod === 'custom' ? 'text-white' : 'text-[#94A3B8] hover:text-white hover:bg-white/5'
                      }`}
                      style={printPeriod === 'custom' ? { background: '#FF5C35' } : {}}>
                      Maxsus
                    </button>
                  </div>
                </div>

                {printPeriod === 'custom' && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-[#94A3B8] mb-1 block">Sana (dan)</label>
                      <input type="date" value={printDateFrom} onChange={e => setPrintDateFrom(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-500/50" style={{ colorScheme: 'dark' }} />
                    </div>
                    <div>
                      <label className="text-xs text-[#94A3B8] mb-1 block">Sana (gacha)</label>
                      <input type="date" value={printDateTo} onChange={e => setPrintDateTo(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-500/50" style={{ colorScheme: 'dark' }} />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-[#94A3B8] mb-1 block">Vaqt (dan)</label>
                    <input type="time" value={printTimeFrom} onChange={e => setPrintTimeFrom(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-500/50" style={{ colorScheme: 'dark' }} />
                  </div>
                  <div>
                    <label className="text-xs text-[#94A3B8] mb-1 block">Vaqt (gacha)</label>
                    <input type="time" value={printTimeTo} onChange={e => setPrintTimeTo(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-500/50" style={{ colorScheme: 'dark' }} />
                  </div>
                </div>

                <div>
                  <label className="text-sm text-[#94A3B8] mb-2 block font-medium">To'lov usuli</label>
                  <div className="flex gap-3 flex-wrap">
                    <button onClick={() => setPrintPayment('')}
                      className={`px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${
                        !printPayment ? 'bg-white/10 text-white border-white/20' : 'text-[#94A3B8] border-slate-600/50 hover:text-white'
                      }`}>
                      Hammasi
                    </button>
                    {Object.entries(paymentMethodConfig).map(([key, cfg]) => (
                      <button key={key} onClick={() => setPrintPayment(key)}
                        className={`px-4 py-2.5 rounded-xl text-sm font-medium border transition-all flex items-center gap-2 ${
                          printPayment === key ? 'text-white border-transparent' : 'text-[#94A3B8] border-slate-600/50 hover:text-white'
                        }`}
                        style={printPayment === key ? { background: `${cfg.color}20`, borderColor: `${cfg.color}40` } : {}}>
                        <cfg.icon className="w-4 h-4" />
                        {cfg.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button onClick={() => loadPrintData(true)} disabled={printLoading}
                    className="flex-1 py-3.5 rounded-xl text-base font-semibold text-white transition-all hover:opacity-90 disabled:opacity-50"
                    style={{ background: 'linear-gradient(135deg, #3B82F6, #2563EB)' }}>
                    {printLoading ? 'Yuklanmoqda...' : 'Hisobotni yuklash'}
                  </button>
                  <button onClick={handlePrint} disabled={!printData}
                    className="flex-1 py-3.5 rounded-xl text-base font-semibold text-white transition-all hover:opacity-90 disabled:opacity-50"
                    style={{ background: 'linear-gradient(135deg, #10B981, #059669)' }}>
                    <Printer className="w-5 h-5 inline mr-2" /> Chop etish
                  </button>
                </div>
              </div>

              {/* Right: Preview */}
              <div className="rounded-xl border border-white/[0.06] p-4" style={{ background: '#0F172A', maxHeight: '400px', overflowY: 'auto', fontFamily: 'Courier New, monospace', fontSize: '12px', lineHeight: '1.5', color: '#E2E8F0' }}>
                {printData ? (
                  <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
{`${printData.restaurant_name || 'RESTAURANT'}
HISOBOT
${'─'.repeat(40)}
Davr: ${periods.find(p => p.key === printData.period)?.label || printData.period}
Sana: ${printData.date_from}${printData.date_from !== printData.date_to ? ' - ' + printData.date_to : ''}
${printData.time_from || printData.time_to ? `Vaqt: ${printData.time_from || '00:00'} - ${printData.time_to || '23:59'}` : ''}
To'lov: ${printPayment ? paymentMethodConfig[printPayment]?.label || printPayment : 'Hammasi'}
${'─'.repeat(40)}
UMUMIY
Savdo:          ${formatPrice(printData.period_income)}
Xarajat:        -${formatPrice(printData.period_expenses)}
Sof foyda:      ${formatPrice(printData.net_profit)}
${'─'.repeat(40)}
BEKOR QILINGANLAR
Soni:           ${printData.cancelled_count || 0}
Summa:          -${formatPrice(printData.cancelled_amount || 0)}
${'─'.repeat(40)}
BUYURTMALAR
Jami:           ${printData.total_orders_count || 0}
Tugallangan:    ${printData.completed_count || 0}
O'rtacha chek:  ${formatPrice(printData.average_check || 0)}
${'─'.repeat(40)}${printData.payment_breakdown && Object.keys(printData.payment_breakdown).length > 0 ? `
TO'LOV USULLARI
${Object.entries(printData.payment_breakdown).map(([m, d]) => {
  const label = paymentMethodConfig[m]?.label || m;
  const pct = printData.completed_count > 0 ? Math.round((d.count / printData.completed_count) * 100) : 0;
  return `${label.padEnd(16)}${formatPrice(d.total).padStart(16)} ${pct}%`;
}).join('\n')}` : ''}
${'─'.repeat(40)}
${new Date().toLocaleString('uz-UZ')}`}
                  </pre>
                ) : (
                  <div className="flex items-center justify-center h-32 text-[#64748B]">
                    Hisobotni yuklang
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
