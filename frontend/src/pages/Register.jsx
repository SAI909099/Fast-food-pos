import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { UtensilsCrossed, Eye, EyeOff, AlertCircle, Store, HelpCircle, X, MessageCircle } from 'lucide-react';

export default function Register() {
  const [form, setForm] = useState({
    username: '',
    password: '',
    first_name: '',
    last_name: '',
    restaurant_name: '',
    restaurant_phone: '',
    restaurant_address: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      const data = err.response?.data;
      if (data) {
        const firstError = Object.values(data).flat()[0];
        setError(typeof firstError === 'string' ? firstError : 'Xatolik yuz berdi');
      } else {
        setError('Xatolik yuz berdi');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: '#0F172A' }}>
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #FF5C35, transparent)' }}></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #F59E0B, transparent)' }}></div>
      </div>

      <div className="relative w-full max-w-lg animate-fade-in">
        <div className="rounded-3xl p-8 shadow-2xl border border-white/[0.08]/50" style={{ background: '#222B3A' }}>
          <div className="text-center mb-8">
            <div className="w-20 h-20 mx-auto mb-4 rounded-2xl flex items-center justify-center shadow-lg" style={{ background: 'linear-gradient(135deg, #FF5C35, #F59E0B)' }}>
              <UtensilsCrossed className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">Ro'yxatdan o'tish</h1>
            <p className="text-[#94A3B8] mt-1">Yangi restoran ochish</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Restaurant Info */}
            <div className="p-4 rounded-xl bg-white/[0.04]/30 border border-white/[0.08]/30">
              <div className="flex items-center gap-2 mb-3">
                <Store className="w-4 h-4 text-amber-400" />
                <span className="text-sm font-semibold text-white">Restoran ma'lumotlari</span>
              </div>
              <div className="space-y-3">
                <input
                  type="text"
                  value={form.restaurant_name}
                  onChange={(e) => setForm({...form, restaurant_name: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white placeholder-slate-400 focus:outline-none focus:border-[#FF5C35] transition-all"
                  placeholder="Restoran nomi"
                  required
                />
                <input
                  type="text"
                  value={form.restaurant_phone}
                  onChange={(e) => setForm({...form, restaurant_phone: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white placeholder-slate-400 focus:outline-none focus:border-[#FF5C35] transition-all"
                  placeholder="Telefon raqam"
                />
                <input
                  type="text"
                  value={form.restaurant_address}
                  onChange={(e) => setForm({...form, restaurant_address: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white placeholder-slate-400 focus:outline-none focus:border-[#FF5C35] transition-all"
                  placeholder="Manzil"
                />
              </div>
            </div>

            {/* User Info */}
            <div className="p-4 rounded-xl bg-white/[0.04]/30 border border-white/[0.08]/30">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm font-semibold text-white">Shaxsiy ma'lumotlar</span>
              </div>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={form.first_name}
                    onChange={(e) => setForm({...form, first_name: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white placeholder-slate-400 focus:outline-none focus:border-[#FF5C35] transition-all"
                    placeholder="Ism"
                    required
                  />
                  <input
                    type="text"
                    value={form.last_name}
                    onChange={(e) => setForm({...form, last_name: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white placeholder-slate-400 focus:outline-none focus:border-[#FF5C35] transition-all"
                    placeholder="Familiya"
                    required
                  />
                </div>
                <input
                  type="text"
                  value={form.username}
                  onChange={(e) => setForm({...form, username: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white placeholder-slate-400 focus:outline-none focus:border-[#FF5C35] transition-all"
                  placeholder="Login"
                  required
                />
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => setForm({...form, password: e.target.value})}
                    className="w-full px-4 py-3 pr-12 rounded-xl bg-slate-700/50 border border-slate-600 text-white placeholder-slate-400 focus:outline-none focus:border-[#FF5C35] transition-all"
                    placeholder="Parol"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-semibold text-white transition-all duration-200 hover:shadow-lg hover:shadow-[#FF5C35]/25 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: 'linear-gradient(135deg, #FF5C35, #BE123C)' }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Yaratilmoqda...
                </span>
              ) : 'Ro\'yxatdan o\'tish'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link to="/login" className="text-sm text-[#94A3B8] hover:text-[#FF5C35] transition-colors">
              Hisobingiz bormi? <span className="font-semibold text-[#FF5C35]">Kirish</span>
            </Link>
          </div>

          <button
            onClick={() => setShowHelp(true)}
            className="absolute -bottom-16 left-1/2 -translate-x-1/2 px-6 py-3 rounded-xl font-semibold text-white transition-all hover:shadow-lg hover:shadow-[#FF5C35]/30 hover:scale-105 active:scale-95"
            style={{ background: 'linear-gradient(135deg, #FF5C35, #F59E0B)' }}
          >
            <span className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5" />
              Yordam
            </span>
          </button>
        </div>
      </div>

      {showHelp && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={() => setShowHelp(false)}>
          <div className="bg-[#222B3A] rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-white/10" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">Yordam</h3>
              <button onClick={() => setShowHelp(false)} className="p-1 rounded-full hover:bg-white/10 text-[#94A3B8] hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <a
                href="https://t.me/Sulaymonov_Abdulaziz"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 rounded-xl bg-[#0088cc]/10 border border-[#0088cc]/20 hover:bg-[#0088cc]/20 transition-colors"
              >
                <MessageCircle className="w-6 h-6 text-[#0088cc]" />
                <div>
                  <p className="font-semibold text-white">Yordam uchun</p>
                  <p className="text-sm text-[#94A3B8]">@Sulaymonov_Abdulaziz</p>
                </div>
              </a>
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
                <p className="text-sm text-amber-200">
                  Savollar va takliflar uchun aloqaga chiqing
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
